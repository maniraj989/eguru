import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { isSupabaseConfigured } from './client';

export async function createClient() {
  const cookieStore = await cookies();

  if (!isSupabaseConfigured()) {
    console.warn(
      'EGURU Server: Supabase credentials are not configured in .env.local. Running in Sandbox / Demo mode.'
    );
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-supabase-project.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-supabase-anon-key',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  );
}
