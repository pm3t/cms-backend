import { Router } from 'express';
import { mobileController } from '../controllers/mobile.controller';
import { digitalController } from '../controllers/digital.controller';
import { devotionController } from '../controllers/devotion.controller';
import { gameController } from '../controllers/game.controller';
import { helpController } from '../controllers/help.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { receiptUpload, photoUpload, documentUpload, helpPostUpload } from '../middlewares/upload.middleware';
import { SubscriptionGate, FeatureGate } from '../middlewares/featureGate.middleware';

const mobileRouter = Router();

// Public Mobile Routes (Requires Tenant ID in header 'x-tenant-id')
mobileRouter.post('/auth/register', mobileController.register);
mobileRouter.post('/auth/login', mobileController.login);
mobileRouter.post('/auth/forgot-password', mobileController.forgotPassword);
mobileRouter.post('/auth/reset-password', mobileController.resetPassword);

// Protected Mobile Routes (Requires Bearer token)
// authenticateJWT will place { memberId, tenantId } in req.user
mobileRouter.use(authenticateJWT);
mobileRouter.use(SubscriptionGate);
mobileRouter.use(FeatureGate('mobile_app_integration'));

mobileRouter.get('/profile', mobileController.getProfile);
mobileRouter.put('/profile', mobileController.updateProfile);
mobileRouter.post('/profile/photo', photoUpload.single('file'), mobileController.uploadPhoto);

mobileRouter.get('/families', mobileController.getFamilies);
mobileRouter.post('/families', mobileController.createFamily);
mobileRouter.post('/families/join', mobileController.joinFamily);
mobileRouter.post('/families/leave', mobileController.leaveFamily);
mobileRouter.get('/families/invitations', mobileController.getFamilyInvitations);
mobileRouter.post('/families/invite', mobileController.inviteFamilyMember);
mobileRouter.post('/families/invitations/:id/respond', mobileController.respondToInvitation);

mobileRouter.post('/sacraments', mobileController.addSacrament);
mobileRouter.delete('/sacraments/:id', mobileController.deleteSacrament);

mobileRouter.get('/skills', mobileController.getSkills);
mobileRouter.post('/skills', mobileController.addMemberSkill);
mobileRouter.delete('/skills/:skillId', mobileController.removeMemberSkill);
mobileRouter.post('/skills/custom', mobileController.createAndAddSkill);

mobileRouter.get('/events', mobileController.getUpcomingEvents);
mobileRouter.post('/events/:id/register', mobileController.registerEvent);
mobileRouter.post('/events/:id/checkin', mobileController.checkInEvent);
mobileRouter.get('/sermons', digitalController.getPublicSermons);
mobileRouter.get('/digital-config', digitalController.getPublicConfig);
mobileRouter.post('/giving/upload', receiptUpload.single('file'), mobileController.uploadReceipt);
mobileRouter.post('/giving', mobileController.recordGiving);

// Mobile Prayer Request Routes
mobileRouter.get('/prayers/my', mobileController.getMyPrayers);
mobileRouter.get('/prayers/public', mobileController.getPublicPrayers);
mobileRouter.post('/prayers', mobileController.createMyPrayer);
mobileRouter.post('/prayers/:id/pray', mobileController.prayForRequest);

// Ruang Tolong-Menolong (Moderated Mutual Aid)
mobileRouter.get('/help', helpController.mobileListFeed);
mobileRouter.get('/help/my', helpController.mobileListMyPosts);
mobileRouter.post('/help/upload', helpPostUpload.single('file'), helpController.mobileUploadPhoto);
mobileRouter.post('/help', helpController.mobileCreatePost);
mobileRouter.post('/help/:id/respond', helpController.mobileRespondToPost);
mobileRouter.patch('/help/:id/fulfill', helpController.mobileMarkFulfilled);

