'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createDemoData } from '@/lib/setup';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Auto-create demo data on first visit (client-side only)
    try {
      createDemoData();
    } catch (error) {
      console.error('Error creating demo data:', error);
    }
  }, []);

  return (
    <div style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
        Storefront Runtime Renderer
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '3rem' }}>
        Multi-tenant rendering engine for storefronts
      </p>
      
      <div style={{ 
        background: '#f5f5f5', 
        padding: '2rem', 
        borderRadius: '8px', 
        marginBottom: '3rem',
        textAlign: 'left'
      }}>
        <h2 style={{ marginBottom: '1rem' }}>How It Works:</h2>
        <ol style={{ lineHeight: '2', paddingLeft: '1.5rem' }}>
          <li><strong>Admin Panel</strong> - Create tenants, stores, themes, and pages</li>
          <li><strong>Pages</strong> - Build pages using JSON block structures</li>
          <li><strong>Themes</strong> - Apply token-based styling</li>
          <li><strong>Storefront</strong> - View your rendered pages</li>
        </ol>
        <p style={{ marginTop: '1rem', color: '#666' }}>
          <strong>Tip:</strong> Demo data has been auto-created! Click "View Storefront" to see it.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link
          href="/admin"
          style={{
            padding: '1rem 2rem',
            background: '#000',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '4px',
            fontWeight: '600',
          }}
        >
          Go to Admin Panel
        </Link>
        <Link
          href="/storefront"
          style={{
            padding: '1rem 2rem',
            background: '#333',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '4px',
            fontWeight: '600',
          }}
        >
          View Storefront
        </Link>
      </div>
    </div>
  );
}
