import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAccount } from '@/components/account-context';
export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [{ title: 'Reset Owner Password — Misgnab Gebru' }, { name: 'description', content: 'Reset your private portfolio owner password.' }, { property: 'og:title', content: 'Reset Owner Password — Misgnab Gebru' }, { property: 'og:description', content: 'Secure password recovery for portfolio management.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const { user, recovery } = useAccount();
  const [hashRecovery, setHashRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { setHashRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery'); }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true); setError('');
    const result = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (result.error) { setError(result.error.message); return; }
    setDone(true);
  }
  return <section className="mx-auto max-w-md px-4 py-20"><h1 className="text-3xl font-bold">Set a new password</h1>
    {done ? <div className="mt-6 space-y-4"><p role="status">Your password has been updated.</p><Button onClick={() => void navigate({ to: '/manage-projects' })}>Manage projects</Button></div> : !user || !(recovery || hashRecovery) ? <div className="mt-6 space-y-4"><p className="text-muted-foreground">Open the password-reset link from your email to continue.</p><Button onClick={() => void navigate({ to: '/auth' })}>Back to sign in</Button></div> : <form onSubmit={submit} className="mt-6 space-y-5">
      <div><label htmlFor="new-password" className="mb-2 block text-sm">New password</label><Input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
      <div><label htmlFor="confirm-password" className="mb-2 block text-sm">Confirm password</label><Input id="confirm-password" type="password" minLength={8} autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></div>
      {error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} type="submit">{busy ? 'Updating…' : 'Update password'}</Button>
    </form>}
  </section>;
}
