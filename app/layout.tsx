import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Live Vote', description: 'Vote live simple sur Vercel' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="fr"><body>{children}</body></html>; }
