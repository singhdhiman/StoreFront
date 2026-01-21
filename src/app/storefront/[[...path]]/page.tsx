// Runtime Renderer - Main storefront route
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { renderPage } from '@/lib/renderer';
import {
  mappingStorage,
  pageStorage,
  themeStorage,
  pluginStorage,
  tenantStorage,
  storeStorage,
} from '@/lib/storage';
import { createDemoData } from '@/lib/setup';
import type { RenderContext, Tenant, Store } from '@/types';

export default function StorefrontPage() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [content, setContent] = useState<React.ReactNode>(null);
  const [theme, setTheme] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string>('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');

  useEffect(() => {
    // Load tenants and stores for selector
    if (typeof window !== 'undefined') {
      setTenants(tenantStorage.getAll());
      setStores(storeStorage.getAll());
    }
  }, []);

  useEffect(() => {
    async function loadPage() {
      try {
        setLoading(true);
        setError(null);

        // Auto-create demo data if nothing exists
        if (typeof window !== 'undefined') {
          createDemoData();
          // Reload tenants/stores after demo data creation
          setTenants(tenantStorage.getAll());
          setStores(storeStorage.getAll());
        }

        // Get tenant/store from URL params or default
        const tenantParam = searchParams.get('tenantId');
        const storeParam = searchParams.get('storeId');
        
        let tenantId: string;
        let storeId: string;
        
        if (tenantParam && storeParam) {
          // Use URL params if provided
          tenantId = tenantParam;
          storeId = storeParam;
          setSelectedTenantId(tenantId);
          setSelectedStoreId(storeId);
        } else {
          // Fallback to domain mapping or first available
          const domain = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
          const mapping = mappingStorage.getByDomain(domain);
          
          if (mapping) {
            tenantId = mapping.tenantId;
            storeId = mapping.storeId;
          } else {
            // Default to first tenant/store if no mapping exists
            const allMappings = mappingStorage.getAll();
            if (allMappings.length === 0) {
              setError('No tenant/store configured. Please create one in the admin panel.');
              setLoading(false);
              return;
            }
            const defaultMapping = allMappings[0];
            tenantId = defaultMapping.tenantId;
            storeId = defaultMapping.storeId;
          }
          setSelectedTenantId(tenantId);
          setSelectedStoreId(storeId);
        }
        
        // Step 2: Resolve page
        const route = pathname === '/storefront' ? '/' : pathname.replace('/storefront', '');
        const page = pageStorage.getByRoute(tenantId, storeId, route);
        
        if (!page) {
          setError(`Page not found for route: ${route}`);
          setLoading(false);
          return;
        }

        // Step 3: Resolve theme
        const resolvedTheme = themeStorage.getActive(tenantId, storeId);
        if (!resolvedTheme) {
          setError('No active theme found');
          setLoading(false);
          return;
        }
        setTheme(resolvedTheme);

        // Step 4: Resolve plugins
        const plugins = pluginStorage.getEnabled(tenantId, storeId);

        // Step 5: Build render context
        const ctx: RenderContext = {
          tenantId,
          storeId,
          route,
          theme: resolvedTheme,
          plugins,
          data: {},
        };

        // Step 6: Render page
        const result = await renderPage(page.root, ctx);
        setContent(result.html);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render page');
        console.error('Render error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [pathname, searchParams]);

  function handleTenantChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newTenantId = e.target.value;
    setSelectedTenantId(newTenantId);
    // Filter stores for selected tenant
    const tenantStores = stores.filter(s => s.tenantId === newTenantId);
    if (tenantStores.length > 0) {
      const newStoreId = tenantStores[0].id;
      setSelectedStoreId(newStoreId);
      router.push(`/storefront?tenantId=${newTenantId}&storeId=${newStoreId}`);
    }
  }

  function handleStoreChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStoreId = e.target.value;
    setSelectedStoreId(newStoreId);
    router.push(`/storefront?tenantId=${selectedTenantId}&storeId=${newStoreId}`);
  }

  if (loading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Setup Required</h2>
        <div style={{ background: '#f5f5f5', padding: '2rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'left' }}>
          <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{error}</p>
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Quick Setup Guide:</h3>
            <ol style={{ lineHeight: '2', paddingLeft: '1.5rem' }}>
              <li>Go to <strong>/admin/tenants</strong> and create a tenant</li>
              <li>Go to <strong>/admin/stores</strong> and create a store for your tenant</li>
              <li>Go to <strong>/admin/themes</strong> and create an active theme</li>
              <li>Go to <strong>/admin/pages</strong> and create a page with route <code>/</code></li>
              <li>Make sure to <strong>publish</strong> the page</li>
            </ol>
          </div>
        </div>
        <a
          href="/admin"
          style={{
            padding: '1rem 2rem',
            background: '#000',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '4px',
            fontWeight: '600',
            display: 'inline-block',
          }}
        >
          Go to Admin Panel
        </a>
      </div>
    );
  }

  // Build CSS variables from theme tokens
  const themeVars: Record<string, string> = {};
  if (theme) {
    Object.entries(theme.tokens).forEach(([key, value]) => {
      const cssVar = `--${key.replace(/\./g, '-')}`;
      themeVars[cssVar] = value as string;
    });
  }

  const currentTenant = tenants.find(t => t.id === selectedTenantId);
  const currentStore = stores.find(s => s.id === selectedStoreId);
  const tenantStores = stores.filter(s => s.tenantId === selectedTenantId);

  return (
    <div
      style={{
        minHeight: '100vh',
        ...themeVars,
      }}
    >
      {/* Tenant/Store Selector */}
      <div style={{
        background: '#f5f5f5',
        padding: '1rem 2rem',
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontWeight: '600' }}>View Storefront:</label>
          <select
            value={selectedTenantId}
            onChange={handleTenantChange}
            style={{
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          >
            <option value="">Select Tenant</option>
            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name}
              </option>
            ))}
          </select>
          {selectedTenantId && (
            <select
              value={selectedStoreId}
              onChange={handleStoreChange}
              style={{
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            >
              <option value="">Select Store</option>
              {tenantStores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          )}
          {currentTenant && currentStore && (
            <span style={{ color: '#666', fontSize: '0.9rem' }}>
              {currentTenant.name} / {currentStore.name}
            </span>
          )}
        </div>
        <Link
          href="/admin"
          style={{
            padding: '0.5rem 1rem',
            background: '#000',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '4px',
            fontSize: '0.9rem',
            fontWeight: '600',
          }}
        >
          Admin Panel
        </Link>
      </div>
      {content}
    </div>
  );
}
