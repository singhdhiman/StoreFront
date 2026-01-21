// Setup helper - creates demo data for first-time users

import {
  tenantStorage,
  storeStorage,
  themeStorage,
  pageStorage,
  mappingStorage,
} from './storage';
import type { BlockSchema } from '@/types';

export function hasSetupData(): boolean {
  // Only check in browser
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    return (
      tenantStorage.getAll().length > 0 &&
      storeStorage.getAll().length > 0 &&
      themeStorage.getAll().length > 0 &&
      pageStorage.getAll().length > 0
    );
  } catch (error) {
    console.error('Error checking setup data:', error);
    return false;
  }
}

export function createDemoData(): void {
  // Only run in browser
  if (typeof window === 'undefined') {
    return;
  }

  try {
    // Check if data already exists
    if (hasSetupData()) {
      return;
    }
  } catch (error) {
    console.error('Error checking for existing data:', error);
    return;
  }

  try {
    // Create demo tenant
  const tenant = tenantStorage.create({
    id: 't_demo',
    name: 'Demo Store',
    domain: 'demo.localhost',
  });

  // Create demo store
  const store = storeStorage.create({
    id: 's_demo_main',
    tenantId: tenant.id,
    name: 'Main Store',
  });

  // Create domain mapping
  mappingStorage.create({
    domain: 'localhost',
    tenantId: tenant.id,
    storeId: store.id,
  });

  // Create demo theme
  const theme = themeStorage.create({
    id: 'theme_demo',
    tenantId: tenant.id,
    storeId: store.id,
    name: 'Default Theme',
    versionId: 'v1',
    tokens: {
      'color.primary': '#000000',
      'color.secondary': '#666666',
      'font.body': 'Inter, sans-serif',
      'font.heading': 'Inter, sans-serif',
      'radius.md': '8px',
      'radius.sm': '4px',
    },
    variants: {},
    isActive: true,
  });

  // Create demo homepage
  const homepageRoot: BlockSchema = {
    type: 'core.section',
    props: {
      padding: '2rem',
    },
    children: [
      {
        type: 'core.hero',
        props: {
          title: 'Welcome to Your Storefront',
          subtitle: 'This is a demo page. Edit it in the admin panel!',
          ctaText: 'Shop Now',
          ctaLink: '/collections',
        },
      },
      {
        type: 'core.text',
        props: {
          content: '<p>This is a sample text block. You can edit this page structure in the admin panel.</p>',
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
    id: 'page_home',
    tenantId: tenant.id,
    storeId: store.id,
    name: 'Homepage',
    route: '/',
    pageVersionId: 'v1',
    root: homepageRoot,
    tags: ['homepage'],
    isPublished: true,
  });

  // Create a collections page
  const collectionsRoot: BlockSchema = {
    type: 'core.section',
    props: {
      padding: '2rem',
    },
    children: [
      {
        type: 'core.hero',
        props: {
          title: 'Collections',
          subtitle: 'Browse our product collections',
        },
      },
      {
        type: 'commerce.productGrid',
        props: {
          columns: 4,
        },
      },
    ],
  };

  pageStorage.create({
    id: 'page_collections',
    tenantId: tenant.id,
    storeId: store.id,
    name: 'Collections',
    route: '/collections',
    pageVersionId: 'v1',
    root: collectionsRoot,
    tags: ['collections'],
    isPublished: true,
    });
  } catch (error) {
    console.error('Error creating demo data:', error);
    // Don't throw - allow app to continue even if demo data creation fails
  }
}
