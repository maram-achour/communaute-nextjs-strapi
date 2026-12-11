import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { CategoryTag, TypeTag } from '@/components/CategoryTag';
import { ReplyForm } from '@/components/ReplyForm';
import { ReplyList } from '@/components/ReplyList';
import { formatFullDate, pluralReplies } from '@/lib/format';
import { getSession } from '@/lib/session';
import { api, StrapiError } from '@/lib/strapi';

type Params = Promise<{ slug: string }>;

async function load(slug: string) {
  try {
    return await api.getDiscussion(slug);
  } catch (e) {
    if (e instanceof StrapiError && e.status === 404) notFound();
    throw e; // les autres erreurs sont gérées par app/error.tsx
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const d = await api.getDiscussion(slug); // dédupliqué avec load() par le cache fetch
    return { title: d.title, description: d.content.slice(0, 155) };
  } catch {
    return { title: 'Discussion' };
  }
}

export default async function DiscussionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [d, session] = await Promise.all([load(slug), getSession()]);

  return (
    <div className="mx-auto grid max-w-[1000px] gap-6">
      <nav aria-label="Fil d’Ariane" className="text-sm text-ink-3">
        <Link href="/" className="hover:underline">Accueil</Link>
        {d.category && <> › <Link href={`/?category=${d.category.slug}`} className="hover:underline">{d.category.name}</Link></>}
      </nav>

      <article className="card p-6 sm:p-7">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {d.category && <CategoryTag category={d.category} />}
          <TypeTag type={d.type} />
        </div>
        <h1 className="font-display text-[29px] leading-tight font-bold tracking-tight">{d.title}</h1>
        <div className="mt-3 flex items-center gap-2 text-[13px] text-ink-3">
          <Avatar name={d.author.username} size="md" />
          <div><b className="block font-semibold text-ink">{d.author.username}</b><time dateTime={d.createdAt}>{formatFullDate(d.createdAt)}</time></div>
        </div>
        <p className="mt-5 text-[16px] leading-relaxed whitespace-pre-line">{d.content}</p>
      </article>

      <section aria-labelledby="replies-title" className="space-y-3">
        <h2 id="replies-title" className="font-display text-xl font-bold">{pluralReplies(d.repliesCount)}</h2>
        <ReplyList replies={d.replies} />
        <ReplyForm slug={d.slug} username={session?.username ?? null} />
      </section>
    </div>
  );
}
