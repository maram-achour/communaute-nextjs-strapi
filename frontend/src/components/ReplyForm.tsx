'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createReplyAction, type FormState } from '@/app/actions';

export function ReplyForm({ slug, username }: { slug: string; username: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createReplyAction.bind(null, slug), {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => { if (state.ok) formRef.current?.reset(); }, [state.ok]);

  if (!username) {
    return <div className="card p-5 text-sm text-ink-3">Connectez-vous (bouton en haut à droite) pour répondre à cette discussion.</div>;
  }

  return (
    <form ref={formRef} action={action} className="card space-y-3 p-5" noValidate>
      <label htmlFor="reply-content" className="text-sm font-semibold">Votre réponse</label>
      <textarea
        id="reply-content" name="content" rows={4} required defaultValue={state.values?.content}
        placeholder="Partagez votre expérience…" aria-invalid={!!state.errors?.content}
        className={`field ${state.errors?.content ? 'field-error' : ''}`}
      />
      {state.errors?.content && <p role="alert" className="text-sm text-brand">{state.errors.content}</p>}
      {state.errors?.form && <p role="alert" className="text-sm text-brand">{state.errors.form}</p>}
      {state.ok && <p role="status" className="text-sm text-ok">Réponse publiée.</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Publication…' : 'Publier la réponse'}</button>
    </form>
  );
}
