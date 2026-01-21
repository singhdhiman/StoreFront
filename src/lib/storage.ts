// localStorage data layer for the renderer

import type {
  Tenant,
  Store,
  Page,
  Theme,
  Plugin,
  TenantStoreMapping,
} from '@/types';

const STORAGE_KEYS = {
  TENANTS: 'renderer_tenants',
  STORES: 'renderer_stores',
  PAGES: 'renderer_pages',
  THEMES: 'renderer_themes',
  PLUGINS: 'renderer_plugins',
  MAPPINGS: 'renderer_mappings',
  PRODUCTS: 'renderer_products',
  COLLECTIONS: 'renderer_collections',
} as const;

// Generic storage helpers
function getStorage<T>(key: string, defaultValue: T[]): T[] {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStorage<T>(key: string, value: T[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save to ${key}:`, error);
  }
}

// Tenant operations
export const tenantStorage = {
  getAll: (): Tenant[] => getStorage(STORAGE_KEYS.TENANTS, []),
  getById: (id: string): Tenant | undefined => {
    return tenantStorage.getAll().find((t) => t.id === id);
  },
  create: (tenant: Omit<Tenant, 'createdAt'>): Tenant => {
    const tenants = tenantStorage.getAll();
    const newTenant: Tenant = {
      ...tenant,
      createdAt: new Date().toISOString(),
    };
    tenants.push(newTenant);
    setStorage(STORAGE_KEYS.TENANTS, tenants);
    return newTenant;
  },
  update: (id: string, updates: Partial<Tenant>): Tenant | null => {
    const tenants = tenantStorage.getAll();
    const index = tenants.findIndex((t) => t.id === id);
    if (index === -1) return null;
    tenants[index] = { ...tenants[index], ...updates };
    setStorage(STORAGE_KEYS.TENANTS, tenants);
    return tenants[index];
  },
  delete: (id: string): boolean => {
    const tenants = tenantStorage.getAll().filter((t) => t.id !== id);
    setStorage(STORAGE_KEYS.TENANTS, tenants);
    return true;
  },
};

// Store operations
export const storeStorage = {
  getAll: (): Store[] => getStorage(STORAGE_KEYS.STORES, []),
  getByTenant: (tenantId: string): Store[] => {
    return storeStorage.getAll().filter((s) => s.tenantId === tenantId);
  },
  getById: (id: string): Store | undefined => {
    return storeStorage.getAll().find((s) => s.id === id);
  },
  create: (store: Omit<Store, 'createdAt'>): Store => {
    const stores = storeStorage.getAll();
    const newStore: Store = {
      ...store,
      createdAt: new Date().toISOString(),
    };
    stores.push(newStore);
    setStorage(STORAGE_KEYS.STORES, stores);
    return newStore;
  },
  update: (id: string, updates: Partial<Store>): Store | null => {
    const stores = storeStorage.getAll();
    const index = stores.findIndex((s) => s.id === id);
    if (index === -1) return null;
    stores[index] = { ...stores[index], ...updates };
    setStorage(STORAGE_KEYS.STORES, stores);
    return stores[index];
  },
  delete: (id: string): boolean => {
    const stores = storeStorage.getAll().filter((s) => s.id !== id);
    setStorage(STORAGE_KEYS.STORES, stores);
    return true;
  },
};

// Page operations
export const pageStorage = {
  getAll: (): Page[] => getStorage(STORAGE_KEYS.PAGES, []),
  getByTenantStore: (tenantId: string, storeId: string): Page[] => {
    return pageStorage
      .getAll()
      .filter((p) => p.tenantId === tenantId && p.storeId === storeId);
  },
  getById: (id: string): Page | undefined => {
    return pageStorage.getAll().find((p) => p.id === id);
  },
  getByRoute: (
    tenantId: string,
    storeId: string,
    route: string
  ): Page | undefined => {
    return pageStorage
      .getAll()
      .find(
        (p) =>
          p.tenantId === tenantId &&
          p.storeId === storeId &&
          p.route === route &&
          p.isPublished
      );
  },
  create: (page: Omit<Page, 'createdAt' | 'updatedAt'>): Page => {
    const pages = pageStorage.getAll();
    const now = new Date().toISOString();
    const newPage: Page = {
      ...page,
      createdAt: now,
      updatedAt: now,
    };
    pages.push(newPage);
    setStorage(STORAGE_KEYS.PAGES, pages);
    return newPage;
  },
  update: (id: string, updates: Partial<Page>): Page | null => {
    const pages = pageStorage.getAll();
    const index = pages.findIndex((p) => p.id === id);
    if (index === -1) return null;
    pages[index] = {
      ...pages[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setStorage(STORAGE_KEYS.PAGES, pages);
    return pages[index];
  },
  delete: (id: string): boolean => {
    const pages = pageStorage.getAll().filter((p) => p.id !== id);
    setStorage(STORAGE_KEYS.PAGES, pages);
    return true;
  },
};

// Theme operations
export const themeStorage = {
  getAll: (): Theme[] => getStorage(STORAGE_KEYS.THEMES, []),
  getByTenantStore: (tenantId: string, storeId: string): Theme[] => {
    return themeStorage
      .getAll()
      .filter((t) => t.tenantId === tenantId && t.storeId === storeId);
  },
  getActive: (tenantId: string, storeId: string): Theme | undefined => {
    return themeStorage
      .getByTenantStore(tenantId, storeId)
      .find((t) => t.isActive);
  },
  getById: (id: string): Theme | undefined => {
    return themeStorage.getAll().find((t) => t.id === id);
  },
  create: (theme: Omit<Theme, 'createdAt'>): Theme => {
    const themes = themeStorage.getAll();
    // Deactivate other themes for this store
    themes.forEach((t) => {
      if (
        t.tenantId === theme.tenantId &&
        t.storeId === theme.storeId &&
        theme.isActive
      ) {
        t.isActive = false;
      }
    });
    const newTheme: Theme = {
      ...theme,
      createdAt: new Date().toISOString(),
    };
    themes.push(newTheme);
    setStorage(STORAGE_KEYS.THEMES, themes);
    return newTheme;
  },
  update: (id: string, updates: Partial<Theme>): Theme | null => {
    const themes = themeStorage.getAll();
    const index = themes.findIndex((t) => t.id === id);
    if (index === -1) return null;
    // Handle activation
    if (updates.isActive) {
      themes.forEach((t) => {
        if (
          t.tenantId === themes[index].tenantId &&
          t.storeId === themes[index].storeId &&
          t.id !== id
        ) {
          t.isActive = false;
        }
      });
    }
    themes[index] = { ...themes[index], ...updates };
    setStorage(STORAGE_KEYS.THEMES, themes);
    return themes[index];
  },
  delete: (id: string): boolean => {
    const themes = themeStorage.getAll().filter((t) => t.id !== id);
    setStorage(STORAGE_KEYS.THEMES, themes);
    return true;
  },
};

// Plugin operations
export const pluginStorage = {
  getAll: (): Plugin[] => getStorage(STORAGE_KEYS.PLUGINS, []),
  getEnabled: (tenantId: string, storeId: string): Plugin[] => {
    // For now, return all plugins. In real system, this would check tenant/store settings
    return pluginStorage.getAll();
  },
  getById: (id: string): Plugin | undefined => {
    return pluginStorage.getAll().find((p) => p.id === id);
  },
  create: (plugin: Plugin): Plugin => {
    const plugins = pluginStorage.getAll();
    plugins.push(plugin);
    setStorage(STORAGE_KEYS.PLUGINS, plugins);
    return plugin;
  },
};

// Domain mapping operations
export const mappingStorage = {
  getAll: (): TenantStoreMapping[] => getStorage(STORAGE_KEYS.MAPPINGS, []),
  getByDomain: (domain: string): TenantStoreMapping | undefined => {
    return mappingStorage.getAll().find((m) => m.domain === domain);
  },
  create: (mapping: TenantStoreMapping): TenantStoreMapping => {
    const mappings = mappingStorage.getAll();
    mappings.push(mapping);
    setStorage(STORAGE_KEYS.MAPPINGS, mappings);
    return mapping;
  },
  delete: (domain: string): boolean => {
    const mappings = mappingStorage.getAll().filter((m) => m.domain !== domain);
    setStorage(STORAGE_KEYS.MAPPINGS, mappings);
    return true;
  },
};

// Mock product/collection data
export const mockDataStorage = {
  getProducts: () => {
    return getStorage(STORAGE_KEYS.PRODUCTS, [
      {
        id: 'p1',
        title: 'Blue Jeans',
        price: 79.99,
        image: 'https://via.placeholder.com/300x400?text=Jeans',
        handle: 'blue-jeans',
      },
      {
        id: 'p2',
        title: 'White T-Shirt',
        price: 29.99,
        image: 'https://via.placeholder.com/300x400?text=T-Shirt',
        handle: 'white-tshirt',
      },
      {
        id: 'p3',
        title: 'Winter Jacket',
        price: 149.99,
        image: 'https://via.placeholder.com/300x400?text=Jacket',
        handle: 'winter-jacket',
      },
    ]);
  },
  getCollections: () => {
    return getStorage(STORAGE_KEYS.COLLECTIONS, [
      {
        id: 'jeans',
        handle: 'jeans',
        title: 'Jeans Collection',
        productIds: ['p1'],
      },
      {
        id: 'winter',
        handle: 'winter',
        title: 'Winter Collection',
        productIds: ['p3'],
      },
    ]);
  },
};
