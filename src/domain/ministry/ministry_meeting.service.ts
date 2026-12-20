import { prisma } from '../../prisma';

export class MinistryMeetingService {
    /**
     * Collects rootId + all descendant ministry IDs within the tenant.
     */
    static async getSubtreeIds(tenantId: string, rootId: string): Promise<string[]> {
        const units = await prisma.ministry.findMany({
            where: { tenantId },
            select: { id: true, parentId: true },
        });

        const childrenMap = new Map<string, string[]>();
        units.forEach((u) => {
            if (u.parentId) {
                const list = childrenMap.get(u.parentId) || [];
                list.push(u.id);
                childrenMap.set(u.parentId, list);
            }
        });

        const result: string[] = [];
        const queue = [rootId];
        const visited = new Set<string>();

        while (queue.length > 0) {
            const current = queue.shift()!;
            if (visited.has(current)) continue;
            visited.add(current);
            result.push(current);
            const kids = childrenMap.get(current) || [];
            kids.forEach((k) => queue.push(k));
        }

        return result;
    }

    static async listMeetings(
        tenantId: string,
        filters?: {
            ministryId?: string;
            includeSubUnits?: boolean;
            from?: string;
            to?: string;
        }
    ) {
        const where: any = { tenantId };

        if (filters?.ministryId) {
            if (filters.includeSubUnits) {
                const ids = await this.getSubtreeIds(tenantId, filters.ministryId);
                where.ministryId = { in: ids };
            } else {
                where.ministryId = filters.ministryId;
            }
        }

        if (filters?.from || filters?.to) {
            where.date = {};
            if (filters.from) where.date.gte = new Date(filters.from);
            if (filters.to) where.date.lte = new Date(filters.to);
        }

        const meetings = await prisma.ministryMeeting.findMany({
            where,
            include: {
                ministry: {
                    select: { id: true, name: true, unitType: true },
                },
                attendances: {
                    select: { status: true },
                },
            },
            orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        });

        return meetings.map((m) => {
            const present = m.attendances.filter((a) => a.status === 'PRESENT').length;
            const late = m.attendances.filter((a) => a.status === 'LATE').length;
            const excused = m.attendances.filter((a) => a.status === 'EXCUSED').length;
            const absent = m.attendances.filter((a) => a.status === 'ABSENT').length;
            const totalRecorded = m.attendances.length;
            const attendanceRate =
                totalRecorded > 0 ? Math.round(((present + late) / totalRecorded) * 100) : 0;

            return {
                id: m.id,
                ministryId: m.ministryId,
                ministry: m.ministry,
                title: m.title,
                meetingType: m.meetingType,
                date: m.date,
                startTime: m.startTime,
                endTime: m.endTime,
                location: m.location,
                agenda: m.agenda,
                minutes: m.minutes,
                includeSubUnits: m.includeSubUnits,
                summary: {
                    present,
                    late,
                    excused,
                    absent,
                    totalRecorded,
                    attendanceRate,
                },
            };
        });
    }

