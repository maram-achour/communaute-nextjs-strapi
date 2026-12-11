'use client';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center" role="alert">
      <h1 className="font-display text-xl font-bold">Une erreur est survenue</h1>
      <p className="mt-2 text-sm text-ink-3">Impossible de charger la communauté pour le moment. Vérifiez que l’API Strapi est démarrée, puis réessayez.</p>
      {error.digest && <p className="mt-1 text-xs text-ink-3">Réf. {error.digest}</p>}
      <button onClick={reset} className="btn btn-primary mt-4">Réessayer</button>
    </div>
  );
}
