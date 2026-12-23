import { PrismaClient } from '@prisma/client';

function buildDatasourceUrl(): string | undefined {
    const raw = process.env.DATABASE_URL;
    if (!raw) return undefined;

    try {
        const url = new URL(raw);
        const isNeonPooler = url.hostname.includes('neon.tech') && url.hostname.includes('-pooler');

        if (isNeonPooler) {
            // Prisma's query engine can fail with P1001 when channel_binding=require is combined with Neon pooler
            url.searchParams.delete('channel_binding');
            if (!url.searchParams.has('pgbouncer')) {
                url.searchParams.set('pgbouncer', 'true');
            }
            if (!url.searchParams.has('connect_timeout')) {
                url.searchParams.set('connect_timeout', '30');
            }
            if (!url.searchParams.has('pool_timeout')) {
                url.searchParams.set('pool_timeout', '30');
            }
        }
        return url.toString();
    } catch {
        return raw;
    }
}

const datasourceUrl = buildDatasourceUrl();

export const prisma = new PrismaClient(
    datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : undefined
);
