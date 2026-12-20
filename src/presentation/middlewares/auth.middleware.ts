import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        tenantId: string;
        roleId?: string;
        isSuperAdmin?: boolean;
    };
}

export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (authHeader) {
        const token = authHeader.split(' ')[1];

        jwt.verify(token, process.env.JWT_SECRET || 'secret', async (err, user: any) => {
            if (err) {
                console.error('JWT VERIFY ERROR DETAILS:', err.message, err.name);
                return res.status(401).json({ error: 'JWT Verification failed', debug: err.message });
            }

            // Immediately block active Web Admin sessions if the linked Member becomes INACTIVE / MOVED
            if (user?.userId && !user.isSuperAdmin) {
                try {
                    const dbUser = await prisma.user.findUnique({
                        where: { id: user.userId },
                        select: { member: { select: { status: true } } },
                    });
                    if (dbUser?.member && dbUser.member.status !== 'ACTIVE') {
                        return res.status(403).json({
                            error: 'Akses Web Admin dinonaktifkan karena status keanggotaan jemaat Anda tidak aktif / pindah.',
                        });
                    }
                } catch {
                    // Do not fail open/closed on transient lookup errors; proceed cleanly
                }
            }

            req.user = user;
            next();
        });
    } else {
        res.sendStatus(401);
    }
};
