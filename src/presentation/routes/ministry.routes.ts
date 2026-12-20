import { Router } from 'express';
import { MinistryController } from '../controllers/ministry.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { SubscriptionGate, FeatureGate } from '../middlewares/featureGate.middleware';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticateJWT);
router.use(SubscriptionGate);
router.use(FeatureGate('ministry_management'));

// Ministry Groups & Org Tree
router.get('/', MinistryController.getMinistries);
router.get('/org-tree', MinistryController.getOrgTree);
router.post('/', MinistryController.createMinistry);
router.put('/:id', MinistryController.updateMinistry);
router.delete('/:id', MinistryController.deleteMinistry);
router.post('/members', MinistryController.addMember);

// Ministry Meetings & Worker Attendance Monitoring
router.get('/meetings', MinistryController.listMeetings);
router.get('/meetings/analytics', MinistryController.getAttendanceAnalytics);
router.post('/meetings', MinistryController.createMeeting);
router.get('/meetings/:meetingId', MinistryController.getMeetingDetail);
router.put('/meetings/:meetingId', MinistryController.updateMeeting);
router.delete('/meetings/:meetingId', MinistryController.deleteMeeting);
router.post('/meetings/:meetingId/attendance', MinistryController.saveMeetingAttendances);

// Volunteer Recruitment
router.get('/volunteer', MinistryController.getRecruitments);
router.post('/volunteer', MinistryController.createRecruitment);
router.put('/volunteer/:id', MinistryController.updateRecruitment);
router.delete('/volunteer/:id', MinistryController.deleteRecruitment);
router.get('/volunteer/:recruitmentId/applications', MinistryController.getApplications);
router.patch('/volunteer/applications/:applicationId', MinistryController.updateApplicationStatus);

// Service Roster
router.get('/roster', MinistryController.getRosters);
router.post('/roster', MinistryController.createRoster);
router.put('/roster/:id', MinistryController.updateRoster);
router.delete('/roster/:id', MinistryController.deleteRoster);

// Talent Database
router.get('/skills', MinistryController.getSkills);
router.post('/skills', MinistryController.createSkill);
router.put('/skills/:id', MinistryController.updateSkill);
router.delete('/skills/:id', MinistryController.deleteSkill);
router.post('/skills/members/:memberId', MinistryController.assignSkill);
router.delete('/skills/members/:memberId/:skillId', MinistryController.removeSkill);
router.get('/talents/:skillId', MinistryController.searchTalents);

// Wildcard routes (must be placed at the end to avoid matching static endpoints)
router.get('/:id/contacts', MinistryController.getUnitContacts);
router.get('/:id', MinistryController.getMinistryDetails);
router.patch('/:id/members/:memberId', MinistryController.updateMemberRole);
router.delete('/:id/members/:memberId', MinistryController.removeMember);

export default router;
