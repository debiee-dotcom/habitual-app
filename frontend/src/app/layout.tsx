import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-dm-sans' });

export const metadata: Metadata = {
  title: 'Habitual - Competitive Habit Tracker',
  description: 'Conquer your habits in a high-stakes, competitive environment.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${dmSans.variable} font-sans bg-[#080808] text-white min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
