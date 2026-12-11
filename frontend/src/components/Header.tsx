import Link from 'next/link';
import { getSession } from '@/lib/session';
import { AccountMenu } from './AccountMenu';

export async function Header() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 border-b border-black/[.07] bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[62px] max-w-[1260px] items-center gap-5 px-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-xl font-black tracking-tight">Le <span className="text-brand">Revenu</span></span>
          <span className="hidden text-sm font-semibold text-ink-3 sm:inline">Communauté</span>
        </Link>
        <form action="/" role="search" className="ml-auto hidden max-w-sm flex-1 md:block">
          <input name="search" type="search" placeholder="Rechercher une discussion…" className="field h-9 !rounded-full !bg-surface-2" aria-label="Rechercher une discussion" />
        </form>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link href="/discussions/new" className="btn btn-primary">Publier</Link>
          <AccountMenu username={session?.username ?? null} />
        </div>
      </div>
    </header>
  );
}
