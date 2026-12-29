import type { Metadata, Viewport } from 'next';
import { cssVariables } from '@budgetly/core/tokens';
import { AppShell } from '@/components/AppShell';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Budgetly', template: '%s · Budgetly' },
  description: 'Track income and expenses, set monthly budgets and reach savings goals. English and Arabic.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6F7F9' },
    { media: '(prefers-color-scheme: dark)', color: '#0C1117' },
  ],
};

/** Theme tokens come from the shared core, so web and mobile can't drift. */
const tokens = `:root,[data-theme='light']{${cssVariables('light')}}[data-theme='dark']{${cssVariables('dark')}}`;

/**
 * Runs before paint: applies the saved language, direction and theme so an Arabic or dark-mode user
 * never sees a flash of the wrong layout. Mirrors `applyDocumentSettings` in Providers.
 */
const init = `(function(){try{var s=(JSON.parse(localStorage.getItem('budgetly')||'{}').state||{}).settings||{};
var l=s.locale||(navigator.language&&navigator.language.toLowerCase().indexOf('ar')===0?'ar':'en');
var t=s.theme==='light'||s.theme==='dark'?s.theme:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
var d=document.documentElement;d.lang=l;d.dir=l==='ar'?'rtl':'ltr';d.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: tokens }} />
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
