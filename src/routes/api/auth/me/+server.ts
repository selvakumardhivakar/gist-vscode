import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { SESSION_COOKIE, verifySessionToken } from '$lib/server/auth';

export const GET: RequestHandler = async ({ cookies }) => {
  const session = verifySessionToken(cookies.get(SESSION_COOKIE));
  if (!session) return json({ authenticated: false }, { status: 401 });
  return json({ authenticated: true, user: { email: session.email } });
};
