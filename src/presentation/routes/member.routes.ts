import { Router } from 'express';
import { memberController } from '../controllers/member.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { photoUpload } from '../middlewares/upload.middleware';
import { SubscriptionGate, FeatureGate } from '../middlewares/featureGate.middleware';

const memberRouter = Router();

// Strictly enforce tenant mapping logic via JWT across all directories
memberRouter.use(authenticateJWT);
memberRouter.use(SubscriptionGate);
memberRouter.use(FeatureGate('member_directory'));

// Static routes MUST come before dynamic /:id to avoid Express matching them as the id param
memberRouter.get('/', memberController.getMembers);
memberRouter.get('/map', memberController.getCongregationMap);
memberRouter.post('/', memberController.createMember);
memberRouter.post('/import', memberController.importCsv);
memberRouter.delete('/bulk', memberController.bulkDeleteMembers);

// Master Rayon routes
memberRouter.get('/rayons', memberController.getRayons);
memberRouter.post('/rayons', memberController.createRayon);
memberRouter.post('/rayons/sync', memberController.syncRayons);
memberRouter.patch('/rayons/:id', memberController.updateRayon);
memberRouter.delete('/rayons/:id', memberController.deleteRayon);

memberRouter.get('/families/generate-kkj', memberController.generateKkjNumber);
memberRouter.get('/families/all', memberController.getFamilies);
memberRouter.get('/families/:id', memberController.getFamilyById);
memberRouter.post('/families/create', memberController.createFamily);
memberRouter.patch('/families/:id', memberController.updateFamily);
memberRouter.delete('/families/:id', memberController.deleteFamily);

// Family Members management
memberRouter.post('/families/:id/members', memberController.addFamilyMember);
memberRouter.patch('/families/:id/members/:memberId', memberController.updateFamilyMember);
memberRouter.delete('/families/:id/members/:memberId', memberController.removeFamilyMember);

memberRouter.delete('/sacraments/:id', memberController.deleteSacrament);

// Dynamic /:id routes come LAST
memberRouter.get('/:id', memberController.getMemberById);
memberRouter.patch('/:id', memberController.updateMember);
memberRouter.patch('/:id/location', memberController.updateMemberLocation);
memberRouter.delete('/:id', memberController.deleteMember);
memberRouter.post('/:id/photo', photoUpload.single('photo'), memberController.uploadPhoto);
memberRouter.post('/:id/reset-password', memberController.resetMobilePassword);
memberRouter.post('/:memberId/sacraments', memberController.addSacrament);

export default memberRouter;

