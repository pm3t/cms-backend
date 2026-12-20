import { Response } from 'express';
import { FinanceService } from '../../domain/finance/finance.service';
import { FinanceCategoryService } from '../../domain/finance/finance_category.service';
import { TransactionType } from '@prisma/client';

const financeService = new FinanceService();
const financeCategoryService = new FinanceCategoryService();

export const financeController = {
    async list(req: any, res: Response) {
        try {
            const filters = {
                type: req.query.type as TransactionType,
                month: req.query.month as string,
                startDate: req.query.startDate as string,
                endDate: req.query.endDate as string,
                ministryId: req.query.ministryId as string | undefined
            };
            const result = await financeService.listTransactions(req.user.tenantId, filters);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async get(req: any, res: Response) {
        try {
            const result = await financeService.getTransaction(req.user.tenantId, req.params.id);
            res.json(result);
        } catch (error: any) {
            res.status(404).json({ error: error.message });
        }
    },

    async create(req: any, res: Response) {
        try {
            console.log('[FinanceController] Creating transaction:', JSON.stringify(req.body, null, 2));
            const result = await financeService.recordTransaction(req.user.tenantId, req.body);
            res.status(201).json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async delete(req: any, res: Response) {
        try {
            await financeService.deleteTransaction(req.user.tenantId, req.params.id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async summary(req: any, res: Response) {
        try {
            const filters = {
                startDate: req.query.startDate as string,
                endDate: req.query.endDate as string
            };
            const result = await financeService.getSummary(req.user.tenantId, filters);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async reportByMinistry(req: any, res: Response) {
        try {
            const year = req.query.year ? Number(req.query.year) : new Date().getFullYear();
            const result = await financeService.getReportByMinistry(req.user.tenantId, year);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async getDonorStatement(req: any, res: Response) {
        try {
            const { memberId } = req.params;
            const year = parseInt(req.query.year as string) || new Date().getFullYear();
            const result = await financeService.getDonorStatement(req.user.tenantId, memberId, year);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async updateStatus(req: any, res: Response) {
        try {
            const { status } = req.body;
            if (!['PENDING', 'COMPLETED', 'FAILED'].includes(status)) {
                return res.status(400).json({ error: 'Status tidak valid' });
            }
            const result = await financeService.updateTransactionStatus(req.user.tenantId, req.params.id, status);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    // --- CATEGORIES ---
    async listCategories(req: any, res: Response) {
        try {
            const type = req.query.type as TransactionType | undefined;
            const activeOnly = req.query.activeOnly === 'true';
            const result = await financeCategoryService.listCategories(req.user.tenantId, {
                type: type && ['OFFERING', 'EXPENSE', 'DONATION'].includes(type) ? type : undefined,
                activeOnly,
            });
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async createCategory(req: any, res: Response) {
        try {
            const result = await financeCategoryService.createCategory(req.user.tenantId, req.body);
            res.status(201).json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async updateCategory(req: any, res: Response) {
        try {
            const result = await financeCategoryService.updateCategory(req.user.tenantId, req.params.id, req.body);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async deleteCategory(req: any, res: Response) {
        try {
            await financeCategoryService.deleteCategory(req.user.tenantId, req.params.id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
};
