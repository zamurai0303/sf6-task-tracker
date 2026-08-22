import type { User } from '@supabase/supabase-js';
import { supabase } from '../supabase';

interface Props {
  user: User | null;
}

async function signIn() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.href },
  });
}

async function signOut() {
  await supabase.auth.signOut();
}

export function AccountButton({ user }: Props) {
  if (!user) {
    return (
      <button type="button" className="account-btn" onClick={signIn}>
        ログイン
      </button>
    );
  }

  const avatar = user.user_metadata?.avatar_url as string | undefined;
  const name = (user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email ?? '?') as string;

  return (
    <button
      type="button"
      className="account-btn account-btn-signed-in"
      onClick={signOut}
      aria-label={`${name} としてログイン中(タップでログアウト)`}
      title={`${name} としてログイン中(タップでログアウト)`}
    >
      {avatar ? (
        <img src={avatar} alt="" className="account-avatar" referrerPolicy="no-referrer" />
      ) : (
        <span className="account-avatar-fallback">{name[0]}</span>
      )}
    </button>
  );
}
