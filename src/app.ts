import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import {
  apiRateLimiter,
  authRateLimiter,
  publicRateLimiter,
} from './presentation/middlewares/rateLimit.middleware';

const app: Express = express();

// Trust first proxy (Nginx / Cloudflare / Vercel) for accurate req.ip
app.set('trust proxy', 1);

// Multi-origin CORS: supports comma-separated ALLOWED_ORIGINS, FRONTEND_URL, and MOBILE_URL
const configuredOrigins = [
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  process.env.FRONTEND_URL || '',
  process.env.MOBILE_URL || '',
]
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser clients (Postman, curl, health checks) or when no origins are restricted
    if (!origin || configuredOrigins.length === 0) {
      return callback(null, true);
    }
    const normalized = origin.replace(/\/$/, '');
    if (configuredOrigins.includes(normalized) || configuredOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} tidak diizinkan oleh kebijakan CORS.`));
  },
  credentials: true,
}));

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  frameguard: false,
  contentSecurityPolicy: false
}));
app.use(express.json({ limit: '25mb' }));
app.use(morgan('dev'));

// Static files (member photos & documents)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
import authRoutes from './presentation/routes/auth.routes';
import tenantRoutes from './presentation/routes/tenant.routes';
import memberRoutes from './presentation/routes/member.routes';
import announcementRoutes from './presentation/routes/announcement.routes';
import communicationRoutes from './presentation/routes/communication.routes';
import financeRoutes from './presentation/routes/finance.routes';
import eventRoutes from './presentation/routes/event.routes';
import attendanceRoutes from './presentation/routes/attendance.routes';
import { smallGroupRoutes } from './presentation/routes/smallGroup.routes';
import superAdminRoutes from './presentation/routes/superAdmin.routes';
import billingRoutes from './presentation/routes/billing.routes';
import userRoutes from './presentation/routes/user.routes';
import webhookRoutes from './presentation/routes/webhook.routes';
import newsletterRoutes from './presentation/routes/newsletter.routes';
import financeAdvancedRoutes from './presentation/routes/finance_advanced.routes';
import publicRoutes from './presentation/routes/public.routes';
import ministryRoutes from './presentation/routes/ministry.routes';
import pastoralRoutes from './presentation/routes/pastoral.routes';
import helpRoutes from './presentation/routes/help.routes';
import documentRoutes from './presentation/routes/document.routes';
import facilityRoutes from './presentation/routes/facility.routes';
import reportingRoutes from './presentation/routes/reporting.routes';
import mobileRoutes from './presentation/routes/mobile.routes';
import digitalRoutes from './presentation/routes/digital.routes';
import devotionRoutes from './presentation/routes/devotion.routes';
import jobRoutes from './presentation/routes/job.routes';
import { startSubscriptionCronJobs } from './jobs/subscription.job';
import { startNotificationCronJobs } from './jobs/notification.job';
import { startMemberCronJobs } from './jobs/member.job';

// Apply rate limiters
app.use('/api', apiRateLimiter);
app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/newsletters', newsletterRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/finance/advanced', financeAdvancedRoutes);
app.use('/api/public', publicRateLimiter, publicRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/groups', smallGroupRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/ministry', ministryRoutes);
app.use('/api/pastoral', pastoralRoutes);
app.use('/api/help', helpRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/facility', facilityRoutes);
app.use('/api/reports', reportingRoutes);
app.use('/api/mobile/auth', authRateLimiter);
app.use('/api/mobile', mobileRoutes);
app.use('/api/digital', digitalRoutes);
app.use('/api/devotions', devotionRoutes);
app.use('/api/jobs', jobRoutes);

// Start Cron Jobs (disabled during automated test runs)
if (process.env.NODE_ENV !== 'test') {
    startSubscriptionCronJobs();
    startNotificationCronJobs();
    startMemberCronJobs();
}

// Health Check
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

import multer from 'multer';

// Generic Error Handler mapped to clean architecture
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'Ukuran file melebihi batas maksimal (50 MB).' });
        }
        return res.status(400).json({ error: `Gagal upload file: ${err.message}` });
    }
    if (err.message && (err.message.includes('tidak didukung') || err.message.includes('not allowed'))) {
        return res.status(400).json({ error: err.message });
    }
    console.error(err.stack || err);
    res.status(err.status || err.statusCode || 500).json({
        error: err.message || 'Internal Server Error',
    });
});

export default app;
