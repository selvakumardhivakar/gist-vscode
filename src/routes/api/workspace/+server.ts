import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkspace, upsertWorkspace } from '$lib/server/db';
import { SESSION_COOKIE, verifySessionToken } from '$lib/server/auth';

const WORKSPACE_ID = 'admin';

function isValidWorkspace(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  if (!data.nodes || typeof data.nodes !== 'object') return false;
  if (!Array.isArray(data.rootIds)) return false;
  if (!Array.isArray(data.openTabIds)) return false;
  return true;
}

function requireAuth(cookies: Parameters<RequestHandler>[0]['cookies']) {
  return verifySessionToken(cookies.get(SESSION_COOKIE));
}

export const GET: RequestHandler = async ({ cookies }) => {
  const session = requireAuth(cookies);
  if (!session) return json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const data = await getWorkspace(WORKSPACE_ID);
    return json({ workspace: data });
  } catch (e: any) {
    console.error('workspace GET error', e);
    return json({ error: 'Failed to load workspace' }, { status: 500 });
  }
};

export const PUT: RequestHandler = async ({ request, cookies }) => {
  const session = requireAuth(cookies);
  if (!session) return json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const workspace = body?.workspace ?? body;
    if (!isValidWorkspace(workspace)) {
      return json({ error: 'Invalid workspace payload' }, { status: 400 });
    }
    await upsertWorkspace(WORKSPACE_ID, workspace);
    return json({ ok: true });
  } catch (e: any) {
    console.error('workspace PUT error', e);
    return json({ error: 'Failed to save workspace' }, { status: 500 });
  }
};
