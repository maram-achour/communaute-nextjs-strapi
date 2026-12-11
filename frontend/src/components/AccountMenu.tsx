'use client';

import { useActionState, useEffect, useRef } from 'react';
import { loginAction, logoutAction, type FormState } from '@/app/actions';
import { Avatar } from './Avatar';

const DEMO_USERS = ['marie.l', 'thomas.b', 'sophie.d', 'karim.m', 'redaction'];

export function AccountMenu({ username }: { username: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => { if (state.ok) ref.current?.removeAttribute('open'); }, [state.ok]);

  if (username) {
    return (
      <form action={logoutAction} className="flex items-center gap-2">
        <Avatar name={username} size="sm" />
        <span className="hidden text-sm font-semibold sm:inline">{username}</span>
        <button className="btn btn-secondary !h-8" type="submit">Déconnexion</button>
      </form>
    );
  }

  return (
    <details ref={ref} className="relative">
      <summary className="btn btn-secondary cursor-pointer list-none">Se connecter</summary>
      <form action={action} className="card absolute right-0 mt-2 w-72 space-y-3 p-4">
        <p className="text-xs text-ink-3">Compte de démonstration — mot de passe : <code className="font-semibold">Demo1234!</code></p>
        <label className="block text-sm font-medium">Utilisateur
          <select name="identifier" className="field mt-1" defaultValue={DEMO_USERS[0]}>
            {DEMO_USERS.map((u) => <option key={u}>{u}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">Mot de passe
          <input name="password" type="password" defaultValue="Demo1234!" className="field mt-1" autoComplete="current-password" />
        </label>
        {state.errors?.form && <p role="alert" className="text-sm text-brand">{state.errors.form}</p>}
        <button className="btn btn-primary w-full" disabled={pending}>{pending ? 'Connexion…' : 'Se connecter'}</button>
      </form>
    </details>
  );
}
