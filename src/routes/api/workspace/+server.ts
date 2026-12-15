import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkspace, upsertWorkspace } from '$lib/server/db';

const DEFAULT_ID = 'default';

function isValidWorkspace(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  if (!data.nodes || typeof data.nodes !== 'object') return false;
  if (!Array.isArray(data.rootIds)) return false;
  if (!Array.isArray(data.openTabIds)) return false;
  return true;
}

export const GET: RequestHandler = async ({ url }) => {
  const id = url.searchParams.get('id') || DEFAULT_ID;
  try {
    const data = await getWorkspace(id);
    return json({ workspace: data });
  } catch (e: any) {
    console.error('workspace GET error', e);
    return json({ error: 'Failed to load workspace' }, { status: 500 });
  }
};

export const PUT: RequestHandler = async ({ request, url }) => {
  const id = url.searchParams.get('id') || DEFAULT_ID;
  try {
    const body = await request.json();
    const workspace = body?.workspace ?? body;
    if (!isValidWorkspace(workspace)) {
      return json({ error: 'Invalid workspace payload' }, { status: 400 });
    }
    await upsertWorkspace(id, workspace);
    return json({ ok: true });
  } catch (e: any) {
    console.error('workspace PUT error', e);
    return json({ error: 'Failed to save workspace' }, { status: 500 });
  }
};
