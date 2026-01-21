'use client';

import { useEffect, useState } from 'react';
import { storeStorage, tenantStorage } from '@/lib/storage';
import type { Store } from '@/types';

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [tenants, setTenants] = useState(tenantStorage.getAll());
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    tenantId: '',
    name: '',
  });

  useEffect(() => {
    loadStores();
    setTenants(tenantStorage.getAll());
  }, []);

  function loadStores() {
    setStores(storeStorage.getAll());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    storeStorage.create({
      id: `s_${Date.now()}`,
      tenantId: formData.tenantId,
      name: formData.name,
    });

    setFormData({ tenantId: '', name: '' });
    setShowForm(false);
    loadStores();
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this store?')) {
      storeStorage.delete(id);
      loadStores();
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Stores</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create Store'}
        </button>
      </div>

      {showForm && (
        <div className="admin-card">
          <h2>Create New Store</h2>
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
              <label>Store Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      <div className="admin-card">
        <h2>All Stores</h2>
        <ul className="admin-list">
          {stores.map((store) => {
            const tenant = tenantStorage.getById(store.tenantId);
            return (
              <li key={store.id} className="admin-list-item">
                <div>
                  <strong>{store.name}</strong>
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>
                    Tenant: {tenant?.name || store.tenantId}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a
                    href={`/storefront?tenantId=${store.tenantId}&storeId=${store.id}`}
                    target="_blank"
                    className="btn btn-secondary"
                    style={{ textDecoration: 'none' }}
                  >
                    View Storefront
                  </a>
                  <button
                    onClick={() => handleDelete(store.id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
          {stores.length === 0 && (
            <li className="admin-list-item">No stores yet. Create one to get started.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
