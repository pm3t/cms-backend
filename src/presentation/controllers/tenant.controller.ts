import { Request, Response, NextFunction } from 'express';
import { TenantService } from '../../domain/organization/tenant.service';
import { getUploadUrl } from '../middlewares/upload.middleware';

const tenantService = new TenantService();

export const tenantController = {
    async getProfile(req: any, res: Response, next: NextFunction) {
        try {
            const tenantId = req.user.tenantId; // From auth.middleware
            const profile = await tenantService.getTenantProfile(tenantId);
            res.json(profile);
        } catch (error: any) {
            res.status(404).json({ error: error.message });
        }
    },

    async updateProfile(req: any, res: Response, next: NextFunction) {
        try {
            const tenantId = req.user.tenantId;
            const updated = await tenantService.updateTenantProfile(tenantId, req.body);
            res.json(updated);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors }); // Zod validation error
            res.status(400).json({ error: error.message });
        }
    },

    async uploadLogo(req: any, res: Response) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'File logo tidak ditemukan.' });
            }
            const tenantId = req.user.tenantId;
            const logoUrl = getUploadUrl(req.file, `/uploads/tenant-logos/${req.file.filename}`);
            const updated = await tenantService.updateTenantProfile(tenantId, { logoUrl });
            res.json({ logoUrl: updated.logoUrl, tenant: updated });
        } catch (error: any) {
            res.status(400).json({ error: error.message || 'Gagal mengunggah logo.' });
        }
    },

    async addBranch(req: any, res: Response, next: NextFunction) {
        try {
            const tenantId = req.user.tenantId;
            const branch = await tenantService.createBranch(tenantId, req.body);
            res.status(201).json(branch);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
};
