'use client';

import { useEffect, useState } from 'react';
import { pluginStorage } from '@/lib/storage';
import type { Plugin } from '@/types';

export default function PluginsPage() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);

  useEffect(() => {
    loadPlugins();
    // Initialize with default plugins if none exist
    if (pluginStorage.getAll().length === 0) {
      pluginStorage.create({
        id: 'reviews',
        name: 'Product Reviews',
        version: '1.2.0',
        allowedBlocks: ['reviews.stars', 'reviews.list'],
        permissions: ['fetch', 'embed'],
      });
      loadPlugins();
    }
  }, []);

  function loadPlugins() {
    setPlugins(pluginStorage.getAll());
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Plugins</h1>
      <div className="admin-card">
        <h2>Installed Plugins</h2>
        <ul className="admin-list">
          {plugins.map((plugin) => (
            <li key={plugin.id} className="admin-list-item">
              <div>
                <strong>{plugin.name}</strong>
                <div style={{ color: '#666', fontSize: '0.9rem' }}>
                  Version: {plugin.version}
                </div>
                <div style={{ color: '#666', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Blocks: {plugin.allowedBlocks.join(', ')}
                </div>
              </div>
            </li>
          ))}
          {plugins.length === 0 && (
            <li className="admin-list-item">No plugins installed.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
