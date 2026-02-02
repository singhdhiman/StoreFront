'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { pageStorage, tenantStorage, storeStorage } from '@/lib/storage';
import type { Page, BlockSchema } from '@/types';

export default function PagesPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [tenants, setTenants] = useState(tenantStorage.getAll());
  const [stores, setStores] = useState(storeStorage.getAll());
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    tenantId: '',
    storeId: '',
    name: '',
    route: '/',
    isPublished: false,
  });

  useEffect(() => {
    loadPages();
    setTenants(tenantStorage.getAll());
    setStores(storeStorage.getAll());
  }, []);

  function loadPages() {
    setPages(pageStorage.getAll());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Create a simple default page structure with sample data
    const defaultRoot: BlockSchema = {
      type: 'core.section',
      props: {
        padding: '2rem',
        backgroundColor: '#ffffff',
      },
      children: [
        {
          type: 'core.hero',
          props: {
            title: 'Welcome to Your Store',
            subtitle: 'This is your new page. Edit it to customize!',
            imageUrl: 'https://via.placeholder.com/1200x600?text=Hero+Image',
            ctaText: 'Shop Now',
            ctaLink: '/collections',
          },
        },
        {
          type: 'core.spacer',
          props: {
            height: '2rem',
          },
        },
        {
          type: 'core.heading',
          props: {
            text: 'Featured Products',
            level: 2,
            align: 'center',
          },
        },
        {
          type: 'core.text',
          props: {
            content: '<p>Check out our amazing collection of products below.</p>',
            align: 'center',
          },
        },
        {
          type: 'commerce.productGrid',
          props: {
            collectionHandle: 'winter',
            columns: 3,
          },
        },
      ],
    };

    pageStorage.create({
      id: `page_${Date.now()}`,
      tenantId: formData.tenantId,
      storeId: formData.storeId,
      name: formData.name,
      route: formData.route,
      pageVersionId: `v1`,
      root: defaultRoot,
      tags: [],
      isPublished: formData.isPublished,
    });

    setFormData({
      tenantId: '',
      storeId: '',
      name: '',
      route: '/',
      isPublished: false,
    });
    setShowForm(false);
    loadPages();
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this page?')) {
      pageStorage.delete(id);
      loadPages();
    }
  }

  function handleTogglePublish(id: string, currentStatus: boolean) {
    pageStorage.update(id, { isPublished: !currentStatus });
    loadPages();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Pages</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create Page'}
        </button>
      </div>

      {showForm && (
        <div className="admin-card">
          <h2>Create New Page</h2>
          <form onSubmit={handleSubmit} className="admin-form">
            <div>
              <label>Tenant</label>
              <select
                value={formData.tenantId}
                onChange={(e) => setFormData({ ...formData, tenantId: e.target.value })}
                required
              >
                <option value="">Select a tenant</option>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Store</label>
              <select
                value={formData.storeId}
                onChange={(e) => setFormData({ ...formData, storeId: e.target.value })}
                required
              >
                <option value="">Select a store</option>
                {stores
                  .filter((s) => s.tenantId === formData.tenantId)
                  .map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label>Page Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Route</label>
              <input
                type="text"
                value={formData.route}
                onChange={(e) => setFormData({ ...formData, route: e.target.value })}
                placeholder="/collections/winter"
                required
              />
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                />
                Publish immediately
              </label>
            </div>
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      <div className="admin-card">
        <h2>All Pages</h2>
        <ul className="admin-list">
          {pages.map((page) => {
            const tenant = tenantStorage.getById(page.tenantId);
            const store = storeStorage.getById(page.storeId);
            return (
              <li key={page.id} className="admin-list-item">
                <div>
                  <strong>{page.name}</strong>
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>
                    {tenant?.name} / {store?.name} • Route: {page.route} {page.isPublished && '• Published'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {page.isPublished && (
                    <a
                      href={`/storefront${page.route}?tenantId=${page.tenantId}&storeId=${page.storeId}`}
                      target="_blank"
                      className="btn btn-primary"
                      style={{ textDecoration: 'none' }}
                    >
                      View
                    </a>
                  )}
                  <Link
                    href={`/admin/pages/${page.id}`}
                    className="btn btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleTogglePublish(page.id, page.isPublished)}
                    className="btn btn-secondary"
                  >
                    {page.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(page.id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
          {pages.length === 0 && (
            <li className="admin-list-item">No pages yet. Create one to get started.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
