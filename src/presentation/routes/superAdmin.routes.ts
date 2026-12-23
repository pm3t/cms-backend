import { Router } from 'express';
import { superAdminController } from '../controllers/superAdmin.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/superAdmin.middleware';

const router = Router();

// Protect all super admin routes
router.use(authenticateJWT);
router.use(requireSuperAdmin);

// Revenue and Invoices
router.get('/revenue', superAdminController.getRevenueSummary);
router.get('/invoices', superAdminController.listInvoices);

// Tenants
router.get('/tenants', superAdminController.listTenants);
router.get('/tenants/:id', superAdminController.getTenantDetails);
router.patch('/tenants/:id/suspend', superAdminController.suspendTenant);
router.patch('/tenants/:id/activate', superAdminController.activateTenant);
router.delete('/tenants/:id', superAdminController.deleteTenant);
router.post('/tenants/bulk-delete', superAdminController.bulkDeleteTenants);
router.patch('/tenants/:id/plan', superAdminController.changeTenantPlanDirectly);

// Plans
router.get('/plans', superAdminController.listPlans);

// Database Backup & Tenant Data Utility
router.get('/backup-db', superAdminController.backupDatabase);
router.post('/tenants/copy', superAdminController.copyTenantData);
router.get('/tenants/:id/backup', superAdminController.exportTenantBackup);
router.post('/tenants/:id/restore', superAdminController.restoreTenantBackup);

export default router;
