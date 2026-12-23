import { randomUUID } from 'crypto';
import { prisma } from '../../prisma';

export interface TenantDataScopes {
  includeMaster?: boolean;
  includeMembers?: boolean;
  includeTransactions?: boolean;
  includeUsers?: boolean;
}

export interface TenantBackupSnapshot {
  meta: {
    version: string;
    exportedAt: string;
    sourceTenantId: string;
    sourceTenantName: string;
    counts: Record<string, number>;
  };
  data: {
    tenantProfile?: any;
    branches?: any[];
    digitalConfig?: any;
    rayons: any[];
    financeCategories: any[];
    skills: any[];
    worshipServices: any[];
    facilities: any[];
    equipments: any[];
    communicationTemplates: any[];
    certificateTemplates: any[];
    ministries: any[];
    families: any[];
    members: any[];
    sacraments: any[];
    emergencyContacts?: any[];
    memberSkills: any[];
    ministryMembers: any[];
    smallGroups: any[];
    smallGroupMembers: any[];
    careGroups: any[];
    careGroupMembers: any[];
    donationProjects: any[];
    pledges: any[];
    budgets: any[];
    financialRecords: any[];
    events: any[];
    eventRegistrations: any[];
    attendanceRecords?: any[];
    serviceRosters?: any[];
    servicePositions?: any[];
    volunteerRecruitments?: any[];
    volunteerApplications?: any[];
    ministryMeetings: any[];
    ministryMeetingAttendances: any[];
    smallGroupMeetings: any[];
    smallGroupAttendances: any[];
    pastoralVisitations: any[];
    counselingRecords?: any[];
    crisisRecords?: any[];
    prayerRequests: any[];
    documents: any[];
    documentVersions?: any[];
    certificates?: any[];
    sacramentRequests?: any[];
    facilityBookings: any[];
    maintenanceSchedules?: any[];
    utilityRecords?: any[];
    equipmentLogs?: any[];
    announcements?: any[];
    newsletters?: any[];
    bulletins?: any[];
    sermons?: any[];
    dailyDevotions?: any[];
    bibleReadingPlans?: any[];
    bibleReadingPlanDays?: any[];
    roles: any[];
    users: any[];
  };
}

