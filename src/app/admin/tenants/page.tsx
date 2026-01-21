'use client';

import { useEffect, useState } from 'react';
import { tenantStorage, mappingStorage } from '@/lib/storage';
import type { Tenant } from '@/types';

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
  });

  useEffect(() => {
    loadTenants();
  }, []);

  function loadTenants() {
    setTenants(tenantStorage.getAll());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const tenant = tenantStorage.create({
      id: `t_${Date.now()}`,
      name: formData.name,
      domain: formData.domain,
    });
    
    // Create default mapping
    mappingStorage.create({
      domain: formData.domain,
      tenantId: tenant.id,
      storeId: `s_${tenant.id}_main`,
    });

    setFormData({ name: '', domain: '' });
    setShowForm(false);
    loadTenants();
  }

  function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this tenant?')) {
      tenantStorage.delete(id);
      loadTenants();
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Tenants</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create Tenant'}
        </button>
      </div>

      {showForm && (
        <div className="admin-card">
          <h2>Create New Tenant</h2>
          <form onSubmit={handleSubmit} className="admin-form">
            <div>
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Domain</label>
              <input
                type="text"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                placeholder="nike-demo.yourplatform.com"
                required
              />
            </div>
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      <div className="admin-card">
        <h2>All Tenants</h2>
        <ul className="admin-list">
          {tenants.map((tenant) => (
            <li key={tenant.id} className="admin-list-item">
              <div>
                <strong>{tenant.name}</strong>
                <div style={{ color: '#666', fontSize: '0.9rem' }}>{tenant.domain}</div>
              </div>
              <button
                onClick={() => handleDelete(tenant.id)}
                className="btn btn-danger"
              >
                Delete
              </button>
            </li>
          ))}
          {tenants.length === 0 && (
            <li className="admin-list-item">No tenants yet. Create one to get started.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
