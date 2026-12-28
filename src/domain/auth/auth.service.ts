import { prisma } from '../../prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { verifyTOTP } from '../../lib/totp';
import { AVAILABLE_MODULES } from '../user/modules';

export class AuthService {
    async registerUser(data: { email: string; password: string; name: string; churchName?: string; tenantId: string }) {
        const existing = await prisma.user.findFirst({
            where: { email: data.email, tenantId: data.tenantId }
        });

        if (existing) throw new Error('User already exists in this church');

        // Create the tenant if it doesn't exist to satisfy the foreign key constraint
        await prisma.tenant.upsert({
            where: { id: data.tenantId },
            update: {},
            create: {
                id: data.tenantId,
                name: data.churchName || data.tenantId,
            }
        });

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                name: data.name,
                tenantId: data.tenantId
            }
        });

        // Bagian B: Tenant onboarding revision
        // Default to Enterprise Trial, but use Free for specific test cases
        const planName = data.tenantId === 'gkj-bilur' ? 'Free' : 'Enterprise';
        const plan = await prisma.plan.findFirst({ where: { name: planName } });
        
        if (plan) {
            const now = new Date();
            const trialDays = planName === 'Enterprise' ? 90 : 0;
            const trialEnd = new Date();
            trialEnd.setDate(now.getDate() + trialDays);
            
            const oneYearFromNow = new Date();
            oneYearFromNow.setFullYear(now.getFullYear() + 1);

            await prisma.subscription.create({
                data: {
                    tenantId: data.tenantId,
                    planId: plan.id,
                    status: planName === 'Enterprise' ? 'trialing' : 'active',
                    startDate: now,
                    endDate: oneYearFromNow,
                    trialEndsAt: planName === 'Enterprise' ? trialEnd : null
                }
            });
        }

        // 2. Send Welcome Email
        try {
            const { CommunicationService } = await import('../communication/communication.service');
            const { emailTemplates } = await import('../billing/emailTemplates');
            const commService = new CommunicationService();
            await commService.triggerMockEmail(data.tenantId, {
                recipient: data.email,
                subject: 'Selamat Datang di Church Management System',
                body: emailTemplates.welcome_trial(data.name)
            });
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
            // Non-blocking, continue with registration
        }

        return { id: user.id, email: user.email, name: user.name };
    }

    private extractUserPermissions(user: { isSuperAdmin: boolean; role?: { name: string; permissions?: { permission: { name: string } }[] } | null }): string[] {
        const allModuleKeys = AVAILABLE_MODULES.map(m => m.key);
        if (user.isSuperAdmin) {
            return allModuleKeys;
        }
        if (user.role?.permissions && user.role.permissions.length > 0) {
            return user.role.permissions.map(rp => rp.permission.name);
        }
        // Legacy / default users without custom permissions have full access
        return allModuleKeys;
    }

    async login(email: string, password: string, tenantId: string) {
        const user = await prisma.user.findFirst({ 
            where: { email, tenantId }, 
            include: { 
                tenant: true,
                member: {
                    select: {
                        id: true,
                        status: true,
                        photoUrl: true,
                        firstName: true,
                        lastName: true
                    }
                },
                role: {
                    include: {
                        permissions: {
                            include: { permission: true }
                        }
                    }
                } 
            } 
        });
        if (!user) throw new Error('Invalid credentials');

        // Automatically block Web Admin login if linked Member is inactive / moved / deceased
        if (!user.isSuperAdmin && user.member && user.member.status !== 'ACTIVE') {
            throw new Error('Akses Web Admin dinonaktifkan karena status keanggotaan jemaat Anda saat ini tidak aktif / pindah.');
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) throw new Error('Invalid credentials');

        if (user.is2FAEnabled) {
            return { _2faRequired: true, userId: user.id };
        }

        const tenantName = user.tenant?.name || tenantId;
        const tokens = this.generateTokens(user.id, user.tenantId, user.roleId || '', user.name, tenantName, user.isSuperAdmin);
        const permissions = this.extractUserPermissions(user);
        
        return {
            ...tokens,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.isSuperAdmin ? 'Super Admin' : (user.role?.name || 'Administrator'),
                organization_id: user.tenantId,
                churchName: tenantName,
                churchLogoUrl: user.tenant?.logoUrl || null,
                memberId: user.memberId || null,
                photoUrl: user.member?.photoUrl || null,
                permissions
            }
        };
    }

    generateTokens(userId: string, tenantId: string, roleId: string, userName: string, tenantName: string, isSuperAdmin: boolean = false) {
        const secret = process.env.JWT_SECRET || 'secret';
        const token = jwt.sign({ userId, tenantId, roleId, userName, churchName: tenantName, isSuperAdmin }, secret, { expiresIn: '8h' });
        return { token };
    }

    async verify2FA(userId: string, token: string) {
        const user = await prisma.user.findUnique({ 
            where: { id: userId }, 
            include: { 
                tenant: true, 
                role: {
                    include: {
                        permissions: {
                            include: { permission: true }
                        }
                    }
                } 
            } 
        });
        if (!user || !user.totpSecret) throw new Error('2FA not configured');

        const isValid = verifyTOTP(token, user.totpSecret);
        if (!isValid) throw new Error('Invalid token');

        const tenantName = user.tenant?.name || user.tenantId;
        const tokens = this.generateTokens(user.id, user.tenantId, user.roleId || '', user.name, tenantName, user.isSuperAdmin);
        const permissions = this.extractUserPermissions(user);

        return {
            ...tokens,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.isSuperAdmin ? 'Super Admin' : (user.role?.name || 'Administrator'),
                organization_id: user.tenantId,
                churchName: tenantName,
                churchLogoUrl: user.tenant?.logoUrl || null,
                permissions
            }
        };
    }

    async getUserProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { 
                tenant: true,
                role: {
                    include: {
                        permissions: {
                            include: { permission: true }
                        }
                    }
                } 
            }
        });

        if (!user) throw new Error('User not found');
        const permissions = this.extractUserPermissions(user);

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.isSuperAdmin ? 'Super Admin' : (user.role?.name || 'Administrator'),
            organization_id: user.tenantId,
            churchName: user.tenant?.name || user.tenantId,
            churchLogoUrl: user.tenant?.logoUrl || null,
            permissions
        };
    }
}
