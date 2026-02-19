import { neon } from '@neondatabase/serverless';

let _sql: ReturnType<typeof neon> | null = null;

function getDatabaseUrl(): string | undefined {
    return (
        process.env.DATABASE_URL ||
        process.env.NEON_DATABASE_URL ||
        process.env.NETLIFY_DATABASE_URL ||
        process.env.NEXT_PUBLIC_DATABASE_URL
    );
}

export function getSql() {
    if (_sql) return _sql;

    const databaseUrl = getDatabaseUrl();
    if (!databaseUrl) {
        throw new Error('DATABASE_URL is not defined in environment variables');
    }

    _sql = neon(databaseUrl);
    return _sql;
}

// For backwards compatibility export `sql` getter
export const sql = {
    query: async (...args: any[]) => {
        const db = getSql();
        // @ts-ignore
        return db(...args);
    }
} as any;
