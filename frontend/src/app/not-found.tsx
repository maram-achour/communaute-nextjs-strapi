import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <h1 className="font-display text-xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-sm text-ink-3">Cette discussion n’existe pas ou a été supprimée.</p>
      <Link href="/" className="btn btn-primary mt-4">Retour à la communauté</Link>
    </div>
  );
}
