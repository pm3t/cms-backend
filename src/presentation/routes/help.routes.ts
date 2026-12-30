import { Router } from 'express';
import { helpController } from '../controllers/help.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';

const helpRouter = Router();

helpRouter.use(authenticateJWT);

helpRouter.get('/summary', helpController.adminGetSummary);
helpRouter.get('/', helpController.adminListPosts);
helpRouter.patch('/:id/moderate', helpController.adminModeratePost);
helpRouter.patch('/responses/:responseId/status', helpController.adminUpdateResponseStatus);
helpRouter.delete('/:id', helpController.adminDeletePost);

export default helpRouter;