    static async getMeetingDetail(tenantId: string, meetingId: string) {
        const meeting = await prisma.ministryMeeting.findFirst({
            where: { id: meetingId, tenantId },
            include: {
                ministry: {
                    select: { id: true, name: true, unitType: true },
                },
                attendances: {
                    include: {
                        member: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                photoUrl: true,
                                phone: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        if (!meeting) throw new Error('Pertemuan tidak ditemukan.');

        // Collect eligible workers from this unit (and sub-units if includeSubUnits is enabled)
        const targetMinistryIds = meeting.includeSubUnits
            ? await this.getSubtreeIds(tenantId, meeting.ministryId)
            : [meeting.ministryId];

        const memberships = await prisma.ministryMember.findMany({
            where: {
                ministryId: { in: targetMinistryIds },
                ministry: { tenantId },
            },
            include: {
                ministry: { select: { id: true, name: true, unitType: true } },
                member: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        photoUrl: true,
                        phone: true,
                        email: true,
                    },
                },
            },
            orderBy: [{ ministry: { sortOrder: 'asc' } }, { member: { firstName: 'asc' } }],
        });

        // Deduplicate members who belong to multiple units in the subtree
        const eligibleMap = new Map<
            string,
            {
                memberId: string;
                member: any;
                units: Array<{ ministryId: string; ministryName: string; role: string }>;
            }
        >();

        memberships.forEach((ms) => {
            const existing = eligibleMap.get(ms.memberId);
            const unitInfo = {
                ministryId: ms.ministry.id,
                ministryName: ms.ministry.name,
                role: ms.role,
            };
            if (existing) {
                existing.units.push(unitInfo);
            } else {
                eligibleMap.set(ms.memberId, {
                    memberId: ms.memberId,
                    member: ms.member,
                    units: [unitInfo],
                });
            }
        });

        return {
            ...meeting,
            eligibleMembers: Array.from(eligibleMap.values()),
        };
    }

    static async createMeeting(
        tenantId: string,
        data: {
            ministryId: string;
            title: string;
            meetingType?: string;
            date: string;
            startTime?: string;
            endTime?: string;
            location?: string;
            agenda?: string;
            minutes?: string;
            includeSubUnits?: boolean;
            facilityId?: string | null;
            requestedBy?: string;
        }
    ) {
        const ministry = await prisma.ministry.findFirst({
            where: { id: data.ministryId, tenantId },
        });
        if (!ministry) throw new Error('Unit pelayanan tidak ditemukan.');
        if (!data.title?.trim()) throw new Error('Judul pertemuan wajib diisi.');
        if (!data.date) throw new Error('Tanggal pertemuan wajib diisi.');

        let facilityId: string | null = data.facilityId?.trim() || null;
        let facilityBookingId: string | null = null;
        let locationText = data.location?.trim() || null;

        // Auto-book Facility room if selected
        if (facilityId) {
            const facility = await prisma.facility.findFirst({
                where: { id: facilityId, tenantId },
            });
            if (!facility) throw new Error('Ruangan/fasilitas tidak ditemukan.');

            const dateOnly = data.date.slice(0, 10);
            const startDT = new Date(`${dateOnly}T${data.startTime?.trim() || '09:00'}:00`);
            const endDT = new Date(`${dateOnly}T${data.endTime?.trim() || '11:00'}:00`);
            if (endDT <= startDT) {
                endDT.setTime(startDT.getTime() + 2 * 60 * 60 * 1000);
            }

            // Conflict check against APPROVED/PENDING bookings
            const conflict = await prisma.facilityBooking.findFirst({
                where: {
                    tenantId,
                    facilityId,
                    status: { in: ['APPROVED', 'PENDING'] },
                    startTime: { lt: endDT },
                    endTime: { gt: startDT },
                },
            });
            if (conflict) {
                throw new Error(
                    `Ruangan "${facility.name}" sudah dibooking pada jam tersebut (${conflict.purpose}).`
                );
            }

            const booking = await prisma.facilityBooking.create({
                data: {
                    tenantId,
                    facilityId,
                    requestedBy: data.requestedBy || ministry.name,
                    purpose: `[${ministry.name}] ${data.title.trim()}`,
                    description: data.agenda?.trim() || null,
                    startTime: startDT,
                    endTime: endDT,
                    status: 'APPROVED',
                    notes: 'Otomatis dibooking dari jadwal Pertemuan Unit Pelayanan',
                },
            });
            facilityBookingId = booking.id;
            if (!locationText) locationText = facility.name;
        }

        return prisma.ministryMeeting.create({
            data: {
                tenantId,
                ministryId: data.ministryId,
                title: data.title.trim(),
                meetingType: data.meetingType || 'RAPAT',
                date: new Date(data.date),
                startTime: data.startTime?.trim() || null,
                endTime: data.endTime?.trim() || null,
                location: locationText,
                agenda: data.agenda?.trim() || null,
                minutes: data.minutes?.trim() || null,
                includeSubUnits: Boolean(data.includeSubUnits),
                facilityId,
                facilityBookingId,
            },
            include: {
                ministry: { select: { id: true, name: true, unitType: true } },
                facility: { select: { id: true, name: true, location: true } },
            },
        });
    }

    /**
     * Returns deduplicated contacts (members with phone/email) for a ministry unit
     * (+ optional subtree & leaders-only filter) for targeted Broadcast/Communication.
     */
    static async getUnitContacts(
        tenantId: string,
        ministryId: string,
        options?: { includeSubUnits?: boolean; leadersOnly?: boolean }
    ) {
        const targetIds = options?.includeSubUnits
            ? await this.getSubtreeIds(tenantId, ministryId)
            : [ministryId];

        const memberships = await prisma.ministryMember.findMany({
            where: {
                ministryId: { in: targetIds },
                ministry: { tenantId },
                ...(options?.leadersOnly ? { role: { in: ['KETUA', 'WAKIL', 'LEADER'] } } : {}),
            },
            include: {
                ministry: { select: { id: true, name: true } },
                member: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        email: true,
                    },
                },
            },
        });

        const contactMap = new Map<string, any>();
        memberships.forEach((ms) => {
            if (!contactMap.has(ms.memberId)) {
                contactMap.set(ms.memberId, {
                    memberId: ms.memberId,
                    name: `${ms.member.firstName} ${ms.member.lastName || ''}`.trim(),
                    phone: ms.member.phone,
                    email: ms.member.email,
                    unitName: ms.ministry.name,
                    role: ms.role,
                });
            }
        });

        return Array.from(contactMap.values());
    }

    static async updateMeeting(
        tenantId: string,
        id: string,
        data: {
            title?: string;
            meetingType?: string;
            date?: string;
            startTime?: string | null;
            endTime?: string | null;
            location?: string | null;
            agenda?: string | null;
            minutes?: string | null;
            includeSubUnits?: boolean;
        }
    ) {
        const existing = await prisma.ministryMeeting.findFirst({
            where: { id, tenantId },
        });
        if (!existing) throw new Error('Pertemuan tidak ditemukan.');

        return prisma.ministryMeeting.update({
            where: { id },
            data: {
                title: data.title !== undefined ? data.title.trim() : existing.title,
                meetingType: data.meetingType !== undefined ? data.meetingType : existing.meetingType,
                date: data.date !== undefined ? new Date(data.date) : existing.date,
                startTime: data.startTime !== undefined ? (data.startTime?.trim() || null) : existing.startTime,
                endTime: data.endTime !== undefined ? (data.endTime?.trim() || null) : existing.endTime,
                location: data.location !== undefined ? (data.location?.trim() || null) : existing.location,
                agenda: data.agenda !== undefined ? (data.agenda?.trim() || null) : existing.agenda,
                minutes: data.minutes !== undefined ? (data.minutes?.trim() || null) : existing.minutes,
                includeSubUnits:
                    data.includeSubUnits !== undefined
                        ? Boolean(data.includeSubUnits)
                        : existing.includeSubUnits,
            },
        });
    }

    static async deleteMeeting(tenantId: string, id: string) {
        const existing = await prisma.ministryMeeting.findFirst({
            where: { id, tenantId },
        });
        if (!existing) throw new Error('Pertemuan tidak ditemukan.');

        await prisma.ministryMeeting.delete({ where: { id } });
        return { deleted: true, id };
    }

    static async saveAttendances(
        tenantId: string,
        meetingId: string,
        records: Array<{ memberId: string; status: string; notes?: string | null }>
    ) {
        const meeting = await prisma.ministryMeeting.findFirst({
            where: { id: meetingId, tenantId },
        });
        if (!meeting) throw new Error('Pertemuan tidak ditemukan.');

        const validStatuses = new Set(['PRESENT', 'LATE', 'EXCUSED', 'ABSENT']);

        await prisma.$transaction(
            records.map((rec) => {
                const status = validStatuses.has(rec.status) ? rec.status : 'PRESENT';
                return prisma.ministryMeetingAttendance.upsert({
                    where: {
                        meetingId_memberId: {
                            meetingId,
                            memberId: rec.memberId,
                        },
                    },
                    create: {
                        meetingId,
                        memberId: rec.memberId,
                        status,
                        checkInTime: status === 'PRESENT' || status === 'LATE' ? new Date() : null,
                        notes: rec.notes?.trim() || null,
                    },
                    update: {
                        status,
                        checkInTime: status === 'PRESENT' || status === 'LATE' ? new Date() : null,
                        notes: rec.notes?.trim() || null,
                    },
                });
            })
        );

        return this.getMeetingDetail(tenantId, meetingId);
    }

    /**
     * Roll-up attendance monitoring per unit (with subtree aggregation) & per worker.
     */
    static async getAttendanceAnalytics(
        tenantId: string,
        options?: { ministryId?: string; days?: number }
    ) {
        const days = options?.days && options.days > 0 ? options.days : 90;
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - days);

        let targetMinistryIds: string[] | undefined;
        if (options?.ministryId) {
            targetMinistryIds = await this.getSubtreeIds(tenantId, options.ministryId);
        }

        const [ministries, meetings] = await Promise.all([
            prisma.ministry.findMany({
                where: {
                    tenantId,
                    ...(targetMinistryIds ? { id: { in: targetMinistryIds } } : {}),
                },
                include: {
                    _count: { select: { members: true } },
                },
                orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            }),
            prisma.ministryMeeting.findMany({
                where: {
                    tenantId,
                    date: { gte: sinceDate },
                    ...(targetMinistryIds ? { ministryId: { in: targetMinistryIds } } : {}),
                },
                include: {
                    ministry: { select: { id: true, name: true, unitType: true } },
                    attendances: {
                        include: {
                            member: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    photoUrl: true,
                                    phone: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { date: 'desc' },
            }),
        ]);

        let totalPresent = 0;
        let totalLate = 0;
        let totalExcused = 0;
        let totalAbsent = 0;

        // Per-unit stats
        const unitStatsMap = new Map<
            string,
            {
                ministryId: string;
                name: string;
                unitType: string;
                memberCount: number;
                meetingsCount: number;
                present: number;
                late: number;
                excused: number;
                absent: number;
            }
        >();

        ministries.forEach((u) => {
            unitStatsMap.set(u.id, {
                ministryId: u.id,
                name: u.name,
                unitType: u.unitType,
                memberCount: u._count.members,
                meetingsCount: 0,
                present: 0,
                late: 0,
                excused: 0,
                absent: 0,
            });
        });

        // Per-worker stats (meetings are ordered desc by date, so statuses array is newest-first)
        const workerMap = new Map<
            string,
            {
                memberId: string;
                name: string;
                photoUrl: string | null;
                phone: string | null;
                present: number;
                late: number;
                excused: number;
                absent: number;
                recentStatuses: string[];
            }
        >();

        meetings.forEach((meeting) => {
            const uStat = unitStatsMap.get(meeting.ministryId);
            if (uStat) uStat.meetingsCount += 1;

            meeting.attendances.forEach((att) => {
                if (att.status === 'PRESENT') {
                    totalPresent += 1;
                    if (uStat) uStat.present += 1;
                } else if (att.status === 'LATE') {
                    totalLate += 1;
                    if (uStat) uStat.late += 1;
                } else if (att.status === 'EXCUSED') {
                    totalExcused += 1;
                    if (uStat) uStat.excused += 1;
                } else if (att.status === 'ABSENT') {
                    totalAbsent += 1;
                    if (uStat) uStat.absent += 1;
                }

                let w = workerMap.get(att.memberId);
                if (!w) {
                    w = {
                        memberId: att.memberId,
                        name: `${att.member.firstName} ${att.member.lastName || ''}`.trim(),
                        photoUrl: att.member.photoUrl,
                        phone: att.member.phone,
                        present: 0,
                        late: 0,
                        excused: 0,
                        absent: 0,
                        recentStatuses: [],
                    };
                    workerMap.set(att.memberId, w);
                }

                if (att.status === 'PRESENT') w.present += 1;
                else if (att.status === 'LATE') w.late += 1;
                else if (att.status === 'EXCUSED') w.excused += 1;
                else if (att.status === 'ABSENT') w.absent += 1;
                w.recentStatuses.push(att.status);
            });
        });

        const totalRecords = totalPresent + totalLate + totalExcused + totalAbsent;
        const overallAttendanceRate =
            totalRecords > 0 ? Math.round(((totalPresent + totalLate) / totalRecords) * 100) : 0;

        const byUnit = Array.from(unitStatsMap.values()).map((u) => {
            const total = u.present + u.late + u.excused + u.absent;
            return {
                ...u,
                attendanceRate: total > 0 ? Math.round(((u.present + u.late) / total) * 100) : 0,
            };
        });

        const byWorker = Array.from(workerMap.values())
            .map((w) => {
                const total = w.present + w.late + w.excused + w.absent;
                let consecutiveAbsences = 0;
                for (const st of w.recentStatuses) {
                    if (st === 'ABSENT') consecutiveAbsences += 1;
                    else break;
                }
                return {
                    memberId: w.memberId,
                    name: w.name,
                    photoUrl: w.photoUrl,
                    phone: w.phone,
                    totalMeetings: total,
                    present: w.present,
                    late: w.late,
                    excused: w.excused,
                    absent: w.absent,
                    attendanceRate: total > 0 ? Math.round(((w.present + w.late) / total) * 100) : 0,
                    consecutiveAbsences,
                    needsPastoralCare: consecutiveAbsences >= 3,
                };
            })
            .sort((a, b) => {
                if (a.needsPastoralCare !== b.needsPastoralCare) {
                    return a.needsPastoralCare ? -1 : 1;
                }
                return a.attendanceRate - b.attendanceRate;
            });

        return {
            days,
            overview: {
                totalMeetings: meetings.length,
                totalRecords,
                present: totalPresent,
                late: totalLate,
                excused: totalExcused,
                absent: totalAbsent,
                overallAttendanceRate,
                pastoralAlertCount: byWorker.filter((w) => w.needsPastoralCare).length,
            },
            byUnit,
            byWorker,
        };
    }
}
