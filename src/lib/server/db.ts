import { neon } from '@neondatabase/serverless';
import { env } from '$env/dynamic/private';

let initialized = false;

function getSql() {
  const url = env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return neon(url);
}

export async function ensureSchema() {
  if (initialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  initialized = true;
}

export async function getWorkspace(id: string) {
  const sql = getSql();
  await ensureSchema();
  const rows = await sql`SELECT data, updated_at FROM workspaces WHERE id = ${id} LIMIT 1`;
  if (!rows.length) return null;
  return rows[0].data as unknown;
}

export async function upsertWorkspace(id: string, data: unknown) {
  const sql = getSql();
  await ensureSchema();
  await sql`
    INSERT INTO workspaces (id, data, updated_at)
    VALUES (${id}, ${JSON.stringify(data)}::jsonb, NOW())
    ON CONFLICT (id)
    DO UPDATE SET data = ${JSON.stringify(data)}::jsonb, updated_at = NOW()
  `;
}
