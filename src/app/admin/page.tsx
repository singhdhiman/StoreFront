'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { tenantStorage, storeStorage, pageStorage, themeStorage } from '@/lib/storage';
import { createDemoData, hasSetupData } from '@/lib/setup';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    tenants: 0,
    stores: 0,
    pages: 0,
    themes: 0,
  });
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    // Auto-create demo data if needed
    if (!hasSetupData()) {
      createDemoData();
    }
    setHasData(hasSetupData());
    setStats({
      tenants: tenantStorage.getAll().length,
      stores: storeStorage.getAll().length,
      pages: pageStorage.getAll().length,
      themes: themeStorage.getAll().length,
    });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Dashboard</h1>
      
      {!hasData && (
        <div className="admin-card" style={{ background: '#e3f2fd', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Welcome! Demo data created.</h2>
          <p>Demo tenant, store, theme, and pages have been automatically created. You can start editing them or create your own!</p>
          <Link href="/storefront" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
            View Storefront
          </Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="admin-card">
          <h2>{stats.tenants}</h2>
          <p>Tenants</p>
          <Link href="/admin/tenants" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Manage
          </Link>
        </div>
        <div className="admin-card">
          <h2>{stats.stores}</h2>
          <p>Stores</p>
          <Link href="/admin/stores" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Manage
          </Link>
        </div>
        <div className="admin-card">
          <h2>{stats.pages}</h2>
          <p>Pages</p>
          <Link href="/admin/pages" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Manage
          </Link>
        </div>
        <div className="admin-card">
          <h2>{stats.themes}</h2>
          <p>Themes</p>
          <Link href="/admin/themes" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Manage
          </Link>
        </div>
      </div>

      <div className="admin-card">
        <h2 style={{ marginBottom: '1rem' }}>Quick Start Guide</h2>
        <ol style={{ lineHeight: '2', paddingLeft: '1.5rem' }}>
          <li>Create a <strong>Tenant</strong> (organization/company)</li>
          <li>Create a <strong>Store</strong> for that tenant</li>
          <li>Create a <strong>Theme</strong> with design tokens and set it as active</li>
          <li>Create <strong>Pages</strong> with block structures and publish them</li>
          <li>View your storefront at <code>/storefront</code></li>
        </ol>
      </div>
    </div>
  );
}
