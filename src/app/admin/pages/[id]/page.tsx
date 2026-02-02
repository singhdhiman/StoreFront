'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { pageStorage } from '@/lib/storage';
import type { Page, BlockSchema } from '@/types';
import '@/lib/blocks'; // Ensure blocks are registered
import { blockRegistry } from '@/lib/blocks/registry';

export default function PageEditor() {
  const params = useParams();
  const router = useRouter();
  const pageId = params.id as string;
  const [page, setPage] = useState<Page | null>(null);
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const loadedPage = pageStorage.getById(pageId);
    if (loadedPage) {
      setPage(loadedPage);
      setJsonText(JSON.stringify(loadedPage.root, null, 2));
    }
  }, [pageId]);

  function handleSave() {
    try {
      const parsed = JSON.parse(jsonText) as BlockSchema;
      
      // Validate the structure
      const validation = blockRegistry.validate(parsed);
      if (!validation.valid) {
        setError(`Validation failed: ${validation.errors.join(', ')}`);
        return;
      }

      if (page) {
        pageStorage.update(page.id, {
          root: parsed,
          pageVersionId: `v${Date.now()}`,
        });
        setError(null);
        alert('Page saved successfully!');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  }

  function getSampleProps(type: string): Record<string, any> {
    const samples: Record<string, Record<string, any>> = {
      'core.hero': {
        title: 'Welcome to Our Store',
        subtitle: 'Discover amazing products and great deals',
        imageUrl: 'https://via.placeholder.com/1200x600?text=Hero+Image',
        ctaText: 'Shop Now',
        ctaLink: '/collections'
      },
      'core.text': {
        content: '<p>This is a sample text block. You can edit this content to add your own text, links, and HTML formatting.</p>',
        align: 'left'
      },
      'core.section': {
        padding: '2rem',
        backgroundColor: '#ffffff'
      },
      'commerce.productGrid': {
        collectionHandle: 'winter',
        columns: 3
      },
      'core.heading': {
        text: 'Section Heading',
        level: 2,
        align: 'left'
      },
      'core.button': {
        text: 'Click Me',
        link: '/collections',
        variant: 'primary',
        size: 'medium'
      },
      'core.image': {
        src: 'https://via.placeholder.com/800x600?text=Image',
        alt: 'Sample Image',
        width: '100%',
        align: 'center'
      },
      'core.spacer': {
        height: '2rem'
      },
      'core.divider': {
        style: 'solid',
        color: '#e0e0e0',
        thickness: '1px'
      },
      'core.columns': {
        columns: 2,
        gap: '2rem'
      }
    };
    return samples[type] || {};
  }

  function addBlock(type: string) {
    try {
      const parsed = JSON.parse(jsonText) as BlockSchema;
      const sampleProps = getSampleProps(type);
      
      const newBlock: BlockSchema = {
        type,
        props: sampleProps,
      };

      if (!parsed.children) {
        parsed.children = [];
      }
      parsed.children.push(newBlock);
      setJsonText(JSON.stringify(parsed, null, 2));
    } catch (err) {
      setError('Failed to add block. Make sure JSON is valid.');
    }
  }

  if (!page) {
    return <div>Loading...</div>;
  }

  const availableBlocks = blockRegistry.getAll();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Edit Page: {page.name}</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setPreview(!preview)}
            className="btn btn-secondary"
          >
            {preview ? 'Edit' : 'Preview'}
          </button>
          <button
            onClick={handleSave}
            className="btn btn-primary"
          >
            Save
          </button>
          <button
            onClick={() => router.push('/admin/pages')}
            className="btn btn-secondary"
          >
            Back
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-card" style={{ background: '#fff3cd', border: '1px solid #ffc107' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {preview ? (
        <div className="admin-card">
          <h2>Preview</h2>
          <div style={{ border: '1px solid #ddd', padding: '2rem', minHeight: '400px' }}>
            <p style={{ color: '#666' }}>Preview will be rendered here. Save and view in storefront.</p>
            <p style={{ color: '#666', marginTop: '1rem' }}>
              Route: <code>{page.route}</code>
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="admin-card">
            <h2>Available Blocks</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              {availableBlocks.map((block) => (
                <button
                  key={block.type}
                  onClick={() => addBlock(block.type)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.9rem' }}
                >
                  {block.name}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <h2>Page Structure (JSON)</h2>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setError(null);
              }}
              style={{
                width: '100%',
                minHeight: '500px',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                padding: '1rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
              <p><strong>Tip:</strong> Edit the JSON structure above. The root block should be a container (e.g., core.section).</p>
              <p><strong>Example structure:</strong></p>
              <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`{
  "type": "core.section",
  "props": { "padding": "2rem" },
  "children": [
    {
      "type": "core.hero",
      "props": {
        "title": "Welcome",
        "subtitle": "This is a hero section"
      }
    },
    {
      "type": "commerce.productGrid",
      "props": {
        "collectionHandle": "winter",
        "columns": 3
      }
    }
  ]
}`}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
