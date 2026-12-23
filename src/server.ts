import 'dotenv/config';
import app from './app';
import { prisma } from './prisma';

const PORT = process.env.PORT || 3000;
const MAX_CONNECT_RETRIES = 5;
const RETRY_DELAY_MS = 2000;

async function connectWithRetry() {
    for (let attempt = 1; attempt <= MAX_CONNECT_RETRIES; attempt++) {
        try {
            await prisma.$connect();
            console.log('Database connected successfully');
            return;
        } catch (error: any) {
            console.warn(
                `Database connection attempt ${attempt}/${MAX_CONNECT_RETRIES} failed: ${error?.code || error?.message}`
            );
            if (attempt === MAX_CONNECT_RETRIES) {
                throw error;
            }
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
        }
    }
}

async function bootstrap() {
    try {
        await connectWithRetry();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

bootstrap();
