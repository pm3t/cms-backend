import { prisma } from '../../prisma';
import { TransactionType } from '@prisma/client';
import { z } from 'zod';

export const financeCategorySchema = z.object({
    name: z.string().min(2, 'Nama kategori minimal 2 karakter').max(100),
    code: z.string().max(20).optional().nullable(),
    type: z.enum(['OFFERING', 'EXPENSE']).default('OFFERING'),
    description: z.string().max(300).optional().nullable(),
    isPublic: z.boolean().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
});

const DEFAULT_FINANCE_CATEGORIES: Array<{
    name: string;
    code: string;
    type: TransactionType;
    description: string;
    isPublic: boolean;
    sortOrder: number;
}> = [
    // Offering / Pemasukan defaults
    { name: 'Persepuluhan', code: '401', type: 'OFFERING', description: 'Persembahan persepuluhan jemaat', isPublic: true, sortOrder: 1 },
    { name: 'Persembahan Umum', code: '402', type: 'OFFERING', description: 'Persembahan ibadah raya & umum', isPublic: true, sortOrder: 2 },
    { name: 'Ucapan Syukur', code: '403', type: 'OFFERING', description: 'Persembahan ucapan syukur khusus', isPublic: true, sortOrder: 3 },
    { name: 'Persembahan Misi', code: '404', type: 'OFFERING', description: 'Dukungan pelayanan misi & penginjilan', isPublic: true, sortOrder: 4 },
    { name: 'Diakonia / Sosial', code: '405', type: 'OFFERING', description: 'Dana bantuan sosial & diakonia', isPublic: true, sortOrder: 5 },
    { name: 'Pembangunan', code: '406', type: 'OFFERING', description: 'Dana pembangunan & renovasi gedung gereja', isPublic: true, sortOrder: 6 },

    // Expense / Pengeluaran defaults
    { name: 'Operasional Gereja', code: '501', type: 'EXPENSE', description: 'Listrik, air, internet, dan keperluan kantor', isPublic: false, sortOrder: 1 },
    { name: 'Pelayanan & Ibadah', code: '502', type: 'EXPENSE', description: 'Keperluan ibadah, pembicara, dan komisi', isPublic: false, sortOrder: 2 },
    { name: 'Diakonia & Sosial', code: '503', type: 'EXPENSE', description: 'Penyaluran bantuan sosial & kunjungan', isPublic: false, sortOrder: 3 },
    { name: 'Pemeliharaan Fasilitas', code: '504', type: 'EXPENSE', description: 'Perawatan gedung, audio, dan inventaris', isPublic: false, sortOrder: 4 },
    { name: 'Misi & Penginjilan', code: '505', type: 'EXPENSE', description: 'Penyaluran dana misi & cabang', isPublic: false, sortOrder: 5 },
];

export class FinanceCategoryService {
    async ensureDefaultCategories(tenantId: string) {
        const count = await prisma.financeCategory.count({ where: { tenantId } });
        if (count === 0) {
            await prisma.financeCategory.createMany({
                data: DEFAULT_FINANCE_CATEGORIES.map((c) => ({
                    ...c,
                    tenantId,
                })),
                skipDuplicates: true,
            });
        }
    }

    async listCategories(
        tenantId: string,
        options?: { type?: TransactionType; activeOnly?: boolean; publicOnly?: boolean }
    ) {
        await this.ensureDefaultCategories(tenantId);

        const where: any = { tenantId };
        if (options?.type) where.type = options.type;
        if (options?.activeOnly) where.isActive = true;
        if (options?.publicOnly) where.isPublic = true;

        return prisma.financeCategory.findMany({
            where,
            orderBy: [
                { type: 'asc' },
                { sortOrder: 'asc' },
                { name: 'asc' },
            ],
        });
    }

    async createCategory(tenantId: string, data: any) {
        const parsed = financeCategorySchema.parse(data);
        const cleanName = parsed.name.trim();

        const existing = await prisma.financeCategory.findFirst({
            where: {
                tenantId,
                type: parsed.type as TransactionType,
                name: { equals: cleanName, mode: 'insensitive' },
            },
        });
        if (existing) {
            throw new Error(`Kategori "${cleanName}" sudah ada untuk tipe ini.`);
        }

        const maxSort = await prisma.financeCategory.aggregate({
            where: { tenantId, type: parsed.type as TransactionType },
            _max: { sortOrder: true },
        });

        return prisma.financeCategory.create({
            data: {
                tenantId,
                name: cleanName,
                code: parsed.code?.trim() || null,
                type: parsed.type as TransactionType,
                description: parsed.description?.trim() || null,
                isPublic: parsed.type === 'EXPENSE' ? false : (parsed.isPublic ?? true),
                isActive: parsed.isActive ?? true,
                sortOrder: parsed.sortOrder ?? ((maxSort._max.sortOrder || 0) + 1),
            },
        });
    }

    async updateCategory(tenantId: string, id: string, data: any) {
        const current = await prisma.financeCategory.findFirst({
            where: { id, tenantId },
        });
        if (!current) throw new Error('Kategori tidak ditemukan');

        const parsed = financeCategorySchema.partial().parse(data);
        const nextType = (parsed.type as TransactionType) || current.type;
        const nextName = parsed.name ? parsed.name.trim() : current.name;

        if (nextName.toLowerCase() !== current.name.toLowerCase() || nextType !== current.type) {
            const duplicate = await prisma.financeCategory.findFirst({
                where: {
                    tenantId,
                    type: nextType,
                    name: { equals: nextName, mode: 'insensitive' },
                    id: { not: id },
                },
            });
            if (duplicate) {
                throw new Error(`Kategori "${nextName}" sudah ada.`);
            }
        }

        return prisma.financeCategory.update({
            where: { id },
            data: {
                name: nextName,
                code: parsed.code !== undefined ? (parsed.code?.trim() || null) : current.code,
                type: nextType,
                description: parsed.description !== undefined ? (parsed.description?.trim() || null) : current.description,
                isPublic: nextType === 'EXPENSE' ? false : (parsed.isPublic ?? current.isPublic),
                isActive: parsed.isActive ?? current.isActive,
                sortOrder: parsed.sortOrder ?? current.sortOrder,
            },
        });
    }

    async deleteCategory(tenantId: string, id: string) {
        const current = await prisma.financeCategory.findFirst({
            where: { id, tenantId },
        });
        if (!current) throw new Error('Kategori tidak ditemukan');

        return prisma.financeCategory.delete({
            where: { id },
        });
    }
}
