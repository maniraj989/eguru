import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && data?.user) {
      // Fetch profile to check onboarding status and role
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      
      const role = profile?.role || 'student';
      const isOnboarded = profile?.is_onboarded || false;

      // If student and not onboarded, redirect to onboarding page
      if (role === 'student' && !isOnboarded) {
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      // Otherwise redirect to respective role dashboard
      if (role === 'teacher') {
        return NextResponse.redirect(`${origin}/teacher`);
      } else if (role === 'admin') {
        return NextResponse.redirect(`${origin}/admin`);
      }
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // If OAuth exchange fails, redirect back to login
  return NextResponse.redirect(`${origin}/login?error=OAuth exchange failed`);
}
