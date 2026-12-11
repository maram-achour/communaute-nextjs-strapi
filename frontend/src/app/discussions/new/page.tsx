import type { Metadata } from 'next';
import { DiscussionForm } from '@/components/DiscussionForm';
import { getSession } from '@/lib/session';
import { api } from '@/lib/strapi';

export const metadata: Metadata = { title: 'Nouvelle discussion' };

export default async function NewDiscussionPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, session, categories] = await Promise.all([searchParams, getSession(), api.getCategories()]);

  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      <h1 className="font-display text-[28px] font-bold tracking-tight">Nouvelle discussion</h1>
      {!session && (
        <p role="status" className="rounded-[10px] bg-brand-soft p-3 text-sm text-brand">
          Vous devez être connecté pour publier : utilisez « Se connecter » en haut à droite (comptes de démonstration).
        </p>
      )}
      <DiscussionForm categories={categories} defaultCategory={category} />
    </div>
  );
}
