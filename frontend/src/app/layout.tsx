import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Header } from '@/components/Header';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['700', '900'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: { default: 'Communauté Le Revenu', template: '%s · Communauté Le Revenu' },
  description: 'Posez vos questions, échangez et partagez votre expérience sur la bourse, l’épargne, l’immobilier et la fiscalité.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen">
        <Header />
        <main className="mx-auto w-full max-w-[1260px] px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
