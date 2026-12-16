import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { ADMIN_EMAIL, createSessionToken, SESSION_COOKIE, verifyCredentials } from '$lib/server/auth';

export const POST: RequestHandler = async ({ request, cookies }) => {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body?.email || '');
    const password = String(body?.password || '');

    if (!verifyCredentials(email, password)) {
      return json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const token = createSessionToken(ADMIN_EMAIL);
    cookies.set(SESSION_COOKIE, token, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30
    });

    return json({ ok: true, user: { email: ADMIN_EMAIL } });
  } catch (e) {
    console.error('login error', e);
    return json({ error: 'Login failed' }, { status: 500 });
  }
};
