import { prisma } from '../../prisma';
import {
  HelpPostCategory,
  HelpPostStatus,
  HelpPostType,
  HelpPostUrgency,
  HelpResponseStatus,
  NotificationType,
} from '@prisma/client';
import { z } from 'zod';

const createHelpPostSchema = z.object({
  type: z.nativeEnum(HelpPostType).default(HelpPostType.NEED_HELP),
  category: z.nativeEnum(HelpPostCategory).default(HelpPostCategory.OTHER),
  title: z.string().trim().min(4, 'Judul minimal 4 karakter').max(140, 'Judul maksimal 140 karakter'),
  description: z.string().trim().min(10, 'Deskripsi minimal 10 karakter').max(2000),
  urgency: z.nativeEnum(HelpPostUrgency).default(HelpPostUrgency.NORMAL),
  isAnonymous: z.boolean().optional().default(false),
  photoUrl: z.string().trim().optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  contactPhone: z.string().trim().max(30).optional().nullable(),
  targetAmount: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().nullable().optional()
  ),
  durationDays: z.number().int().min(1).max(60).optional().default(21),
});

const respondHelpPostSchema = z.object({
  message: z.string().trim().min(3, 'Pesan minimal 3 karakter').max(1000),
  contactPhone: z.string().trim().max(30).optional().nullable(),
});

const moderateHelpPostSchema = z.object({
  action: z.enum(['APPROVE', 'HANDLE_INTERNALLY', 'REJECT', 'FULFILL', 'CLOSE']),
  moderationNote: z.string().trim().max(1000).optional().nullable(),
  // Optional inline edits before approving
  title: z.string().trim().min(4).max(140).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  category: z.nativeEnum(HelpPostCategory).optional(),
  urgency: z.nativeEnum(HelpPostUrgency).optional(),
  isAnonymous: z.boolean().optional(),
  location: z.string().trim().max(120).optional().nullable(),
  targetAmount: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
    z.number().nonnegative().nullable().optional()
  ),
  expiresAt: z.string().datetime().optional().nullable(),
});

