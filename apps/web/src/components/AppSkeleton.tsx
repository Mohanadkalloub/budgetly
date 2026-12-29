import { Skeleton } from './ui/primitives';
import styles from './AppShell.module.css';

/** Shown for the first frame, before saved data (and the language) is read from storage. */
export function AppSkeleton() {
  return (
    <div className={styles.shell} aria-busy="true">
      <aside className={styles.sidebar}>
        <div className={styles.sidebarInner}>
          <Skeleton height={32} width={140} />
        </div>
      </aside>
      <main className={styles.main}>
        <div className={styles.content}>
          <Skeleton height={36} width={220} />
          <div
            style={{
              display: 'grid',
              gap: 16,
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              marginTop: 24,
            }}
          >
            <Skeleton height={120} radius={16} />
            <Skeleton height={120} radius={16} />
            <Skeleton height={120} radius={16} />
          </div>
          <div style={{ marginTop: 16 }}>
            <Skeleton height={320} radius={16} />
          </div>
        </div>
      </main>
    </div>
  );
}
