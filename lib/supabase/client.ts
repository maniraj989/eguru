import { createBrowserClient } from '@supabase/ssr';

export const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    url &&
    key &&
    url !== 'https://your-supabase-project.supabase.co' &&
    key !== 'your-supabase-anon-key'
  );
};

export function createClient() {
  if (!isSupabaseConfigured()) {
    // If not configured, we print a warning. The application UI will handle fallback mock logic
    // so the user can test the platform without database errors.
    console.warn(
      'EGURU: Supabase credentials are not configured in .env.local. Running in Sandbox / Demo mode.'
    );
  }
  
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-supabase-project.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-supabase-anon-key'
  );
}
