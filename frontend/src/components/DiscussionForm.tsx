'use client';

import { useActionState } from 'react';
import { createDiscussionAction, type FormState } from '@/app/actions';
import { TITLE_MIN_LENGTH } from '@/lib/validation';
import type { Category } from '@/lib/types';

export function DiscussionForm({ categories, defaultCategory }: { categories: Category[]; defaultCategory?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createDiscussionAction, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const cls = (err?: string) => `field mt-1 ${err ? 'field-error' : ''}`;

  return (
    <form action={action} className="card space-y-5 p-6" noValidate>
      <fieldset>
        <legend className="text-sm font-semibold">Type de publication</legend>
        <div className="mt-2 flex gap-3">
          {(['question', 'discussion'] as const).map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
              <input type="radio" name="type" value={t} defaultChecked={(v.type || 'question') === t} className="accent-brand" />
              {t === 'question' ? 'Question' : 'Discussion'}
            </label>
          ))}
        </div>
        {e.type && <p role="alert" className="mt-1 text-sm text-brand">{e.type}</p>}
      </fieldset>

      <label className="block text-sm font-semibold">Catégorie
        <select name="category" className={cls(e.category)} defaultValue={v.category ?? defaultCategory ?? ''} aria-invalid={!!e.category}>
          <option value="" disabled>Choisir un espace…</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        {e.category && <span role="alert" className="mt-1 block text-sm font-normal text-brand">{e.category}</span>}
      </label>

      <label className="block text-sm font-semibold">Titre
        <input name="title" defaultValue={v.title} maxLength={200} className={cls(e.title)} aria-invalid={!!e.title}
          placeholder="Ex. : PEA ou compte-titres pour débuter ?" />
        <span className="mt-1 block text-xs font-normal text-ink-3">{TITLE_MIN_LENGTH} caractères minimum</span>
        {e.title && <span role="alert" className="block text-sm font-normal text-brand">{e.title}</span>}
      </label>

      <label className="block text-sm font-semibold">Contenu
        <textarea name="content" rows={8} defaultValue={v.content} className={cls(e.content)} aria-invalid={!!e.content}
          placeholder="Détaillez votre situation ou votre question…" />
        {e.content && <span role="alert" className="mt-1 block text-sm font-normal text-brand">{e.content}</span>}
      </label>

      {e.form && <p role="alert" className="rounded-[10px] bg-brand-soft p-3 text-sm text-brand">{e.form}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Publication…' : 'Publier'}</button>
    </form>
  );
}
