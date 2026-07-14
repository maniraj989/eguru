import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/auth-context';
import './globals.css';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'EGURU - From Zero To Hero | Nepal\'s Modern Online Learning Platform',
  description: 'Learn BBA, BBS, +2 Management, BBM, BIM, BBA BI, and BBA F online. Interactive live classes, Google Drive notes, and teacher access.',
  keywords: ['online learning nepal', 'BBA notes nepal', 'BBS notes nepal', '+2 management tuition', 'eguru', 'nepal online classes'],
  authors: [{ name: 'EGURU Team' }],
  openGraph: {
    title: 'EGURU - From Zero To Hero',
    description: 'Nepal\'s Modern Online Learning Platform. Live classes, resources, and custom learning paths.',
    url: 'https://eguru.edu.np',
    siteName: 'EGURU',
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const theme = localStorage.getItem('theme');
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (theme === 'dark' || (!theme && prefersDark)) {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                } else {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                }
              })();
            `
          }}
        />
      </head>
      <body className={`${outfit.variable} ${inter.variable} font-sans min-h-full flex flex-col antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
