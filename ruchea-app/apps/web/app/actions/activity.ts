'use server';

import { sql } from '@/app/lib/db';

// ─── Tipos de Actividad ───────────────────────────────────────────────────────
export type ActivityActor = 'admin' | 'client' | 'system';
export type ActivityCategory = 'sale' | 'payment' | 'client' | 'product' | 'auth' | 'system';

export interface ActivityLog {
    id: string;
    actor: ActivityActor;
    actorId?: string;
    actorName: string;
    category: ActivityCategory;
    action: string;       // e.g. "sale_created", "payment_recorded", "client_login"
    description: string;  // Human-readable description
    entityId?: string;    // ID of the affected entity (saleId, clientId, etc.)
    entityType?: string;  // "sale" | "client" | "payment" | "product"
    metadata?: Record<string, any>; // Extra JSON data
    createdAt: string;
}

// ─── Ensure table exists (called from initDatabase) ───────────────────────────
export async function ensureActivityLogTable() {
    await sql`
        CREATE TABLE IF NOT EXISTS activity_logs (
            id SERIAL PRIMARY KEY,
            actor TEXT NOT NULL DEFAULT 'system',
            actor_id TEXT,
            actor_name TEXT NOT NULL DEFAULT 'Sistema',
            category TEXT NOT NULL DEFAULT 'system',
            action TEXT NOT NULL,
            description TEXT NOT NULL,
            entity_id TEXT,
            entity_type TEXT,
            metadata JSONB,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    // Index for fast queries by date and category
    await sql`
        CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC)
    `;
    await sql`
        CREATE INDEX IF NOT EXISTS idx_activity_logs_actor ON activity_logs(actor, actor_id)
    `;
}

// ─── Log an activity (fire-and-forget, won't throw) ───────────────────────────
export async function logActivity(opts: {
    actor: ActivityActor;
    actorId?: string;
    actorName: string;
    category: ActivityCategory;
    action: string;
    description: string;
    entityId?: string;
    entityType?: string;
    metadata?: Record<string, any>;
}) {
    try {
        await sql`
            INSERT INTO activity_logs (
                actor, actor_id, actor_name, category, action,
                description, entity_id, entity_type, metadata
            ) VALUES (
                ${opts.actor},
                ${opts.actorId || null},
                ${opts.actorName},
                ${opts.category},
                ${opts.action},
                ${opts.description},
                ${opts.entityId || null},
                ${opts.entityType || null},
                ${opts.metadata ? JSON.stringify(opts.metadata) : null}
            )
        `;
    } catch (err) {
        // Non-critical: log to console but don't fail the main operation
        console.error('[ActivityLog] Failed to write log:', err);
    }
}

// ─── Query activity logs ───────────────────────────────────────────────────────
export async function getActivityLogs(opts?: {
    limit?: number;
    actor?: ActivityActor;
    actorId?: string;
    category?: ActivityCategory;
    since?: string; // ISO date string
}) {
    try {
        const limit = opts?.limit ?? 50;

        // Build the query dynamically based on filters
        let logs: any[];

        if (opts?.actor && opts?.actorId) {
            logs = await sql`
                SELECT 
                    id::text,
                    actor,
                    actor_id as "actorId",
                    actor_name as "actorName",
                    category,
                    action,
                    description,
                    entity_id as "entityId",
                    entity_type as "entityType",
                    metadata,
                    created_at::text as "createdAt"
                FROM activity_logs
                WHERE actor = ${opts.actor} AND actor_id = ${opts.actorId}
                ORDER BY created_at DESC
                LIMIT ${limit}
            ` as any[];
        } else if (opts?.actor) {
            logs = await sql`
                SELECT 
                    id::text,
                    actor,
                    actor_id as "actorId",
                    actor_name as "actorName",
                    category,
                    action,
                    description,
                    entity_id as "entityId",
                    entity_type as "entityType",
                    metadata,
                    created_at::text as "createdAt"
                FROM activity_logs
                WHERE actor = ${opts.actor}
                ORDER BY created_at DESC
                LIMIT ${limit}
            ` as any[];
        } else if (opts?.category) {
            logs = await sql`
                SELECT 
                    id::text,
                    actor,
                    actor_id as "actorId",
                    actor_name as "actorName",
                    category,
                    action,
                    description,
                    entity_id as "entityId",
                    entity_type as "entityType",
                    metadata,
                    created_at::text as "createdAt"
                FROM activity_logs
                WHERE category = ${opts.category}
                ORDER BY created_at DESC
                LIMIT ${limit}
            ` as any[];
        } else {
            logs = await sql`
                SELECT 
                    id::text,
                    actor,
                    actor_id as "actorId",
                    actor_name as "actorName",
                    category,
                    action,
                    description,
                    entity_id as "entityId",
                    entity_type as "entityType",
                    metadata,
                    created_at::text as "createdAt"
                FROM activity_logs
                ORDER BY created_at DESC
                LIMIT ${limit}
            ` as any[];
        }

        return { success: true, data: logs as ActivityLog[] };
    } catch (error) {
        console.error('Error fetching activity logs:', error);
        return { success: false, data: [] as ActivityLog[], error: 'Failed to fetch logs' };
    }
}

// ─── Get client access stats ────────────────────────────────────────────────────
export async function getClientAccessStats() {
    try {
        const stats = await sql`
            SELECT
                actor_id as "clientId",
                actor_name as "clientName",
                COUNT(*) as "loginCount",
                MAX(created_at)::text as "lastLogin",
                MIN(created_at)::text as "firstLogin"
            FROM activity_logs
            WHERE actor = 'client' AND action = 'client_login'
            GROUP BY actor_id, actor_name
            ORDER BY MAX(created_at) DESC
        ` as any[];

        return { success: true, data: stats };
    } catch (error) {
        console.error('Error fetching client access stats:', error);
        return { success: false, data: [] };
    }
}

// ─── Get activity summary for metrics ──────────────────────────────────────────
export async function getActivitySummary() {
    try {
        const [byCategory, byActor, recentAdmin, recentClient] = await Promise.all([
            sql`
                SELECT category, COUNT(*) as count
                FROM activity_logs
                WHERE created_at > NOW() - INTERVAL '30 days'
                GROUP BY category
            `,
            sql`
                SELECT actor, COUNT(*) as count
                FROM activity_logs
                WHERE created_at > NOW() - INTERVAL '30 days'
                GROUP BY actor
            `,
            sql`
                SELECT 
                    id::text, actor, actor_name as "actorName", action,
                    description, created_at::text as "createdAt", entity_type as "entityType"
                FROM activity_logs
                WHERE actor = 'admin'
                ORDER BY created_at DESC
                LIMIT 10
            `,
            sql`
                SELECT 
                    id::text, actor, actor_name as "actorName", action,
                    description, created_at::text as "createdAt",
                    actor_id as "actorId"
                FROM activity_logs
                WHERE actor = 'client' AND action = 'client_login'
                ORDER BY created_at DESC
                LIMIT 10
            `
        ]);

        return {
            success: true,
            data: {
                byCategory: Array.isArray(byCategory) ? byCategory : [],
                byActor: Array.isArray(byActor) ? byActor : [],
                recentAdmin: Array.isArray(recentAdmin) ? recentAdmin : [],
                recentClient: Array.isArray(recentClient) ? recentClient : [],
            }
        };
    } catch (error) {
        console.error('Error fetching activity summary:', error);
        return { success: false, data: { byCategory: [], byActor: [], recentAdmin: [], recentClient: [] } };
    }
}
