import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { LockKeyhole, ArrowRight } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAccount } from '@/components/account-context';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Owner Sign In — Misgnab Gebru' },
    { name: 'description', content: 'Private owner access to Misgnab Gebru’s portfolio.' },
    { property: 'og:title', content: 'Owner Sign In — Misgnab Gebru' },
    { property: 'og:description', content: 'Private portfolio management sign-in.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: AuthPage,
});
function AuthPage() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { if (!loading && user) void navigate({ to: '/manage-projects', replace: true }); }, [loading, user, navigate]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setFeedback('');
    try {
      const address = email.trim();
      if (mode === 'forgot') {
        const result = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setFeedback('If an account exists, a password-reset link will arrive in your email.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (result.error) throw result.error;
        setFeedback('Check your email and confirm your account before signing in.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email: address, password });
        if (result.error) throw result.error;
        await navigate({ to: '/manage-projects', replace: true });
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setError('');
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: '/manage-projects', replace: true });
    } catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed.'); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-md px-4 py-16 sm:py-20">
    <LockKeyhole className="mb-5 size-8 text-primary" />
    <p className="font-mono text-xs text-primary">PRIVATE / OWNER ACCESS</p>
    <h1 className="mt-3 text-3xl font-bold">{mode === 'signup' ? 'Set up your account' : mode === 'forgot' ? 'Reset your password' : 'Welcome back, Misgnab'}</h1>
    <p className="mt-3 text-sm text-muted-foreground">Only your verified gebrumisgna@gmail.com account can manage projects.</p>
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div><label htmlFor="owner-email" className="mb-2 block text-sm">Email</label><Input id="owner-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></div>
      {mode !== 'forgot' && <div><label htmlFor="owner-password" className="mb-2 block text-sm">Password</label><Input id="owner-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></div>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {feedback && <p role="status" className="text-sm text-primary">{feedback}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create owner account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}<ArrowRight /></Button>
    </form>
    {mode === 'signin' && <div className="mt-6 space-y-3">
      <Button variant="outline" className="google-sign-in w-full" disabled={busy} onClick={() => void social('google')}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
        Continue with Google
      </Button>
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => void social('lovable')}><LovableMark />Continue with Lovable</Button>
    </div>}
    <div className="mt-5 flex flex-wrap justify-between gap-2">
      <Button variant="link" className="px-0" disabled={busy} onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setFeedback(''); }}>{mode === 'signin' ? 'Set up owner account' : 'Back to sign in'}</Button>
      {mode === 'signin' && <Button variant="link" className="px-0" disabled={busy} onClick={() => { setMode('forgot'); setError(''); setFeedback(''); }}>Forgot password?</Button>}
    </div>
  </section>;
}