export class HelpService {
  // ─── MOBILE: Public Approved Feed ────────────────────────────────────────────
  async listApprovedForMobile(
    tenantId: string,
    currentMemberId: string,
    filters?: { type?: string; category?: string; search?: string }
  ) {
    const now = new Date();
    const where: any = {
      tenantId,
      status: HelpPostStatus.APPROVED,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    };

    if (filters?.type && Object.values(HelpPostType).includes(filters.type as HelpPostType)) {
      where.type = filters.type;
    }
    if (
      filters?.category &&
      Object.values(HelpPostCategory).includes(filters.category as HelpPostCategory)
    ) {
      where.category = filters.category;
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim();
      where.AND = [
        {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { location: { contains: q, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const posts = await prisma.helpPost.findMany({
      where,
      orderBy: [{ urgency: 'desc' }, { moderatedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            photoUrl: true,
            rayon: true,
          },
        },
        responses: {
          select: {
            id: true,
            helperMemberId: true,
          },
        },
      },
    });

    return posts.map((post) => {
      const isMine = post.memberId === currentMemberId;
      const hasResponded = post.responses.some((r) => r.helperMemberId === currentMemberId);
      const maskAuthor = post.isAnonymous && !isMine;

      return {
        id: post.id,
        type: post.type,
        category: post.category,
        title: post.title,
        description: post.description,
        urgency: post.urgency,
        isAnonymous: post.isAnonymous,
        photoUrl: post.photoUrl,
        location: post.location || (maskAuthor ? null : post.member?.rayon || null),
        contactPhone: maskAuthor ? null : post.contactPhone,
        targetAmount: post.targetAmount,
        status: post.status,
        moderatedAt: post.moderatedAt,
        expiresAt: post.expiresAt,
        createdAt: post.createdAt,
        isMine,
        hasResponded,
        responseCount: post.responses.length,
        author: maskAuthor
          ? { id: null, name: 'Jemaat Terverifikasi', photoUrl: null, rayon: null }
          : {
              id: post.member.id,
              name: `${post.member.firstName} ${post.member.lastName || ''}`.trim(),
              photoUrl: post.member.photoUrl,
              rayon: post.member.rayon,
            },
      };
    });
  }

  // ─── MOBILE: My Own Posts ────────────────────────────────────────────────────
  async listMyPosts(tenantId: string, memberId: string) {
    const posts = await prisma.helpPost.findMany({
      where: { tenantId, memberId },
      orderBy: { createdAt: 'desc' },
      include: {
        responses: {
          orderBy: { createdAt: 'desc' },
          include: {
            helperMember: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
                photoUrl: true,
                rayon: true,
              },
            },
          },
        },
      },
    });

    return posts.map((post) => ({
      ...post,
      responseCount: post.responses.length,
      responses: post.responses.map((r) => {
        // For anonymous posts, helper contact is revealed once Diakonia marks it CONNECTED/COMPLETED
        const hideContact = post.isAnonymous && r.status === HelpResponseStatus.OFFERED;
        return {
          id: r.id,
          message: r.message,
          contactPhone: hideContact ? null : r.contactPhone || r.helperMember.phone,
          status: r.status,
          createdAt: r.createdAt,
          helper: {
            id: r.helperMember.id,
            name: `${r.helperMember.firstName} ${r.helperMember.lastName || ''}`.trim(),
            photoUrl: r.helperMember.photoUrl,
            rayon: r.helperMember.rayon,
          },
          mediatedByDiakonia: hideContact,
        };
      }),
    }));
  }

  // ─── MOBILE: Create Post (Enters PENDING_REVIEW) ─────────────────────────────
  async createPost(tenantId: string, memberId: string, rawData: any) {
    const parsed = createHelpPostSchema.parse(rawData);

    // Anti-spam: limit active + pending posts per member to 3
    const activeCount = await prisma.helpPost.count({
      where: {
        tenantId,
        memberId,
        status: { in: [HelpPostStatus.PENDING_REVIEW, HelpPostStatus.APPROVED] },
      },
    });
    if (activeCount >= 3) {
      throw new Error(
        'Anda sudah memiliki 3 kiriman aktif/menunggu moderasi. Tandai kiriman sebelumnya sebagai selesai terlebih dahulu.'
      );
    }

    const member = await prisma.member.findUnique({
      where: { id: memberId },
      select: { phone: true, rayon: true },
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parsed.durationDays);

    return prisma.helpPost.create({
      data: {
        tenantId,
        memberId,
        type: parsed.type,
        category: parsed.category,
        title: parsed.title,
        description: parsed.description,
        urgency: parsed.urgency,
        isAnonymous: parsed.type === HelpPostType.NEED_HELP ? parsed.isAnonymous : false,
        photoUrl: parsed.photoUrl || null,
        location: parsed.location || member?.rayon || null,
        contactPhone: parsed.contactPhone || member?.phone || null,
        targetAmount: parsed.category === HelpPostCategory.FINANCIAL ? parsed.targetAmount ?? null : null,
        status: HelpPostStatus.PENDING_REVIEW,
        expiresAt,
      },
    });
  }

  // ─── MOBILE: Respond ("Saya Ingin Membantu") ─────────────────────────────────
  async respondToPost(tenantId: string, helperMemberId: string, helpPostId: string, rawData: any) {
    const parsed = respondHelpPostSchema.parse(rawData);

    const post = await prisma.helpPost.findFirst({
      where: { id: helpPostId, tenantId, status: HelpPostStatus.APPROVED },
    });
    if (!post) {
      throw new Error('Kiriman tidak ditemukan atau sudah tidak tayang.');
    }
    if (post.memberId === helperMemberId) {
      throw new Error('Anda tidak dapat merespon kiriman Anda sendiri.');
    }

    const helper = await prisma.member.findUnique({
      where: { id: helperMemberId },
      select: { firstName: true, lastName: true, phone: true },
    });

    const response = await prisma.helpResponse.create({
      data: {
        tenantId,
        helpPostId: post.id,
        helperMemberId,
        message: parsed.message,
        contactPhone: parsed.contactPhone || helper?.phone || null,
        status: HelpResponseStatus.OFFERED,
      },
    });

    // Notify post author via in-app Notification
    const helperName = helper
      ? `${helper.firstName} ${helper.lastName || ''}`.trim()
      : 'Seorang jemaat';
    const notifBody = post.isAnonymous
      ? `Ada jemaat yang tergerak merespon kiriman "${post.title}". Tim Diakonia akan membantu menghubungkan Anda.`
      : `${helperName} merespon kiriman "${post.title}": "${parsed.message.slice(0, 100)}"`;

    await prisma.notification
      .create({
        data: {
          tenantId,
          memberId: post.memberId,
          title: 'Respon Ruang Tolong-Menolong',
          body: notifBody,
          type: NotificationType.SYSTEM,
        },
      })
      .catch(() => {});

    return response;
  }

  // ─── MOBILE: Mark Own Post as Fulfilled ──────────────────────────────────────
  async markFulfilledByMember(tenantId: string, memberId: string, helpPostId: string) {
    const post = await prisma.helpPost.findFirst({
      where: { id: helpPostId, tenantId, memberId },
    });
    if (!post) throw new Error('Kiriman tidak ditemukan.');

    return prisma.helpPost.update({
      where: { id: post.id },
      data: { status: HelpPostStatus.FULFILLED },
    });
  }

  // ─── ADMIN: Summary KPIs ─────────────────────────────────────────────────────
  async getAdminSummary(tenantId: string) {
    const [grouped, totalResponses] = await Promise.all([
      prisma.helpPost.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: { _all: true },
      }),
      prisma.helpResponse.count({ where: { tenantId } }),
    ]);

    const counts: Record<string, number> = {
      PENDING_REVIEW: 0,
      APPROVED: 0,
      HANDLED_BY_CHURCH: 0,
      REJECTED: 0,
      FULFILLED: 0,
      CLOSED: 0,
    };
    for (const g of grouped) {
      counts[g.status] = g._count._all;
    }

    return {
      pending: counts.PENDING_REVIEW,
      approved: counts.APPROVED,
      handledByChurch: counts.HANDLED_BY_CHURCH,
      fulfilled: counts.FULFILLED,
      rejected: counts.REJECTED,
      closed: counts.CLOSED,
      totalResponses,
    };
  }

  // ─── ADMIN: List All Posts with Full Author & Helper Info ───────────────────
  async listForAdmin(
    tenantId: string,
    filters?: { status?: string; type?: string; category?: string; search?: string }
  ) {
    const where: any = { tenantId };
    if (filters?.status && filters.status !== 'ALL') {
      if (filters.status === 'HISTORY') {
        where.status = {
          in: [HelpPostStatus.FULFILLED, HelpPostStatus.REJECTED, HelpPostStatus.CLOSED],
        };
      } else if (Object.values(HelpPostStatus).includes(filters.status as HelpPostStatus)) {
        where.status = filters.status;
      }
    }
    if (filters?.type && Object.values(HelpPostType).includes(filters.type as HelpPostType)) {
      where.type = filters.type;
    }
    if (
      filters?.category &&
      Object.values(HelpPostCategory).includes(filters.category as HelpPostCategory)
    ) {
      where.category = filters.category;
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { member: { firstName: { contains: q, mode: 'insensitive' } } },
        { member: { lastName: { contains: q, mode: 'insensitive' } } },
      ];
    }

    return prisma.helpPost.findMany({
      where,
      orderBy: [{ urgency: 'desc' }, { createdAt: 'desc' }],
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            rayon: true,
            photoUrl: true,
          },
        },
        moderatedBy: {
          select: { id: true, name: true },
        },
        responses: {
          orderBy: { createdAt: 'desc' },
          include: {
            helperMember: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
                email: true,
                rayon: true,
              },
            },
          },
        },
      },
    });
  }

  // ─── ADMIN: Moderate Post ────────────────────────────────────────────────────
  async moderatePost(tenantId: string, moderatorUserId: string, helpPostId: string, rawData: any) {
    const parsed = moderateHelpPostSchema.parse(rawData);

    const existing = await prisma.helpPost.findFirst({
      where: { id: helpPostId, tenantId },
    });
    if (!existing) throw new Error('Kiriman tidak ditemukan.');

    if (parsed.action === 'REJECT' && !parsed.moderationNote) {
      throw new Error('Alasan penolakan wajib diisi.');
    }

    const statusMap: Record<typeof parsed.action, HelpPostStatus> = {
      APPROVE: HelpPostStatus.APPROVED,
      HANDLE_INTERNALLY: HelpPostStatus.HANDLED_BY_CHURCH,
      REJECT: HelpPostStatus.REJECTED,
      FULFILL: HelpPostStatus.FULFILLED,
      CLOSE: HelpPostStatus.CLOSED,
    };

    const nextStatus = statusMap[parsed.action];

    const updated = await prisma.helpPost.update({
      where: { id: existing.id },
      data: {
        status: nextStatus,
        moderationNote: parsed.moderationNote !== undefined ? parsed.moderationNote : existing.moderationNote,
        moderatedById: moderatorUserId,
        moderatedAt: new Date(),
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.urgency !== undefined ? { urgency: parsed.urgency } : {}),
        ...(parsed.isAnonymous !== undefined ? { isAnonymous: parsed.isAnonymous } : {}),
        ...(parsed.location !== undefined ? { location: parsed.location } : {}),
        ...(parsed.targetAmount !== undefined ? { targetAmount: parsed.targetAmount } : {}),
        ...(parsed.expiresAt !== undefined
          ? { expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null }
          : {}),
      },
    });

    // Notify member about moderation decision
    const notifMessages: Partial<Record<HelpPostStatus, { title: string; body: string; type: NotificationType }>> = {
      [HelpPostStatus.APPROVED]: {
        title: 'Kiriman Tolong-Menolong Disetujui',
        body: `Kiriman "${updated.title}" telah diverifikasi dan kini tayang di Ruang Tolong-Menolong.`,
        type: NotificationType.APPROVAL,
      },
      [HelpPostStatus.HANDLED_BY_CHURCH]: {
        title: 'Kiriman Ditangani Tim Diakonia',
        body: `Tim Diakonia/Pastoral gereja menerima kiriman "${updated.title}" dan akan menindaklanjutinya secara langsung untuk menjaga privasi Anda.${updated.moderationNote ? ` Catatan: ${updated.moderationNote}` : ''}`,
        type: NotificationType.SYSTEM,
      },
      [HelpPostStatus.REJECTED]: {
        title: 'Kiriman Belum Dapat Ditayangkan',
        body: `Kiriman "${updated.title}" belum dapat ditayangkan. Alasan: ${updated.moderationNote || '-'}`,
        type: NotificationType.REJECTION,
      },
      [HelpPostStatus.FULFILLED]: {
        title: 'Kiriman Ditandai Terpenuhi',
        body: `Puji Tuhan! Kiriman "${updated.title}" telah ditandai terpenuhi.`,
        type: NotificationType.APPROVAL,
      },
    };

    const msg = notifMessages[nextStatus];
    if (msg) {
      await prisma.notification
        .create({
          data: {
            tenantId,
            memberId: existing.memberId,
            title: msg.title,
            body: msg.body,
            type: msg.type,
          },
        })
        .catch(() => {});
    }

    return updated;
  }

  // ─── ADMIN: Update Helper Response Status ────────────────────────────────────
  async updateResponseStatus(tenantId: string, responseId: string, status: HelpResponseStatus) {
    if (!Object.values(HelpResponseStatus).includes(status)) {
      throw new Error('Status respon tidak valid.');
    }
    const existing = await prisma.helpResponse.findFirst({
      where: { id: responseId, tenantId },
    });
    if (!existing) throw new Error('Data respon tidak ditemukan.');

    return prisma.helpResponse.update({
      where: { id: existing.id },
      data: { status },
    });
  }

  // ─── ADMIN: Delete Post ──────────────────────────────────────────────────────
  async deletePost(tenantId: string, helpPostId: string) {
    const existing = await prisma.helpPost.findFirst({
      where: { id: helpPostId, tenantId },
    });
    if (!existing) throw new Error('Kiriman tidak ditemukan.');

    await prisma.helpPost.delete({ where: { id: existing.id } });
    return { deleted: true };
  }
}
