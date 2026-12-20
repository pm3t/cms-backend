import { prisma } from '../../prisma';

export class RayonService {
  async listRayons(tenantId: string, includeInactive = false) {
    const where: any = { tenantId };
    if (!includeInactive) {
      where.isActive = true;
    }

    const [rayons, memberCounts, familyCounts] = await Promise.all([
      prisma.rayon.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      }),
      prisma.member.groupBy({
        by: ['rayon'],
        where: { tenantId, rayon: { not: null } },
        _count: { id: true },
      }),
      prisma.family.groupBy({
        by: ['rayon'],
        where: { tenantId, rayon: { not: null } },
        _count: { id: true },
      }),
    ]);

    const memberCountMap = new Map<string, number>();
    memberCounts.forEach((row) => {
      if (row.rayon) memberCountMap.set(row.rayon.trim(), row._count.id);
    });

    const familyCountMap = new Map<string, number>();
    familyCounts.forEach((row) => {
      if (row.rayon) familyCountMap.set(row.rayon.trim(), row._count.id);
    });

    return rayons.map((r) => ({
      ...r,
      memberCount: memberCountMap.get(r.name.trim()) || 0,
      familyCount: familyCountMap.get(r.name.trim()) || 0,
    }));
  }

  async createRayon(
    tenantId: string,
    data: {
      name: string;
      code?: string;
      coordinatorName?: string;
      coordinatorPhone?: string;
      description?: string;
      color?: string;
      sortOrder?: number;
    }
  ) {
    const name = data.name?.trim();
    if (!name) {
      throw new Error('Nama rayon wajib diisi.');
    }

    const existing = await prisma.rayon.findUnique({
      where: { tenantId_name: { tenantId, name } },
    });
    if (existing) {
      throw new Error(`Rayon "${name}" sudah terdaftar.`);
    }

    return prisma.rayon.create({
      data: {
        tenantId,
        name,
        code: data.code?.trim() || null,
        coordinatorName: data.coordinatorName?.trim() || null,
        coordinatorPhone: data.coordinatorPhone?.trim() || null,
        description: data.description?.trim() || null,
        color: data.color?.trim() || null,
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
        isActive: true,
      },
    });
  }

  async updateRayon(
    tenantId: string,
    id: string,
    data: {
      name?: string;
      code?: string | null;
      coordinatorName?: string | null;
      coordinatorPhone?: string | null;
      description?: string | null;
      color?: string | null;
      isActive?: boolean;
      sortOrder?: number;
    }
  ) {
    const existing = await prisma.rayon.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new Error('Rayon tidak ditemukan.');
    }

    const newName = data.name !== undefined ? data.name.trim() : existing.name;
    if (!newName) {
      throw new Error('Nama rayon wajib diisi.');
    }

    if (newName !== existing.name) {
      const duplicate = await prisma.rayon.findUnique({
        where: { tenantId_name: { tenantId, name: newName } },
      });
      if (duplicate) {
        throw new Error(`Rayon "${newName}" sudah digunakan.`);
      }
    }

    // Update Rayon and cascade rename to Member & Family records in one transaction
    return prisma.$transaction(async (tx) => {
      const updated = await tx.rayon.update({
        where: { id },
        data: {
          name: newName,
          code: data.code !== undefined ? (data.code?.trim() || null) : existing.code,
          coordinatorName:
            data.coordinatorName !== undefined
              ? (data.coordinatorName?.trim() || null)
              : existing.coordinatorName,
          coordinatorPhone:
            data.coordinatorPhone !== undefined
              ? (data.coordinatorPhone?.trim() || null)
              : existing.coordinatorPhone,
          description:
            data.description !== undefined
              ? (data.description?.trim() || null)
              : existing.description,
          color: data.color !== undefined ? (data.color?.trim() || null) : existing.color,
          isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
          sortOrder: data.sortOrder !== undefined ? data.sortOrder : existing.sortOrder,
        },
      });

      if (newName !== existing.name) {
        await tx.member.updateMany({
          where: { tenantId, rayon: existing.name },
          data: { rayon: newName },
        });
        await tx.family.updateMany({
          where: { tenantId, rayon: existing.name },
          data: { rayon: newName },
        });
      }

      return updated;
    });
  }

  async deleteRayon(tenantId: string, id: string) {
    const existing = await prisma.rayon.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new Error('Rayon tidak ditemukan.');
    }

    await prisma.rayon.delete({ where: { id } });
    return { deleted: true, id, name: existing.name };
  }

  /**
   * Imports distinct rayon names already stored on members/families into Master Rayon.
   */
  async syncFromExistingData(tenantId: string) {
    const [members, families, existing] = await Promise.all([
      prisma.member.findMany({
        where: { tenantId, rayon: { not: null } },
        select: { rayon: true },
        distinct: ['rayon'],
      }),
      prisma.family.findMany({
        where: { tenantId, rayon: { not: null } },
        select: { rayon: true },
        distinct: ['rayon'],
      }),
      prisma.rayon.findMany({
        where: { tenantId },
        select: { name: true },
      }),
    ]);

    const existingNames = new Set(existing.map((r) => r.name.trim().toLowerCase()));
    const toCreate = new Set<string>();

    [...members, ...families].forEach((item) => {
      const name = item.rayon?.trim();
      if (name && !existingNames.has(name.toLowerCase())) {
        toCreate.add(name);
      }
    });

    if (toCreate.size > 0) {
      await prisma.rayon.createMany({
        data: Array.from(toCreate).map((name, idx) => ({
          tenantId,
          name,
          sortOrder: existing.length + idx,
          isActive: true,
        })),
        skipDuplicates: true,
      });
    }

    return { importedCount: toCreate.size, importedNames: Array.from(toCreate) };
  }
}

export const rayonService = new RayonService();
