'use client';

import { useEffect, useState } from 'react';
import { themeStorage, tenantStorage, storeStorage } from '@/lib/storage';
import type { Theme } from '@/types';

export default function ThemesPage() {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [tenants, setTenants] = useState(tenantStorage.getAll());
  const [stores, setStores] = useState(storeStorage.getAll());
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    tenantId: '',
    storeId: '',
    name: '',
    tokens: '{\n  "color.primary": "#000000",\n  "font.body": "Inter",\n  "radius.md": "8px"\n}',
    isActive: true,
  });

  useEffect(() => {
    loadThemes();
    setTenants(tenantStorage.getAll());
    setStores(storeStorage.getAll());
  }, []);

  function loadThemes() {
    setThemes(themeStorage.getAll());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const tokens = JSON.parse(formData.tokens);
      themeStorage.create({
        id: `theme_${Date.now()}`,
        tenantId: formData.tenantId,
        storeId: formData.storeId,
        name: formData.name,
        versionId: `v1`,
        tokens,
        variants: {},
        isActive: formData.isActive,
      });

      setFormData({
        tenantId: '',
        storeId: '',
        name: '',
        tokens: '{\n  "color.primary": "#000000",\n  "font.body": "Inter",\n  "radius.md": "8px"\n}',
        isActive: true,
      });
      setShowForm(false);
      loadThemes();
    } catch (error) {
      alert('Invalid JSON in tokens field');
    }
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this theme?')) {
      themeStorage.delete(id);
      loadThemes();
    }
  }

  function handleActivate(id: string, tenantId: string, storeId: string) {
    themeStorage.update(id, { isActive: true });
    // Deactivate others
    themes.forEach((t) => {
      if (t.tenantId === tenantId && t.storeId === storeId && t.id !== id) {
        themeStorage.update(t.id, { isActive: false });
      }
    });
    loadThemes();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Themes</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create Theme'}
        </button>
      </div>

      {showForm && (
        <div className="admin-card">
          <h2>Create New Theme</h2>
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
              <label>Theme Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Tokens (JSON)</label>
              <textarea
                value={formData.tokens}
                onChange={(e) => setFormData({ ...formData, tokens: e.target.value })}
                rows={10}
                style={{ fontFamily: 'monospace' }}
                required
              />
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
                Set as active theme
              </label>
            </div>
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      <div className="admin-card">
        <h2>All Themes</h2>
        <ul className="admin-list">
          {themes.map((theme) => {
            const tenant = tenantStorage.getById(theme.tenantId);
            const store = storeStorage.getById(theme.storeId);
            return (
              <li key={theme.id} className="admin-list-item">
                <div>
                  <strong>{theme.name}</strong>
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>
                    {tenant?.name} / {store?.name} {theme.isActive && '• Active'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {!theme.isActive && (
                    <button
                      onClick={() => handleActivate(theme.id, theme.tenantId, theme.storeId)}
                      className="btn btn-secondary"
                    >
                      Activate
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(theme.id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
          {themes.length === 0 && (
            <li className="admin-list-item">No themes yet. Create one to get started.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
