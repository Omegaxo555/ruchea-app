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
// `sql` must be a callable function to support tagged template usage like:
//   const rows = await sql`SELECT * FROM table`;
export function sql(...args: any[]) {
    const db = getSql();
    // db is the neon client which is a callable function (supports tagged templates)
    // @ts-ignore
    return db(...args);
}

// also provide default export for compatibility
export default sql;