// Mobile Devotions & Bible Reading Plans
mobileRouter.get('/devotions/today', devotionController.getTodayDevotion);
mobileRouter.get('/bible-plans', devotionController.getMobileBiblePlans);
mobileRouter.get('/bible-plans/:id', devotionController.getMobileBiblePlanById);
mobileRouter.post('/bible-plans/:id/enroll', devotionController.enrollInBiblePlan);
mobileRouter.get('/bible-plans/my/progress', devotionController.getMemberAllEnrollments);
mobileRouter.get('/bible-plans/:id/progress', devotionController.getMemberProgress);
mobileRouter.post('/bible-plans/:id/complete', devotionController.completeDayInBiblePlan);
mobileRouter.post('/bible-plans/:id/uncomplete', devotionController.uncompleteDayInBiblePlan);

// Mobile Volunteer Routes
mobileRouter.get('/volunteer', mobileController.getVolunteerRecruitments);
mobileRouter.post('/volunteer/:id/apply', mobileController.applyForVolunteer);
mobileRouter.get('/roster', mobileController.getMyRosters);
mobileRouter.get('/newsletters', mobileController.getNewsletters);
mobileRouter.get('/certificates', mobileController.getCertificates);
mobileRouter.get('/counselors', mobileController.getCounselors);
mobileRouter.get('/counseling', mobileController.getMyCounselings);
mobileRouter.post('/counseling', mobileController.createCounseling);
mobileRouter.get('/facilities', mobileController.getFacilities);
mobileRouter.get('/facilities/bookings', mobileController.getMyFacilityBookings);
mobileRouter.post('/facilities/bookings', mobileController.createFacilityBooking);
mobileRouter.get('/small-groups', mobileController.getSmallGroups);
mobileRouter.post('/small-groups/join', mobileController.requestToJoinSmallGroup);

// Small Groups Leader Portal Routes
mobileRouter.get('/small-groups/leader/my-groups', mobileController.getLeaderSmallGroups);
mobileRouter.get('/small-groups/leader/:groupId/details', mobileController.getLeaderGroupDetails);
mobileRouter.post('/small-groups/leader/join-requests/:requestId/respond', mobileController.respondToJoinRequest);
mobileRouter.delete('/small-groups/leader/:groupId/members/:targetMemberId', mobileController.removeMemberFromGroup);
mobileRouter.post('/small-groups/leader/:groupId/meetings', mobileController.createLeaderMeeting);
mobileRouter.get('/small-groups/leader/meetings/:meetingId', mobileController.getLeaderMeetingDetails);
mobileRouter.post('/small-groups/leader/meetings/:meetingId/attendance', mobileController.recordLeaderMeetingAttendance);

// Sacrament & Document Requests
mobileRouter.get('/sacrament-requests', mobileController.getSacramentRequests);
mobileRouter.post('/sacrament-requests', mobileController.createSacramentRequest);
mobileRouter.post('/sacrament-requests/upload', documentUpload.single('file'), mobileController.uploadSacramentRequirement);

// In-App Inbox Notifications
mobileRouter.get('/notifications', mobileController.getNotifications);
mobileRouter.patch('/notifications/read-all', mobileController.markAllAsRead);
mobileRouter.patch('/notifications/:id/read', mobileController.markAsRead);

// Mobile Biblical Game Routes (Wordle Firman & Tangga Iman)
mobileRouter.get('/game/wordle/today', gameController.getTodayWordle);
mobileRouter.post('/game/wordle/guess', gameController.submitWordleGuess);
mobileRouter.get('/game/trivia', gameController.getTriviaQuestions);
mobileRouter.post('/game/trivia/submit', gameController.submitTriviaAnswer);
mobileRouter.get('/game/trivia/bonus', gameController.getBonusTriviaRound);
mobileRouter.post('/game/trivia/bonus/submit', gameController.submitBonusTriviaAnswer);

// Legacy routes & Leaderboard
mobileRouter.get('/game/today', gameController.getTodayQuestions);
mobileRouter.post('/game/submit', gameController.submitAnswer);
mobileRouter.get('/game/profile', gameController.getGameProfile);
mobileRouter.get('/game/leaderboard', gameController.getLeaderboard);

export default mobileRouter;

