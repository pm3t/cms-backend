import { Request, Response, NextFunction } from 'express';
import { MemberService, FamilyService, SacramentService } from '../../domain/member/member.service';
import { rayonService } from '../../domain/member/rayon.service';
import { prisma } from '../../prisma';
import { getUploadUrl } from '../middlewares/upload.middleware';

const memberService = new MemberService();
const familyService = new FamilyService();
const sacramentService = new SacramentService();

export const memberController = {
    // --- MEMBERS ---
    async getMembers(req: any, res: Response, next: NextFunction) {
        try {
            const rawType = typeof req.query.memberType === 'string' ? req.query.memberType.toUpperCase() : undefined;
            const validTypes = ['MEMBER', 'SYMPATHIZER', 'VISITOR'];
            const memberType = rawType && validTypes.includes(rawType) ? (rawType as any) : undefined;
            const records = await memberService.listMembers(req.user.tenantId, memberType);
            res.json(records);
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    },

    async getMemberById(req: any, res: Response, next: NextFunction) {
        try {
            const record = await memberService.getMember(req.user.tenantId, req.params.id);
            res.json(record);
        } catch (err: any) {
            res.status(404).json({ error: err.message });
        }
    },

    async createMember(req: any, res: Response, next: NextFunction) {
        try {
            const { subscriptionService } = await import('../../domain/subscription/subscription.service');
            const isWithinLimit = await subscriptionService.isWithinLimit(req.user.tenantId, 'max_members');
            if (!isWithinLimit) {
                return res.status(403).json({ error: 'Upgrade required: You have reached the maximum number of members allowed for your current plan.' });
            }

            const member = await memberService.createMember(req.user.tenantId, req.body);
            res.status(201).json(member);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async updateMember(req: any, res: Response, next: NextFunction) {
        try {
            const member = await memberService.updateMember(req.user.tenantId, req.params.id, req.body);
            res.json(member);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async deleteMember(req: any, res: Response, next: NextFunction) {
        try {
            await memberService.deleteMember(req.user.tenantId, req.params.id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async bulkDeleteMembers(req: any, res: Response, next: NextFunction) {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0)
                return res.status(400).json({ error: 'ids must be a non-empty array.' });
            const result = await memberService.bulkDeleteMembers(req.user.tenantId, ids);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async uploadPhoto(req: any, res: Response, next: NextFunction) {
        try {
            const file = (req as any).file;
            if (!file) return res.status(400).json({ error: 'No file uploaded.' });

            const memberId = req.params.id;
            // Verify member belongs to this tenant
            await memberService.getMember(req.user.tenantId, memberId);

            const photoUrl = getUploadUrl(file, `/uploads/member-photos/${file.filename}`);

            await prisma.member.update({
                where: { id: memberId },
                data: { photoUrl }
            });

            res.json({ photoUrl });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async importCsv(req: any, res: Response, next: NextFunction) {
        try {
            const { members } = req.body;
            if (!Array.isArray(members)) return res.status(400).json({ error: 'Payload must possess members array.' });

            const result = await memberService.importMembers(req.user.tenantId, members);
            res.status(201).json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    // --- FAMILIES & KKJ ---
    async generateKkjNumber(req: any, res: Response, next: NextFunction) {
        try {
            const kkjNumber = await familyService.generateKkjNumber(req.user.tenantId);
            res.json({ kkjNumber });
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    },

    async getFamilies(req: any, res: Response, next: NextFunction) {
        try {
            const families = await familyService.listFamilies(req.user.tenantId, req.query.search as string);
            res.json(families);
        } catch (err: any) {
            res.status(400).json({ error: err.message });
        }
    },

    async getFamilyById(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.getFamilyById(req.user.tenantId, req.params.id);
            res.json(family);
        } catch (err: any) {
            res.status(404).json({ error: err.message });
        }
    },

    async createFamily(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.createFamily(req.user.tenantId, req.body);
            res.status(201).json(family);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async updateFamily(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.updateFamily(req.user.tenantId, req.params.id, req.body);
            res.json(family);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async deleteFamily(req: any, res: Response, next: NextFunction) {
        try {
            const result = await familyService.deleteFamily(req.user.tenantId, req.params.id);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async addFamilyMember(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.addFamilyMember(req.user.tenantId, req.params.id, req.body);
            res.status(201).json(family);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async updateFamilyMember(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.updateFamilyMember(req.user.tenantId, req.params.id, req.params.memberId, req.body);
            res.json(family);
        } catch (error: any) {
            if (error.errors) return res.status(400).json({ error: error.errors });
            res.status(400).json({ error: error.message });
        }
    },

    async removeFamilyMember(req: any, res: Response, next: NextFunction) {
        try {
            const family = await familyService.removeFamilyMember(req.user.tenantId, req.params.id, req.params.memberId);
            res.json(family);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    // --- SACRAMENTS ---
    async addSacrament(req: any, res: Response, next: NextFunction) {
        try {
            const sacrament = await sacramentService.addSacrament(req.user.tenantId, req.params.memberId, req.body);
            res.status(201).json(sacrament);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async deleteSacrament(req: any, res: Response, next: NextFunction) {
        try {
            await sacramentService.deleteSacrament(req.user.tenantId, req.params.id);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async resetMobilePassword(req: any, res: Response, next: NextFunction) {
        try {
            const member = await memberService.resetMobilePassword(req.user.tenantId, req.params.id, req.body);
            res.json({ message: 'Password mobile berhasil direset', member });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async getCongregationMap(req: any, res: Response, next: NextFunction) {
        try {
            const data = await memberService.getCongregationMapData(req.user.tenantId, req.query);
            res.json(data);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async updateMemberLocation(req: any, res: Response, next: NextFunction) {
        try {
            const updated = await memberService.updateMemberLocation(req.user.tenantId, req.params.id, req.body);
            res.json(updated);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async getRayons(req: any, res: Response, next: NextFunction) {
        try {
            const includeInactive = req.query.includeInactive === 'true';
            const rayons = await rayonService.listRayons(req.user.tenantId, includeInactive);
            res.json(rayons);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async createRayon(req: any, res: Response, next: NextFunction) {
        try {
            const created = await rayonService.createRayon(req.user.tenantId, req.body);
            res.status(201).json(created);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async updateRayon(req: any, res: Response, next: NextFunction) {
        try {
            const updated = await rayonService.updateRayon(req.user.tenantId, req.params.id, req.body);
            res.json(updated);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async deleteRayon(req: any, res: Response, next: NextFunction) {
        try {
            const result = await rayonService.deleteRayon(req.user.tenantId, req.params.id);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    },

    async syncRayons(req: any, res: Response, next: NextFunction) {
        try {
            const result = await rayonService.syncFromExistingData(req.user.tenantId);
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
};
