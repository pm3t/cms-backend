import { Response } from 'express';
import { HelpService } from '../../domain/help/help.service';
import { getUploadUrl } from '../middlewares/upload.middleware';

const helpService = new HelpService();

export const helpController = {
  // ─── MOBILE HANDLERS ─────────────────────────────────────────────────────────
  async mobileListFeed(req: any, res: Response) {
    try {
      const { tenantId, memberId } = req.user;
      const { type, category, search } = req.query;
      const posts = await helpService.listApprovedForMobile(tenantId, memberId, {
        type: type as string,
        category: category as string,
        search: search as string,
      });
      res.json(posts);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async mobileListMyPosts(req: any, res: Response) {
    try {
      const { tenantId, memberId } = req.user;
      const posts = await helpService.listMyPosts(tenantId, memberId);
      res.json(posts);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async mobileUploadPhoto(req: any, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'File foto tidak ditemukan.' });
      }
      const photoUrl = getUploadUrl(req.file, `/uploads/help-posts/${req.file.filename}`);
      res.json({ photoUrl });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Gagal mengunggah foto.' });
    }
  },

  async mobileCreatePost(req: any, res: Response) {
    try {
      const { tenantId, memberId } = req.user;
      const post = await helpService.createPost(tenantId, memberId, req.body);
      res.status(201).json(post);
    } catch (error: any) {
      if (error.issues) {
        return res.status(400).json({ error: error.issues[0]?.message || 'Input tidak valid.' });
      }
      res.status(400).json({ error: error.message });
    }
  },

  async mobileRespondToPost(req: any, res: Response) {
    try {
      const { tenantId, memberId } = req.user;
      const response = await helpService.respondToPost(tenantId, memberId, req.params.id, req.body);
      res.status(201).json(response);
    } catch (error: any) {
      if (error.issues) {
        return res.status(400).json({ error: error.issues[0]?.message || 'Input tidak valid.' });
      }
      res.status(400).json({ error: error.message });
    }
  },

  async mobileMarkFulfilled(req: any, res: Response) {
    try {
      const { tenantId, memberId } = req.user;
      const updated = await helpService.markFulfilledByMember(tenantId, memberId, req.params.id);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  // ─── ADMIN HANDLERS ──────────────────────────────────────────────────────────
  async adminGetSummary(req: any, res: Response) {
    try {
      const summary = await helpService.getAdminSummary(req.user.tenantId);
      res.json(summary);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async adminListPosts(req: any, res: Response) {
    try {
      const { status, type, category, search } = req.query;
      const posts = await helpService.listForAdmin(req.user.tenantId, {
        status: status as string,
        type: type as string,
        category: category as string,
        search: search as string,
      });
      res.json(posts);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async adminModeratePost(req: any, res: Response) {
    try {
      const updated = await helpService.moderatePost(
        req.user.tenantId,
        req.user.userId,
        req.params.id,
        req.body
      );
      res.json(updated);
    } catch (error: any) {
      if (error.issues) {
        return res.status(400).json({ error: error.issues[0]?.message || 'Input tidak valid.' });
      }
      res.status(400).json({ error: error.message });
    }
  },

  async adminUpdateResponseStatus(req: any, res: Response) {
    try {
      const updated = await helpService.updateResponseStatus(
        req.user.tenantId,
        req.params.responseId,
        req.body.status
      );
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async adminDeletePost(req: any, res: Response) {
    try {
      const result = await helpService.deletePost(req.user.tenantId, req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },
};