export class TenantDataUtilityService {
  /**
   * 1. Export full JSON snapshot for a single tenant.
   */
  async exportTenantBackup(tenantId: string): Promise<TenantBackupSnapshot> {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
        logoUrl: true,
        latitude: true,
        longitude: true,
      },
    });
    if (!tenant) {
      throw new Error(`Tenant "${tenantId}" tidak ditemukan.`);
    }

    const [
      branches,
      digitalConfig,
      rayons,
      financeCategories,
      skills,
      worshipServices,
      facilities,
      equipments,
      communicationTemplates,
      certificateTemplates,
      ministries,
      families,
      members,
      sacraments,
      emergencyContacts,
      memberSkills,
      ministryMembers,
      smallGroups,
      smallGroupMembers,
      careGroups,
      careGroupMembers,
      donationProjects,
      pledges,
      budgets,
      financialRecords,
      events,
      eventRegistrations,
      attendanceRecords,
      serviceRosters,
      servicePositions,
      volunteerRecruitments,
      volunteerApplications,
      ministryMeetings,
      ministryMeetingAttendances,
      smallGroupMeetings,
      smallGroupAttendances,
      pastoralVisitations,
      counselingRecords,
      crisisRecords,
      prayerRequests,
      documents,
      documentVersions,
      certificates,
      sacramentRequests,
      facilityBookings,
      maintenanceSchedules,
      utilityRecords,
      equipmentLogs,
      announcements,
      newsletters,
      bulletins,
      sermons,
      dailyDevotions,
      bibleReadingPlans,
      bibleReadingPlanDays,
      roles,
      users,
    ] = await Promise.all([
      prisma.branch.findMany({ where: { tenantId } }),
      prisma.digitalConfig.findUnique({ where: { tenantId } }),
      prisma.rayon.findMany({ where: { tenantId } }),
      prisma.financeCategory.findMany({ where: { tenantId } }),
      prisma.skill.findMany({ where: { tenantId } }),
      prisma.worshipService.findMany({ where: { tenantId } }),
      prisma.facility.findMany({ where: { tenantId } }),
      prisma.equipment.findMany({ where: { tenantId } }),
      prisma.communicationTemplate.findMany({ where: { tenantId } }),
      prisma.certificateTemplate.findMany({ where: { tenantId } }),
      prisma.ministry.findMany({ where: { tenantId } }),
      prisma.family.findMany({ where: { tenantId } }),
      prisma.member.findMany({ where: { tenantId } }),
      prisma.sacramentRecord.findMany({ where: { member: { tenantId } } }),
      prisma.emergencyContact.findMany({ where: { tenantId } }),
      prisma.memberSkill.findMany({ where: { member: { tenantId } } }),
      prisma.ministryMember.findMany({ where: { ministry: { tenantId } } }),
      prisma.smallGroup.findMany({ where: { tenantId } }),
      prisma.smallGroupMember.findMany({ where: { group: { tenantId } } }),
      prisma.careGroup.findMany({ where: { tenantId } }),
      prisma.careGroupMember.findMany({ where: { group: { tenantId } } }),
      prisma.donationProject.findMany({ where: { tenantId } }),
      prisma.pledge.findMany({ where: { tenantId } }),
      prisma.budget.findMany({ where: { tenantId } }),
      prisma.financialRecord.findMany({ where: { tenantId } }),
      prisma.event.findMany({ where: { tenantId } }),
      prisma.eventRegistration.findMany({ where: { event: { tenantId } } }),
      prisma.attendanceRecord.findMany({ where: { tenantId } }),
      prisma.serviceRoster.findMany({ where: { ministry: { tenantId } } }),
      prisma.servicePosition.findMany({ where: { roster: { ministry: { tenantId } } } }),
      prisma.volunteerRecruitment.findMany({ where: { ministry: { tenantId } } }),
      prisma.volunteerApplication.findMany({ where: { recruitment: { ministry: { tenantId } } } }),
      prisma.ministryMeeting.findMany({ where: { tenantId } }),
      prisma.ministryMeetingAttendance.findMany({ where: { meeting: { tenantId } } }),
      prisma.smallGroupMeeting.findMany({ where: { group: { tenantId } } }),
      prisma.smallGroupAttendance.findMany({ where: { meeting: { group: { tenantId } } } }),
      prisma.pastoralVisitation.findMany({ where: { tenantId } }),
      prisma.counselingRecord.findMany({ where: { tenantId } }),
      prisma.crisisRecord.findMany({ where: { tenantId } }),
      prisma.prayerRequest.findMany({ where: { tenantId } }),
      prisma.document.findMany({ where: { tenantId } }),
      prisma.documentVersion.findMany({ where: { document: { tenantId } } }),
      prisma.certificate.findMany({ where: { tenantId } }),
      prisma.sacramentRequest.findMany({ where: { tenantId } }),
      prisma.facilityBooking.findMany({ where: { tenantId } }),
      prisma.maintenanceSchedule.findMany({ where: { tenantId } }),
      prisma.utilityRecord.findMany({ where: { tenantId } }),
      prisma.equipmentLog.findMany({ where: { equipment: { tenantId } } }),
      prisma.announcement.findMany({ where: { tenantId } }),
      prisma.newsletter.findMany({ where: { tenantId } }),
      prisma.bulletin.findMany({ where: { tenantId } }),
      prisma.sermon.findMany({ where: { tenantId } }),
      prisma.dailyDevotion.findMany({ where: { tenantId } }),
      prisma.bibleReadingPlan.findMany({ where: { tenantId } }),
      prisma.bibleReadingPlanDay.findMany({ where: { plan: { tenantId } } }),
      prisma.role.findMany({
        where: { tenantId },
        include: { permissions: { include: { permission: { select: { name: true } } } } },
      }),
      prisma.user.findMany({
        where: { tenantId, isSuperAdmin: false },
      }),
    ]);

    const data = {
      tenantProfile: {
        address: tenant.address,
        phone: tenant.phone,
        email: tenant.email,
        logoUrl: tenant.logoUrl,
        latitude: tenant.latitude,
        longitude: tenant.longitude,
      },
      branches,
      digitalConfig,
      rayons,
      financeCategories,
      skills,
      worshipServices,
      facilities,
      equipments,
      communicationTemplates,
      certificateTemplates,
      ministries,
      families,
      members,
      sacraments,
      emergencyContacts,
      memberSkills,
      ministryMembers,
      smallGroups,
      smallGroupMembers,
      careGroups,
      careGroupMembers,
      donationProjects,
      pledges,
      budgets,
      financialRecords,
      events,
      eventRegistrations,
      attendanceRecords,
      serviceRosters,
      servicePositions,
      volunteerRecruitments,
      volunteerApplications,
      ministryMeetings,
      ministryMeetingAttendances,
      smallGroupMeetings,
      smallGroupAttendances,
      pastoralVisitations,
      counselingRecords,
      crisisRecords,
      prayerRequests,
      documents,
      documentVersions,
      certificates,
      sacramentRequests,
      facilityBookings,
      maintenanceSchedules,
      utilityRecords,
      equipmentLogs,
      announcements,
      newsletters,
      bulletins,
      sermons,
      dailyDevotions,
      bibleReadingPlans,
      bibleReadingPlanDays,
      roles,
      users,
    };

    const counts: Record<string, number> = {};
    (Object.keys(data) as Array<keyof typeof data>).forEach((k) => {
      const val = data[k];
      if (Array.isArray(val)) counts[k] = val.length;
    });

    return {
      meta: {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        sourceTenantId: tenant.id,
        sourceTenantName: tenant.name,
        counts,
      },
      data,
    };
  }

  /**
   * 2. Restore a JSON snapshot into targetTenantId (Replace mode with full UUID remapping).
   * Never deletes Super Admin accounts, Plans, or Billing/Subscriptions.
   */
  async restoreTenantBackup(
    targetTenantId: string,
    snapshot: TenantBackupSnapshot,
    scopes: TenantDataScopes = {}
  ) {
    const targetTenant = await prisma.tenant.findUnique({
      where: { id: targetTenantId },
      select: { id: true, name: true },
    });
    if (!targetTenant) {
      throw new Error(`Tenant tujuan "${targetTenantId}" tidak ditemukan.`);
    }

    if (!snapshot || !snapshot.data || typeof snapshot.data !== 'object') {
      throw new Error('Format file backup JSON tidak valid.');
    }

    const includeMaster = scopes.includeMaster !== false;
    const includeMembers = scopes.includeMembers !== false;
    const includeTransactions = scopes.includeTransactions !== false;
    const includeUsers = scopes.includeUsers === true; // Default: false

    const d = snapshot.data;

    // Remap every old UUID -> brand new UUID so Copy A -> B and Restore never collide with other tenants
    const idMap = new Map<string, string>();
    const mapId = (oldId?: string | null): string | null => {
      if (!oldId) return null;
      if (!idMap.has(oldId)) {
        idMap.set(oldId, randomUUID());
      }
      return idMap.get(oldId)!;
    };
    const lookupId = (oldId?: string | null): string | null => {
      if (!oldId) return null;
      return idMap.get(oldId) || null;
    };

    const toDate = (v: any): Date | null => {
      if (!v) return null;
      const dt = new Date(v);
      return isNaN(dt.getTime()) ? null : dt;
    };

    const suffix = randomUUID().slice(0, 6).toUpperCase();
    const restoredCounts: Record<string, number> = {};

    await prisma.$transaction(
      async (tx) => {
        // ── STEP 1: PURGE EXISTING DATA FOR SELECTED SCOPES IN TARGET TENANT ──
        if (includeTransactions) {
          await tx.ministryMeetingAttendance.deleteMany({ where: { meeting: { tenantId: targetTenantId } } });
          await tx.ministryMeeting.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.servicePosition.deleteMany({ where: { roster: { ministry: { tenantId: targetTenantId } } } });
          await tx.serviceRoster.deleteMany({ where: { ministry: { tenantId: targetTenantId } } });
          await tx.volunteerApplication.deleteMany({ where: { recruitment: { ministry: { tenantId: targetTenantId } } } });
          await tx.volunteerRecruitment.deleteMany({ where: { ministry: { tenantId: targetTenantId } } });
          await tx.attendanceRecord.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.smallGroupAttendance.deleteMany({ where: { meeting: { group: { tenantId: targetTenantId } } } });
          await tx.smallGroupMeeting.deleteMany({ where: { group: { tenantId: targetTenantId } } });
          await tx.eventRegistration.deleteMany({ where: { event: { tenantId: targetTenantId } } });
          await tx.event.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.financialRecord.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.budget.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.pledge.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.donationProject.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.pastoralVisitation.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.counselingRecord.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.crisisRecord.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.prayerRequest.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.sacramentRequest.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.certificate.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.documentVersion.deleteMany({ where: { document: { tenantId: targetTenantId } } });
          await tx.document.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.facilityBooking.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.maintenanceSchedule.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.utilityRecord.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.equipmentLog.deleteMany({ where: { equipment: { tenantId: targetTenantId } } });
          await tx.announcement.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.newsletter.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.bulletin.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.sermon.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.dailyDevotion.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.bibleReadingPlanDay.deleteMany({ where: { plan: { tenantId: targetTenantId } } });
          await tx.bibleReadingPlan.deleteMany({ where: { tenantId: targetTenantId } });
        }

        if (includeMembers) {
          // Detach any existing users pointing to members before purging members
          await tx.user.updateMany({
            where: { tenantId: targetTenantId, memberId: { not: null } },
            data: { memberId: null },
          });
          await tx.emergencyContact.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.careGroupMember.deleteMany({ where: { group: { tenantId: targetTenantId } } });
          await tx.careGroup.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.smallGroupMember.deleteMany({ where: { group: { tenantId: targetTenantId } } });
          await tx.smallGroup.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.ministryMember.deleteMany({ where: { ministry: { tenantId: targetTenantId } } });
          await tx.memberSkill.deleteMany({ where: { member: { tenantId: targetTenantId } } });
          await tx.sacramentRecord.deleteMany({ where: { member: { tenantId: targetTenantId } } });
          await tx.family.updateMany({
            where: { tenantId: targetTenantId },
            data: { headOfFamilyId: null },
          });
          await tx.ministry.updateMany({
            where: { tenantId: targetTenantId },
            data: { leaderId: null },
          });
          await tx.member.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.family.deleteMany({ where: { tenantId: targetTenantId } });
        }

        if (includeMaster) {
          await tx.user.updateMany({
            where: { tenantId: targetTenantId, scopedMinistryId: { not: null } },
            data: { scopedMinistryId: null },
          });
          await tx.ministry.updateMany({
            where: { tenantId: targetTenantId },
            data: { parentId: null, leaderId: null },
          });
          await tx.ministry.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.branch.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.digitalConfig.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.rayon.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.financeCategory.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.skill.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.worshipService.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.equipment.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.facility.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.communicationTemplate.deleteMany({ where: { tenantId: targetTenantId } });
          await tx.certificateTemplate.deleteMany({ where: { tenantId: targetTenantId } });
        }

        if (includeUsers) {
          await tx.user.deleteMany({ where: { tenantId: targetTenantId, isSuperAdmin: false } });
          await tx.role.deleteMany({ where: { tenantId: targetTenantId } });
        }

        // ── STEP 2: RESTORE MASTER & STRUCTURE DATA ──
        if (includeMaster) {
          // Tenant profile / branding (preserves target tenant's own id & name)
          if (d.tenantProfile) {
            await tx.tenant.update({
              where: { id: targetTenantId },
              data: {
                address: d.tenantProfile.address ?? undefined,
                phone: d.tenantProfile.phone ?? undefined,
                email: d.tenantProfile.email ?? undefined,
                logoUrl: d.tenantProfile.logoUrl ?? undefined,
                latitude: d.tenantProfile.latitude ?? undefined,
                longitude: d.tenantProfile.longitude ?? undefined,
              },
            });
          }

          for (const br of d.branches || []) {
            await tx.branch.create({
              data: {
                id: mapId(br.id)!,
                tenantId: targetTenantId,
                name: br.name,
                address: br.address ?? null,
                phone: br.phone ?? null,
              },
            });
          }
          restoredCounts.branches = (d.branches || []).length;

          if (d.digitalConfig) {
            await tx.digitalConfig.create({
              data: {
                id: mapId(d.digitalConfig.id)!,
                tenantId: targetTenantId,
                liveStreamUrl: d.digitalConfig.liveStreamUrl ?? null,
                websiteApiKey: null, // Avoid colliding with global unique websiteApiKey
                socialWebhookUrl: d.digitalConfig.socialWebhookUrl ?? null,
                autoPostSermons: d.digitalConfig.autoPostSermons ?? false,
                autoPostBulletins: d.digitalConfig.autoPostBulletins ?? false,
              },
            });
          }

          for (const r of d.rayons || []) {
            await tx.rayon.create({
              data: {
                id: mapId(r.id)!,
                tenantId: targetTenantId,
                name: r.name,
                code: r.code ?? null,
                coordinatorName: r.coordinatorName ?? null,
                coordinatorPhone: r.coordinatorPhone ?? null,
                description: r.description ?? null,
                color: r.color ?? null,
                isActive: r.isActive ?? true,
                sortOrder: r.sortOrder ?? 0,
              },
            });
          }
          restoredCounts.rayons = (d.rayons || []).length;

          for (const fc of d.financeCategories || []) {
            await tx.financeCategory.create({
              data: {
                id: mapId(fc.id)!,
                tenantId: targetTenantId,
                name: fc.name,
                code: fc.code ?? null,
                type: fc.type || 'OFFERING',
                description: fc.description ?? null,
                isPublic: fc.isPublic ?? true,
                isActive: fc.isActive ?? true,
                sortOrder: fc.sortOrder ?? 0,
              },
            });
          }
          restoredCounts.financeCategories = (d.financeCategories || []).length;

          for (const sk of d.skills || []) {
            await tx.skill.create({
              data: {
                id: mapId(sk.id)!,
                tenantId: targetTenantId,
                name: sk.name,
                description: sk.description ?? null,
              },
            });
          }
          restoredCounts.skills = (d.skills || []).length;

          for (const ws of d.worshipServices || []) {
            await tx.worshipService.create({
              data: {
                id: mapId(ws.id)!,
                tenantId: targetTenantId,
                name: ws.name,
                dayOfWeek: ws.dayOfWeek ?? 0,
                startTime: ws.startTime || '09:00',
                endTime: ws.endTime ?? null,
                location: ws.location ?? null,
              },
            });
          }
          restoredCounts.worshipServices = (d.worshipServices || []).length;

          for (const fac of d.facilities || []) {
            await tx.facility.create({
              data: {
                id: mapId(fac.id)!,
                tenantId: targetTenantId,
                name: fac.name,
                type: fac.type || 'OTHER',
                capacity: fac.capacity ?? null,
                location: fac.location ?? null,
                description: fac.description ?? null,
                amenities: fac.amenities ?? null,
                isActive: fac.isActive ?? true,
              },
            });
          }
          restoredCounts.facilities = (d.facilities || []).length;

          for (const eq of d.equipments || []) {
            await tx.equipment.create({
              data: {
                id: mapId(eq.id)!,
                tenantId: targetTenantId,
                name: eq.name,
                category: eq.category || 'General',
                serialNumber: eq.serialNumber ?? null,
                purchaseDate: toDate(eq.purchaseDate),
                purchasePrice: eq.purchasePrice ?? null,
                condition: eq.condition || 'GOOD',
                location: eq.location ?? null,
                description: eq.description ?? null,
                nextMaintenanceDate: toDate(eq.nextMaintenanceDate),
                isActive: eq.isActive ?? true,
              },
            });
          }
          restoredCounts.equipments = (d.equipments || []).length;

          for (const ct of d.communicationTemplates || []) {
            await tx.communicationTemplate.create({
              data: {
                id: mapId(ct.id)!,
                tenantId: targetTenantId,
                name: ct.name,
                subject: ct.subject,
                body: ct.body,
                channel: ct.channel || 'INBOX',
              },
            });
          }
          restoredCounts.communicationTemplates = (d.communicationTemplates || []).length;

          for (const certT of d.certificateTemplates || []) {
            await tx.certificateTemplate.create({
              data: {
                id: mapId(certT.id)!,
                tenantId: targetTenantId,
                name: certT.name,
                type: certT.type || 'OTHER',
                content: certT.content,
                isDefault: certT.isDefault ?? false,
              },
            });
          }
          restoredCounts.certificateTemplates = (d.certificateTemplates || []).length;

          // Ministries pass 1: create without parentId / leaderId
          for (const m of d.ministries || []) {
            await tx.ministry.create({
              data: {
                id: mapId(m.id)!,
                tenantId: targetTenantId,
                name: m.name,
                description: m.description ?? null,
                unitType: m.unitType || 'TEAM',
                allowRoster: m.allowRoster ?? true,
                sortOrder: m.sortOrder ?? 0,
              },
            });
          }
          // Ministries pass 2: link parentId hierarchy
          for (const m of d.ministries || []) {
            const mappedParentId = lookupId(m.parentId);
            if (mappedParentId) {
              await tx.ministry.update({
                where: { id: lookupId(m.id)! },
                data: { parentId: mappedParentId },
              });
            }
          }
          restoredCounts.ministries = (d.ministries || []).length;
        }

        // ── STEP 3: RESTORE MEMBERS, FAMILIES & GROUPS ──
        if (includeMembers) {
          // Families pass 1 (without headOfFamilyId)
          for (const fam of d.families || []) {
            await tx.family.create({
              data: {
                id: mapId(fam.id)!,
                tenantId: targetTenantId,
                name: fam.name,
                kkjNumber: fam.kkjNumber ? `${fam.kkjNumber}-${suffix}` : null,
                address: fam.address ?? null,
                district: fam.district ?? null,
                city: fam.city ?? null,
                province: fam.province ?? null,
                postalCode: fam.postalCode ?? null,
                phone: fam.phone ?? null,
                rayon: fam.rayon ?? null,
                branch: fam.branch ?? null,
                marriageStatus: fam.marriageStatus ?? null,
                marriageDate: toDate(fam.marriageDate),
                marriagePlace: fam.marriagePlace ?? null,
                notes: fam.notes ?? null,
              },
            });
          }
          restoredCounts.families = (d.families || []).length;

          // Members
          for (const mem of d.members || []) {
            await tx.member.create({
              data: {
                id: mapId(mem.id)!,
                tenantId: targetTenantId,
                firstName: mem.firstName,
                lastName: mem.lastName ?? null,
                referenceNumber: mem.referenceNumber ?? null,
                gender: mem.gender ?? null,
                birthDate: toDate(mem.birthDate),
                birthPlace: mem.birthPlace ?? null,
                phone: mem.phone ?? null,
                email: mem.email ?? null,
                address: mem.address ?? null,
                district: mem.district ?? null,
                city: mem.city ?? null,
                postalCode: mem.postalCode ?? null,
                rayon: mem.rayon ?? null,
                latitude: mem.latitude ?? null,
                longitude: mem.longitude ?? null,
                photoUrl: mem.photoUrl ?? null,
                memberType: mem.memberType || 'MEMBER',
                status: mem.status || 'ACTIVE',
                category: mem.category || 'ADULT',
                isPrivate: mem.isPrivate ?? false,
                familyId: lookupId(mem.familyId),
                familyRole: mem.familyRole ?? null,
                familyRelation: mem.familyRelation ?? null,
                education: mem.education ?? null,
                occupation: mem.occupation ?? null,
                isBaptized: mem.isBaptized ?? false,
                baptizedDate: toDate(mem.baptizedDate),
                isDedicated: mem.isDedicated ?? false,
                dedicatedDate: toDate(mem.dedicatedDate),
                isMarried: mem.isMarried ?? false,
                marriageDate: toDate(mem.marriageDate),
                passwordHash: mem.passwordHash ?? null,
              },
            });
          }
          restoredCounts.members = (d.members || []).length;

          // Families pass 2: link headOfFamilyId
          for (const fam of d.families || []) {
            const headId = lookupId(fam.headOfFamilyId);
            if (headId) {
              await tx.family.update({
                where: { id: lookupId(fam.id)! },
                data: { headOfFamilyId: headId },
              });
            }
          }

          // Ministries pass 3: link leaderId now that members exist
          if (includeMaster) {
            for (const m of d.ministries || []) {
              const leaderId = lookupId(m.leaderId);
              if (leaderId) {
                await tx.ministry.update({
                  where: { id: lookupId(m.id)! },
                  data: { leaderId },
                });
              }
            }
          }

          // Sacraments
          for (const sac of d.sacraments || []) {
            const mId = lookupId(sac.memberId);
            if (!mId) continue;
            await tx.sacramentRecord.create({
              data: {
                id: mapId(sac.id)!,
                memberId: mId,
                type: sac.type,
                date: toDate(sac.date) || new Date(),
                location: sac.location ?? null,
                pastorName: sac.pastorName ?? null,
              },
            });
          }
          restoredCounts.sacraments = (d.sacraments || []).length;

          // EmergencyContacts
          for (const ec of d.emergencyContacts || []) {
            const mId = lookupId(ec.memberId);
            if (!mId) continue;
            await tx.emergencyContact.create({
              data: {
                id: mapId(ec.id)!,
                tenantId: targetTenantId,
                memberId: mId,
                name: ec.name,
                relationship: ec.relationship,
                phone: ec.phone,
                email: ec.email ?? null,
                isPrimary: ec.isPrimary ?? false,
              },
            });
          }

          // MemberSkills
          for (const ms of d.memberSkills || []) {
            const mId = lookupId(ms.memberId);
            const sId = lookupId(ms.skillId);
            if (!mId || !sId) continue;
            await tx.memberSkill.create({
              data: {
                id: mapId(ms.id)!,
                memberId: mId,
                skillId: sId,
                proficiency: ms.proficiency ?? null,
              },
            });
          }

          // MinistryMembers
          for (const mm of d.ministryMembers || []) {
            const minId = lookupId(mm.ministryId);
            const memId = lookupId(mm.memberId);
            if (!minId || !memId) continue;
            await tx.ministryMember.create({
              data: {
                id: mapId(mm.id)!,
                ministryId: minId,
                memberId: memId,
                role: mm.role || 'ANGGOTA',
              },
            });
          }
          restoredCounts.ministryMembers = (d.ministryMembers || []).length;

          // SmallGroups & Members
          for (const sg of d.smallGroups || []) {
            await tx.smallGroup.create({
              data: {
                id: mapId(sg.id)!,
                tenantId: targetTenantId,
                name: sg.name,
                description: sg.description ?? null,
                type: sg.type || 'CELL_GROUP',
                meetingSchedule: sg.meetingSchedule ?? null,
                location: sg.location ?? null,
                ministryId: lookupId(sg.ministryId),
              },
            });
          }
          restoredCounts.smallGroups = (d.smallGroups || []).length;

          for (const sgm of d.smallGroupMembers || []) {
            const gId = lookupId(sgm.groupId);
            const mId = lookupId(sgm.memberId);
            if (!gId || !mId) continue;
            await tx.smallGroupMember.create({
              data: {
                id: mapId(sgm.id)!,
                groupId: gId,
                memberId: mId,
                role: sgm.role || 'MEMBER',
              },
            });
          }

          // CareGroups & Members
          for (const cg of d.careGroups || []) {
            await tx.careGroup.create({
              data: {
                id: mapId(cg.id)!,
                tenantId: targetTenantId,
                name: cg.name,
                description: cg.description ?? null,
                leaderId: lookupId(cg.leaderId),
                leaderName: cg.leaderName ?? null,
              },
            });
          }
          for (const cgm of d.careGroupMembers || []) {
            const cgId = lookupId(cgm.groupId || cgm.careGroupId);
            const mId = lookupId(cgm.memberId);
            if (!cgId || !mId) continue;
            await tx.careGroupMember.create({
              data: {
                id: mapId(cgm.id)!,
                groupId: cgId,
                memberId: mId,
              },
            });
          }
        }

        // ── STEP 4: RESTORE TRANSACTIONS, EVENTS, MEETINGS, PASTORAL, DOCS ──
        if (includeTransactions) {
          for (const dp of d.donationProjects || []) {
            await tx.donationProject.create({
              data: {
                id: mapId(dp.id)!,
                tenantId: targetTenantId,
                name: dp.name,
                description: dp.description ?? null,
                targetAmount: dp.targetAmount ?? null,
                startDate: toDate(dp.startDate) || new Date(),
                endDate: toDate(dp.endDate),
                isActive: dp.isActive ?? true,
              },
            });
          }
          restoredCounts.donationProjects = (d.donationProjects || []).length;

          for (const pl of d.pledges || []) {
            const mId = lookupId(pl.memberId);
            if (!mId) continue;
            await tx.pledge.create({
              data: {
                id: mapId(pl.id)!,
                tenantId: targetTenantId,
                memberId: mId,
                projectId: lookupId(pl.projectId),
                amount: pl.amount,
                startDate: toDate(pl.startDate) || new Date(),
                endDate: toDate(pl.endDate),
                status: pl.status || 'ACTIVE',
              },
            });
          }

          for (const bg of d.budgets || []) {
            await tx.budget.create({
              data: {
                id: mapId(bg.id)!,
                tenantId: targetTenantId,
                year: bg.year,
                month: bg.month ?? null,
                category: bg.category,
                amount: bg.amount,
                ministryId: lookupId(bg.ministryId),
              },
            });
          }
          restoredCounts.budgets = (d.budgets || []).length;

          for (const fr of d.financialRecords || []) {
            const uniqueCode = `TRX-${suffix}-${randomUUID().slice(0, 8).toUpperCase()}`;
            await tx.financialRecord.create({
              data: {
                id: mapId(fr.id)!,
                tenantId: targetTenantId,
                type: fr.type,
                amount: fr.amount,
                currency: fr.currency || 'IDR',
                exchangeRate: fr.exchangeRate ?? 1.0,
                date: toDate(fr.date) || new Date(),
                category: fr.category,
                description: fr.description || '-',
                receiptCode: uniqueCode,
                paymentStatus: fr.paymentStatus || 'COMPLETED',
                paymentMethod: fr.paymentMethod ?? null,
                externalId: null, // Avoid colliding with global Xendit externalId
                proofUrl: fr.proofUrl ?? null,
                memberId: lookupId(fr.memberId),
                projectId: lookupId(fr.projectId),
                pledgeId: lookupId(fr.pledgeId),
                ministryId: lookupId(fr.ministryId),
              },
            });
          }
          restoredCounts.financialRecords = (d.financialRecords || []).length;

          for (const ev of d.events || []) {
            await tx.event.create({
              data: {
                id: mapId(ev.id)!,
                tenantId: targetTenantId,
                title: ev.title,
                description: ev.description ?? null,
                type: ev.type || 'OTHER',
                startDate: toDate(ev.startDate) || new Date(),
                endDate: toDate(ev.endDate) || new Date(),
                location: ev.location ?? null,
                capacity: ev.capacity ?? null,
                isRegistrationOpen: ev.isRegistrationOpen ?? true,
                ministryId: lookupId(ev.ministryId),
              },
            });
          }
          restoredCounts.events = (d.events || []).length;

          for (const reg of d.eventRegistrations || []) {
            const evId = lookupId(reg.eventId);
            if (!evId) continue;
            await tx.eventRegistration.create({
              data: {
                id: mapId(reg.id)!,
                eventId: evId,
                memberId: lookupId(reg.memberId),
                name: reg.name,
                email: reg.email ?? null,
                phone: reg.phone ?? null,
                status: reg.status || 'REGISTERED',
              },
            });
          }

          for (const mm of d.ministryMeetings || []) {
            const minId = lookupId(mm.ministryId);
            if (!minId) continue;
            await tx.ministryMeeting.create({
              data: {
                id: mapId(mm.id)!,
                tenantId: targetTenantId,
                ministryId: minId,
                title: mm.title,
                meetingType: mm.meetingType || 'RAPAT',
                date: toDate(mm.date) || new Date(),
                startTime: mm.startTime ?? null,
                endTime: mm.endTime ?? null,
                location: mm.location ?? null,
                agenda: mm.agenda ?? null,
                minutes: mm.minutes ?? null,
                includeSubUnits: mm.includeSubUnits ?? false,
                facilityId: lookupId(mm.facilityId),
              },
            });
          }
          restoredCounts.ministryMeetings = (d.ministryMeetings || []).length;

          for (const mma of d.ministryMeetingAttendances || []) {
            const mtgId = lookupId(mma.meetingId);
            const memId = lookupId(mma.memberId);
            if (!mtgId || !memId) continue;
            await tx.ministryMeetingAttendance.create({
              data: {
                id: mapId(mma.id)!,
                meetingId: mtgId,
                memberId: memId,
                status: mma.status || 'PRESENT',
                checkInTime: toDate(mma.checkInTime),
                notes: mma.notes ?? null,
              },
            });
          }

          for (const sgm of d.smallGroupMeetings || []) {
            const gId = lookupId(sgm.groupId);
            if (!gId) continue;
            await tx.smallGroupMeeting.create({
              data: {
                id: mapId(sgm.id)!,
                groupId: gId,
                date: toDate(sgm.date) || new Date(),
                title: sgm.title ?? null,
                notes: sgm.notes ?? null,
              },
            });
          }

          for (const sga of d.smallGroupAttendances || []) {
            const mtgId = lookupId(sga.meetingId);
            const memId = lookupId(sga.memberId);
            if (!mtgId || !memId) continue;
            await tx.smallGroupAttendance.create({
              data: {
                id: mapId(sga.id)!,
                meetingId: mtgId,
                memberId: memId,
                status: sga.status || 'PRESENT',
              },
            });
          }

          for (const pv of d.pastoralVisitations || []) {
            const memId = lookupId(pv.memberId);
            if (!memId) continue;
            await tx.pastoralVisitation.create({
              data: {
                id: mapId(pv.id)!,
                tenantId: targetTenantId,
                memberId: memId,
                visitorName: pv.visitorName || 'Tim Pastoral',
                visitDate: toDate(pv.visitDate) || new Date(),
                type: pv.type || 'HOME',
                status: pv.status || 'PLANNED',
                purpose: pv.purpose || '-',
                notes: pv.notes ?? null,
              },
            });
          }

          for (const pr of d.prayerRequests || []) {
            await tx.prayerRequest.create({
              data: {
                id: mapId(pr.id)!,
                tenantId: targetTenantId,
                memberId: lookupId(pr.memberId),
                requesterName: pr.requesterName || 'Jemaat',
                requesterEmail: pr.requesterEmail ?? null,
                requesterPhone: pr.requesterPhone ?? null,
                content: pr.content || '-',
                isAnonymous: pr.isAnonymous ?? false,
                isPrivate: pr.isPrivate ?? false,
                status: pr.status || 'NEW',
              },
            });
          }

          for (const doc of d.documents || []) {
            await tx.document.create({
              data: {
                id: mapId(doc.id)!,
                tenantId: targetTenantId,
                title: doc.title,
                description: doc.description ?? null,
                category: doc.category || 'OTHER',
                tags: doc.tags ?? null,
                speaker: doc.speaker ?? null,
                date: toDate(doc.date),
                fileUrl: doc.fileUrl ?? null,
                fileType: doc.fileType ?? null,
                fileSize: doc.fileSize ?? null,
                fileName: doc.fileName ?? null,
                currentVersion: doc.currentVersion ?? 1,
                isPublic: doc.isPublic ?? false,
                ministryId: lookupId(doc.ministryId),
              },
            });
          }
          restoredCounts.documents = (d.documents || []).length;

          for (const fb of d.facilityBookings || []) {
            const facId = lookupId(fb.facilityId);
            if (!facId) continue;
            await tx.facilityBooking.create({
              data: {
                id: mapId(fb.id)!,
                tenantId: targetTenantId,
                facilityId: facId,
                requestedBy: fb.requestedBy || 'Admin',
                purpose: fb.purpose || '-',
                description: fb.description ?? null,
                startTime: toDate(fb.startTime) || new Date(),
                endTime: toDate(fb.endTime) || new Date(),
                status: fb.status || 'APPROVED',
                approvedBy: fb.approvedBy ?? null,
                notes: fb.notes ?? null,
              },
            });
          }

          // Document Versions
          for (const dv of d.documentVersions || []) {
            const docId = lookupId(dv.documentId);
            if (!docId) continue;
            await tx.documentVersion.create({
              data: {
                id: mapId(dv.id)!,
                documentId: docId,
                version: dv.version ?? 1,
                fileUrl: dv.fileUrl,
                fileType: dv.fileType ?? null,
                fileSize: dv.fileSize ?? null,
                fileName: dv.fileName ?? null,
                uploadedBy: dv.uploadedBy ?? null,
                notes: dv.notes ?? null,
              },
            });
          }

          // Attendance Records
          for (const att of d.attendanceRecords || []) {
            await tx.attendanceRecord.create({
              data: {
                id: mapId(att.id)!,
                tenantId: targetTenantId,
                memberId: lookupId(att.memberId),
                guestName: att.guestName ?? null,
                guestPhone: att.guestPhone ?? null,
                worshipServiceId: lookupId(att.worshipServiceId),
                eventId: lookupId(att.eventId),
                date: toDate(att.date) || new Date(),
                checkInTime: toDate(att.checkInTime) || new Date(),
                method: att.method || 'MANUAL',
              },
            });
          }
          restoredCounts.attendanceRecords = (d.attendanceRecords || []).length;

          // Service Rosters & Positions
          for (const sr of d.serviceRosters || []) {
            const minId = lookupId(sr.ministryId);
            if (!minId) continue;
            await tx.serviceRoster.create({
              data: {
                id: mapId(sr.id)!,
                ministryId: minId,
                worshipServiceId: lookupId(sr.worshipServiceId),
                eventId: lookupId(sr.eventId),
                date: toDate(sr.date) || new Date(),
                startTime: sr.startTime ?? null,
                endTime: sr.endTime ?? null,
              },
            });
          }
          restoredCounts.serviceRosters = (d.serviceRosters || []).length;

          for (const sp of d.servicePositions || []) {
            const rosterId = lookupId(sp.rosterId);
            if (!rosterId) continue;
            await tx.servicePosition.create({
              data: {
                id: mapId(sp.id)!,
                rosterId,
                role: sp.role,
                memberId: lookupId(sp.memberId),
                notes: sp.notes ?? null,
              },
            });
          }

          // Volunteer Recruitments & Applications
          for (const vr of d.volunteerRecruitments || []) {
            const minId = lookupId(vr.ministryId);
            if (!minId) continue;
            await tx.volunteerRecruitment.create({
              data: {
                id: mapId(vr.id)!,
                ministryId: minId,
                title: vr.title,
                description: vr.description || '-',
                requirements: vr.requirements ?? null,
                status: vr.status || 'OPEN',
              },
            });
          }
          for (const va of d.volunteerApplications || []) {
            const recId = lookupId(va.recruitmentId);
            const memId = lookupId(va.memberId);
            if (!recId || !memId) continue;
            await tx.volunteerApplication.create({
              data: {
                id: mapId(va.id)!,
                recruitmentId: recId,
                memberId: memId,
                status: va.status || 'PENDING',
                notes: va.notes ?? null,
              },
            });
          }

          // Counseling & Crisis Records
          for (const cr of d.counselingRecords || []) {
            const memId = lookupId(cr.memberId);
            if (!memId) continue;
            await tx.counselingRecord.create({
              data: {
                id: mapId(cr.id)!,
                tenantId: targetTenantId,
                memberId: memId,
                counselorId: null,
                counselorName: cr.counselorName || 'Konselor',
                counselingDate: toDate(cr.counselingDate) || new Date(),
                title: cr.title,
                issueDescription: cr.issueDescription || '-',
                actionPlan: cr.actionPlan ?? null,
                notes: cr.notes || '-',
                isPrivate: cr.isPrivate ?? true,
              },
            });
          }

          for (const crisis of d.crisisRecords || []) {
            const memId = lookupId(crisis.memberId);
            if (!memId) continue;
            await tx.crisisRecord.create({
              data: {
                id: mapId(crisis.id)!,
                tenantId: targetTenantId,
                memberId: memId,
                crisisType: crisis.crisisType || 'OTHER',
                severity: crisis.severity || 'MEDIUM',
                description: crisis.description || '-',
                status: crisis.status || 'OPEN',
                assignedToId: null,
                notes: crisis.notes ?? null,
              },
            });
          }

          // Certificates & Sacrament Requests
          for (const cert of d.certificates || []) {
            await tx.certificate.create({
              data: {
                id: mapId(cert.id)!,
                tenantId: targetTenantId,
                memberId: lookupId(cert.memberId),
                type: cert.type || 'OTHER',
                certificateNumber: cert.certificateNumber,
                recipientName: cert.recipientName,
                recipientAddress: cert.recipientAddress ?? null,
                issuedDate: toDate(cert.issuedDate) || new Date(),
                issuedBy: cert.issuedBy || 'Gembala Sidang',
                location: cert.location ?? null,
                templateId: lookupId(cert.templateId),
                fileUrl: cert.fileUrl ?? null,
                notes: cert.notes ?? null,
              },
            });
          }
          restoredCounts.certificates = (d.certificates || []).length;

          for (const sr of d.sacramentRequests || []) {
            const memId = lookupId(sr.memberId);
            if (!memId) continue;
            await tx.sacramentRequest.create({
              data: {
                id: mapId(sr.id)!,
                tenantId: targetTenantId,
                memberId: memId,
                type: sr.type || 'OTHER',
                status: sr.status || 'PENDING',
                pastorName: sr.pastorName ?? null,
                date: toDate(sr.date),
                location: sr.location ?? null,
                requirements: sr.requirements ?? undefined,
                notes: sr.notes ?? null,
                certificateId: lookupId(sr.certificateId),
              },
            });
          }

          // Facility Maintenance, Utility, & Equipment Logs
          for (const ms of d.maintenanceSchedules || []) {
            await tx.maintenanceSchedule.create({
              data: {
                id: mapId(ms.id)!,
                tenantId: targetTenantId,
                title: ms.title,
                description: ms.description ?? null,
                type: ms.type || 'GENERAL',
                frequency: ms.frequency || 'ONE_TIME',
                status: ms.status || 'PENDING',
                facilityId: lookupId(ms.facilityId),
                equipmentId: lookupId(ms.equipmentId),
                scheduledDate: toDate(ms.scheduledDate) || new Date(),
                completedDate: toDate(ms.completedDate),
                assignedTo: ms.assignedTo ?? null,
                cost: ms.cost ?? null,
                notes: ms.notes ?? null,
              },
            });
          }

          for (const ur of d.utilityRecords || []) {
            await tx.utilityRecord.create({
              data: {
                id: mapId(ur.id)!,
                tenantId: targetTenantId,
                type: ur.type,
                month: ur.month,
                year: ur.year,
                amount: ur.amount,
                usage: ur.usage ?? null,
                unit: ur.unit ?? null,
                vendor: ur.vendor ?? null,
                invoiceNumber: ur.invoiceNumber ?? null,
                isPaid: ur.isPaid ?? false,
                notes: ur.notes ?? null,
              },
            });
          }

          for (const el of d.equipmentLogs || []) {
            const eqId = lookupId(el.equipmentId);
            if (!eqId) continue;
            await tx.equipmentLog.create({
              data: {
                id: mapId(el.id)!,
                equipmentId: eqId,
                action: el.action,
                performedBy: el.performedBy || 'Admin',
                notes: el.notes ?? null,
                date: toDate(el.date) || new Date(),
              },
            });
          }

          // Communication & Digital Content
          for (const ann of d.announcements || []) {
            await tx.announcement.create({
              data: {
                id: mapId(ann.id)!,
                tenantId: targetTenantId,
                title: ann.title,
                content: ann.content || '-',
                audience: ann.audience || 'ALL',
                publishDate: toDate(ann.publishDate) || new Date(),
                authorId: null,
              },
            });
          }

          for (const nl of d.newsletters || []) {
            await tx.newsletter.create({
              data: {
                id: mapId(nl.id)!,
                tenantId: targetTenantId,
                title: nl.title,
                content: nl.content ?? null,
                coverUrl: nl.coverUrl ?? null,
                pdfUrl: nl.pdfUrl ?? null,
                publishDate: toDate(nl.publishDate) || new Date(),
                isActive: nl.isActive ?? true,
              },
            });
          }

          for (const bl of d.bulletins || []) {
            await tx.bulletin.create({
              data: {
                id: mapId(bl.id)!,
                tenantId: targetTenantId,
                title: bl.title,
                date: toDate(bl.date) || new Date(),
                content: bl.content ?? null,
                pdfUrl: bl.pdfUrl ?? null,
                isPublished: bl.isPublished ?? true,
              },
            });
          }

          for (const sm of d.sermons || []) {
            await tx.sermon.create({
              data: {
                id: mapId(sm.id)!,
                tenantId: targetTenantId,
                title: sm.title,
                preacher: sm.preacher ?? null,
                date: toDate(sm.date) || new Date(),
                videoUrl: sm.videoUrl ?? null,
                audioUrl: sm.audioUrl ?? null,
                description: sm.description ?? null,
                isPublished: sm.isPublished ?? true,
              },
            });
          }

          for (const dd of d.dailyDevotions || []) {
            await tx.dailyDevotion.create({
              data: {
                id: mapId(dd.id)!,
                tenantId: targetTenantId,
                title: dd.title,
                scriptureReference: dd.scriptureReference,
                passageText: dd.passageText ?? null,
                content: dd.content,
                author: dd.author || 'Tim Pastoral',
                publishDate: toDate(dd.publishDate) || new Date(),
              },
            });
          }

          for (const bp of d.bibleReadingPlans || []) {
            await tx.bibleReadingPlan.create({
              data: {
                id: mapId(bp.id)!,
                tenantId: targetTenantId,
                title: bp.title,
                description: bp.description ?? null,
                durationDays: bp.durationDays ?? 7,
              },
            });
          }
          for (const bpd of d.bibleReadingPlanDays || []) {
            const planId = lookupId(bpd.planId);
            if (!planId) continue;
            await tx.bibleReadingPlanDay.create({
              data: {
                id: mapId(bpd.id)!,
                planId,
                dayNumber: bpd.dayNumber,
                scripturePassage: bpd.scripturePassage,
              },
            });
          }
        }

        // ── STEP 5: OPTIONAL NON-SUPERADMIN USERS ──
        if (includeUsers) {
          for (const role of d.roles || []) {
            const newRoleId = mapId(role.id)!;
            await tx.role.create({
              data: {
                id: newRoleId,
                tenantId: targetTenantId,
                name: role.name,
              },
            });
            for (const rp of role.permissions || []) {
              const permName = rp.permission?.name;
              if (!permName) continue;
              const perm = await tx.permission.findUnique({ where: { name: permName } });
              if (perm) {
                await tx.rolePermission.create({
                  data: { roleId: newRoleId, permissionId: perm.id },
                });
              }
            }
          }

          let userCount = 0;
          for (const u of d.users || []) {
            if (u.isSuperAdmin) continue;
            await tx.user.create({
              data: {
                id: mapId(u.id)!,
                tenantId: targetTenantId,
                email: u.email,
                name: u.name,
                password: u.password,
                roleId: lookupId(u.roleId),
                scopedMinistryId: lookupId(u.scopedMinistryId),
                memberId: lookupId(u.memberId),
                isSuperAdmin: false,
              },
            });
            userCount += 1;
          }
          restoredCounts.users = userCount;
        }
      },
      { timeout: 60_000 }
    );

    return {
      success: true,
      targetTenantId: targetTenant.id,
      targetTenantName: targetTenant.name,
      restoredCounts,
    };
  }

  /**
   * 3. Copy data from sourceTenantId (A) to targetTenantId (B) in Replace mode.
   */
  async copyTenantData(
    sourceTenantId: string,
    targetTenantId: string,
    scopes: TenantDataScopes = {}
  ) {
    if (!sourceTenantId || !targetTenantId) {
      throw new Error('Tenant sumber dan tenant tujuan wajib dipilih.');
    }
    if (sourceTenantId === targetTenantId) {
      throw new Error('Tenant sumber dan tenant tujuan tidak boleh sama.');
    }

    const snapshot = await this.exportTenantBackup(sourceTenantId);
    const result = await this.restoreTenantBackup(targetTenantId, snapshot, scopes);

    return {
      ...result,
      sourceTenantId: snapshot.meta.sourceTenantId,
      sourceTenantName: snapshot.meta.sourceTenantName,
    };
  }
}

export const tenantDataUtilityService = new TenantDataUtilityService();
