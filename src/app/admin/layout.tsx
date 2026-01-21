import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Storefront Admin</h1>
        <nav className="admin-nav">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/tenants">Tenants</Link>
          <Link href="/admin/stores">Stores</Link>
          <Link href="/admin/pages">Pages</Link>
          <Link href="/admin/themes">Themes</Link>
          <Link href="/admin/plugins">Plugins</Link>
          <Link href="/">Home</Link>
        </nav>
      </header>
      <main className="admin-content">{children}</main>
    </div>
  );
}
