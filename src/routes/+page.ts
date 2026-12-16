import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = async ({ fetch }) => {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (!res.ok) {
      throw redirect(302, '/login');
    }
    const data = await res.json();
    return { user: data.user };
  } catch (e) {
    // rethrow redirects
    if (e && typeof e === 'object' && 'status' in e && (e as any).status === 302) throw e;
    throw redirect(302, '/login');
  }
};
