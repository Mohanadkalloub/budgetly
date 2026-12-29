'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType, ReactNode } from 'react';
import { TransactionDialog } from '@/features/TransactionDialog';
import { SampleBanner } from '@/features/SampleBanner';
import { useTransactionEditor } from '@/lib/editor';
import { useT } from '@/lib/store';
import type { MessageKey } from '@budgetly/core';
import { Toast } from './ui/Toast';
import {
  ChartIcon,
  HomeIcon,
  ListIcon,
  LogoMark,
  PlusIcon,
  SettingsIcon,
  TargetIcon,
  WalletIcon,
} from './ui/icons';
import styles from './AppShell.module.css';

const NAV: { href: string; label: MessageKey; icon: ComponentType<{ size?: number }> }[] = [
  { href: '/', label: 'nav.overview', icon: HomeIcon },
  { href: '/transactions', label: 'nav.transactions', icon: ListIcon },
  { href: '/budgets', label: 'nav.budgets', icon: WalletIcon },
  { href: '/goals', label: 'nav.goals', icon: TargetIcon },
  { href: '/reports', label: 'nav.reports', icon: ChartIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const openNew = useTransactionEditor((s) => s.openNew);
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarInner}>
          <Link href="/" className={styles.brand}>
            <LogoMark />
            <span>{t('app.name')}</span>
          </Link>
          <button type="button" className={styles.addButton} onClick={openNew}>
            <PlusIcon size={18} />
            {t('action.addTransaction')}
          </button>
          <nav aria-label={t('app.name')} className={styles.sideNav}>
            {[...NAV, { href: '/settings', label: 'nav.settings' as const, icon: SettingsIcon }].map(
              ({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={styles.sideLink}
                  aria-current={isActive(href) ? 'page' : undefined}
                >
                  <Icon />
                  {t(label)}
                </Link>
              ),
            )}
          </nav>
          <p className={styles.tagline}>{t('app.tagline')}</p>
        </div>
      </aside>

      <header className={styles.topBar}>
        <Link href="/" className={styles.brand}>
          <LogoMark size={26} />
          <span>{t('app.name')}</span>
        </Link>
        <Link
          href="/settings"
          className={styles.topIcon}
          aria-label={t('nav.settings')}
          aria-current={isActive('/settings') ? 'page' : undefined}
        >
          <SettingsIcon />
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>
          <SampleBanner />
          {children}
        </div>
      </main>

      <nav className={styles.tabBar} aria-label={t('app.name')}>
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={styles.tab}
            aria-current={isActive(href) ? 'page' : undefined}
          >
            <Icon size={22} />
            <span>{t(label)}</span>
          </Link>
        ))}
      </nav>
      <button type="button" className={styles.fab} onClick={openNew} aria-label={t('action.addTransaction')}>
        <PlusIcon size={26} />
      </button>

      <TransactionDialog />
      <Toast />
    </div>
  );
}

export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className={styles.pageHeader}>
      <h1 className={styles.pageTitle}>{title}</h1>
      {actions && <div className={styles.pageActions}>{actions}</div>}
    </div>
  );
}
