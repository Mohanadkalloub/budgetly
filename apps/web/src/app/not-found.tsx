import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ padding: '48px 0', textAlign: 'center' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>404</h1>
      <Link href="/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
        Budgetly
      </Link>
    </div>
  );
}
