# Complete File Reference Guide

This document explains **every file** in the project - what it does, why it exists, and how it's used.

---

## 📁 Root Configuration Files

### `package.json`
**Purpose:** Node.js project configuration and dependencies

**Why Created:**
- Defines project metadata and scripts
- Lists all npm dependencies needed to run the project

**What It Contains:**
- Project name: `storefront-runtime-renderer`
- Scripts: `dev`, `build`, `start`, `lint`
- Dependencies: Next.js 14, React 18, TypeScript, Zod
- Dev dependencies: Type definitions

**How It's Used:**
- `npm install` reads this to install dependencies
- `npm run dev` executes the dev script
- Defines what packages the project needs

---

### `tsconfig.json`
**Purpose:** TypeScript compiler configuration

**Why Created:**
- Configures TypeScript for Next.js
- Sets up path aliases (`@/*` → `./src/*`)
- Enables strict type checking

**What It Contains:**
- Compiler options (target, lib, module resolution)
- Path mapping: `@/*` points to `./src/*`
- Includes/excludes patterns

**How It's Used:**
- TypeScript compiler reads this for type checking
- Enables `import` from `@/lib/...` instead of relative paths
- IDE uses this for autocomplete and type hints

---

### `next.config.js`
**Purpose:** Next.js framework configuration

**Why Created:**
- Configures Next.js build and runtime behavior
- Sets React strict mode

**What It Contains:**
- `reactStrictMode: true` - Enables React strict mode
- (Removed `experimental.serverActions` - no longer needed in Next.js 14)

**How It's Used:**
- Next.js reads this during build and runtime
- Controls framework behavior

---

### `.gitignore`
**Purpose:** Tells Git which files to ignore

**Why Created:**
- Prevents committing build artifacts, dependencies, and sensitive files

**What It Contains:**
- `node_modules/` - Dependencies
- `.next/` - Build output
- `.env*.local` - Environment files
- `*.tsbuildinfo` - TypeScript build cache

**How It's Used:**
- Git automatically ignores these files when committing
- Keeps repository clean

---

## 📁 Documentation Files

### `README.md`
**Purpose:** Quick start guide and project overview

**Why Created:**
- First file developers see
- Provides quick setup instructions
- Explains basic usage

**What It Contains:**
- Installation steps
- Development commands
- Architecture overview
- Usage examples
- Project structure

**How It's Used:**
- Read by developers starting the project
- Reference for common tasks

---

### `ARCHITECTURE.md`
**Purpose:** Deep technical architecture documentation

**Why Created:**
- Explains how components/blocks work
- Documents SEO status
- Technical deep dive

**What It Contains:**
- Block registration system explanation
- Page configuration structure
- Rendering flow diagrams
- SEO analysis
- Current limitations

**How It's Used:**
- Reference for understanding system internals
- Planning future features

---

### `PROJECT_DOCUMENTATION.md`
**Purpose:** Complete project documentation

**Why Created:**
- Comprehensive guide to everything built
- API reference
- Troubleshooting guide

**What It Contains:**
- What was built (all components)
- Project structure
- Core features
- API reference
- How to use guides
- Future enhancements

**How It's Used:**
- Complete reference for the project
- Onboarding new developers

---

## 📁 Source Code: Types (`src/types/`)

### `src/types/index.ts`
**Purpose:** Central TypeScript type definitions

**Why Created:**
- Single source of truth for all data structures
- Type safety across the entire project
- Prevents type errors

**What It Contains:**
```typescript
- Tenant: Organization/company structure
- Store: Storefront structure
- Page: Page configuration with block tree
- Theme: Design tokens and styling
- Plugin: Plugin metadata
- BlockSchema: Block tree structure (type, props, children)
- RenderContext: Context passed to blocks during rendering
- RenderPlan: Execution plan for rendering
- DataRequirement: What data a block needs
- TenantStoreMapping: Domain → tenant/store mapping
```

**How It's Used:**
- Imported everywhere: `import type { Page } from '@/types'`
- Provides autocomplete and type checking
- Ensures data structures are consistent

**Example Usage:**
```typescript
import type { Page, BlockSchema } from '@/types';
const page: Page = { ... };
```

---

## 📁 Source Code: Storage Layer (`src/lib/`)

### `src/lib/storage.ts`
**Purpose:** localStorage-based data persistence layer

**Why Created:**
- Provides database-like functionality without a backend
- Centralized data access
- CRUD operations for all entities

**What It Contains:**

**Storage Keys:**
- `renderer_tenants` - Tenant data
- `renderer_stores` - Store data
- `renderer_pages` - Page configurations
- `renderer_themes` - Theme data
- `renderer_plugins` - Plugin registry
- `renderer_mappings` - Domain mappings
- `renderer_products` - Mock products
- `renderer_collections` - Mock collections

**Storage Functions:**

1. **Generic Helpers:**
   - `getStorage()` - Read from localStorage
   - `setStorage()` - Write to localStorage

2. **Tenant Storage (`tenantStorage`):**
   - `getAll()` - Get all tenants
   - `getById(id)` - Get tenant by ID
   - `create(tenant)` - Create new tenant
   - `update(id, updates)` - Update tenant
   - `delete(id)` - Delete tenant

3. **Store Storage (`storeStorage`):**
   - `getAll()` - Get all stores
   - `getByTenant(tenantId)` - Get stores for tenant
   - `getById(id)` - Get store by ID
   - `create(store)` - Create new store
   - `update(id, updates)` - Update store
   - `delete(id)` - Delete store

4. **Page Storage (`pageStorage`):**
   - `getAll()` - Get all pages
   - `getByTenantStore(tenantId, storeId)` - Get pages for tenant/store
   - `getByRoute(tenantId, storeId, route)` - Find page by route
   - `getById(id)` - Get page by ID
   - `create(page)` - Create new page
   - `update(id, updates)` - Update page
   - `delete(id)` - Delete page

5. **Theme Storage (`themeStorage`):**
   - `getAll()` - Get all themes
   - `getByTenantStore(tenantId, storeId)` - Get themes for tenant/store
   - `getActive(tenantId, storeId)` - Get active theme
   - `getById(id)` - Get theme by ID
   - `create(theme)` - Create theme (auto-deactivates others)
   - `update(id, updates)` - Update theme
   - `delete(id)` - Delete theme

6. **Plugin Storage (`pluginStorage`):**
   - `getAll()` - Get all plugins
   - `getEnabled(tenantId, storeId)` - Get enabled plugins
   - `getById(id)` - Get plugin by ID
   - `create(plugin)` - Register plugin

7. **Mapping Storage (`mappingStorage`):**
   - `getAll()` - Get all domain mappings
   - `getByDomain(domain)` - Find mapping by domain
   - `create(mapping)` - Create mapping
   - `delete(domain)` - Delete mapping

8. **Mock Data Storage (`mockDataStorage`):**
   - `getProducts()` - Get mock products
   - `getCollections()` - Get mock collections

**How It's Used:**
```typescript
import { pageStorage, tenantStorage } from '@/lib/storage';

// Create a tenant
const tenant = tenantStorage.create({
  id: 't_123',
  name: 'My Store',
  domain: 'mystore.com'
});

// Get a page
const page = pageStorage.getByRoute(tenantId, storeId, '/');
```

**Why This Approach:**
- No backend needed for demo/prototype
- Data persists in browser
- Easy to test and develop
- Can be replaced with real API later

---

### `src/lib/setup.ts`
**Purpose:** Auto-creates demo data for first-time users

**Why Created:**
- Provides instant demo without manual setup
- Better user experience
- Shows system capabilities immediately

**What It Contains:**

**Functions:**

1. **`hasSetupData()`:**
   - Checks if any data exists
   - Returns `true` if tenants/stores/pages/themes exist
   - Browser-only (SSR-safe)

2. **`createDemoData()`:**
   - Creates demo tenant ("Demo Store")
   - Creates demo store ("Main Store")
   - Creates domain mapping (localhost → demo)
   - Creates default theme with tokens
   - Creates homepage with hero, text, product grid blocks
   - Creates collections page
   - Only runs if no data exists
   - Browser-only execution

**How It's Used:**
```typescript
import { createDemoData } from '@/lib/setup';

// Called on homepage and storefront page
useEffect(() => {
  createDemoData(); // Auto-creates if needed
}, []);
```

**Why This Approach:**
- Zero-configuration startup
- Users see working demo immediately
- No manual setup required

---

## 📁 Source Code: Block System (`src/lib/blocks/`)

### `src/lib/blocks/registry.ts`
**Purpose:** Central registry for all blocks

**Why Created:**
- Single source of truth for available blocks
- Enables block lookup and validation
- Extensible system for adding blocks

**What It Contains:**

**BlockDefinition Interface:**
```typescript
interface BlockDefinition {
  type: string;                    // Unique identifier (e.g., "core.hero")
  name: string;                    // Display name
  schema: {                        // Validation schema
    props: Record<string, {
      type: 'string' | 'number' | 'boolean' | 'object' | 'array';
      default?: any;
      required?: boolean;
    }>;
  };
  dataRequirements?: (props, ctx) => DataRequirement[];  // What data needed
  render: (props, ctx) => React.ReactNode;                // Render function
}
```

**BlockRegistry Class:**
- `register(block)` - Register a new block
- `get(type)` - Get block by type
- `getAll()` - Get all registered blocks
- `validate(block)` - Validate block against schema

**Validation Logic:**
- Checks if block type exists
- Validates required props are present
- Recursively validates children
- Returns errors array

**How It's Used:**
```typescript
import { blockRegistry } from '@/lib/blocks/registry';

// Register a block
blockRegistry.register(myBlock);

// Get a block
const block = blockRegistry.get('core.hero');

// Validate a block
const result = blockRegistry.validate(blockSchema);
if (!result.valid) {
  console.error(result.errors);
}
```

**Why This Approach:**
- Decouples block definitions from usage
- Enables runtime block discovery
- Schema validation prevents errors
- Easy to extend with new blocks

---

### `src/lib/blocks/core.tsx`
**Purpose:** Defines all core blocks

**Why Created:**
- Contains default blocks everyone needs
- Hero, text, sections, product grids
- Foundation blocks for building pages

**What It Contains:**

**1. Hero Block (`core.hero`):**
- **Props:** title (required), subtitle, imageUrl, ctaText, ctaLink
- **Renders:** Hero section with title, subtitle, optional image, CTA button
- **Uses:** Theme tokens for styling

**2. Product Grid Block (`commerce.productGrid`):**
- **Props:** collectionHandle, productIds, columns
- **Data Requirements:** Fetches products from catalog service
- **Renders:** Grid of product cards with images, titles, prices
- **Uses:** Data from context (fetched via data orchestration)

**3. Text Block (`core.text`):**
- **Props:** content (required), align
- **Renders:** Rich text content (HTML)
- **Uses:** dangerouslySetInnerHTML for HTML content

**4. Section Block (`core.section`):**
- **Props:** backgroundColor, padding
- **Renders:** Container for other blocks
- **Special:** Handles children rendering

**Block Registration:**
- All blocks registered at module load
- Available immediately after import

**How It's Used:**
```typescript
// Blocks are auto-registered when imported
import '@/lib/blocks'; // or import './blocks/core'

// Now available in registry
const heroBlock = blockRegistry.get('core.hero');
```

**Why These Blocks:**
- Hero: Most common homepage element
- Text: Basic content needs
- Section: Layout/grouping
- Product Grid: E-commerce essential

---

### `src/lib/blocks/index.ts`
**Purpose:** Entry point for block system

**Why Created:**
- Ensures blocks are registered when imported
- Single import point
- Exports registry and types

**What It Contains:**
- Imports `./core` (registers all core blocks)
- Exports `blockRegistry`
- Exports `BlockDefinition` type

**How It's Used:**
```typescript
import '@/lib/blocks'; // Registers all blocks
import { blockRegistry } from '@/lib/blocks';
```

**Why This Approach:**
- Side-effect import registers blocks
- Clean API for consumers
- Easy to extend with more block files

---

## 📁 Source Code: Renderer (`src/lib/`)

### `src/lib/renderer.tsx`
**Purpose:** Core runtime rendering engine

**Why Created:**
- Converts page JSON into rendered HTML
- Orchestrates data fetching
- Manages rendering pipeline

**What It Contains:**

**1. `buildRenderPlan(root, ctx)` Function:**
- **Purpose:** Analyzes block tree, collects data requirements
- **Process:**
  1. Walks block tree recursively
  2. Looks up each block in registry
  3. Collects data requirements from blocks
  4. Extracts cache tags
  5. Returns render plan

**2. `orchestrateData(plan, ctx)` Function:**
- **Purpose:** Batches and fetches all required data
- **Process:**
  1. Aggregates requirements by service
  2. Batches requests per service
  3. Executes parallel fetches
  4. Returns aggregated data

**3. `fetchCatalogData(requirements)` Function:**
- **Purpose:** Fetches product/collection data
- **Process:**
  1. Handles `collectionProducts` requests
  2. Handles `products` requests by IDs
  3. Deduplicates results
  4. Returns products array

**4. `fetchPricingData(requirements)` Function:**
- **Purpose:** Placeholder for pricing service
- **Returns:** Empty pricing data (mock)

**5. `renderBlock(block, ctx)` Function:**
- **Purpose:** Renders a single block recursively
- **Process:**
  1. Looks up block in registry
  2. Validates block schema
  3. Renders children first (if any)
  4. Calls block's render function
  5. Handles section containers specially
  6. Returns React component
  7. Error handling with fallback UI

**6. `renderPage(pageRoot, ctx)` Function:**
- **Purpose:** Main rendering function
- **Process:**
  1. Builds render plan
  2. Orchestrates data fetching
  3. Enhances context with data
  4. Renders root block
  5. Returns HTML, cache tags, revalidate time

**How It's Used:**
```typescript
import { renderPage } from '@/lib/renderer';

const result = await renderPage(page.root, renderContext);
// Returns: { html: ReactElement, cacheTags: string[], revalidate: number }
```

**Why This Architecture:**
- Separates concerns (planning, data, rendering)
- Enables batching and optimization
- Error isolation (one block fails, page still works)
- Cache tagging for invalidation

---

## 📁 Source Code: App Pages (`src/app/`)

### `src/app/layout.tsx`
**Purpose:** Root layout for entire app

**Why Created:**
- Required by Next.js App Router
- Provides HTML structure
- Sets global metadata

**What It Contains:**
- HTML structure (`<html>`, `<body>`)
- Global metadata (title, description)
- Imports global CSS
- Wraps all pages

**How It's Used:**
- Next.js automatically wraps all pages with this
- Provides base HTML structure
- Sets page title/description

**Metadata:**
```typescript
export const metadata: Metadata = {
  title: 'Storefront Runtime Renderer',
  description: 'Multi-tenant storefront rendering engine',
};
```

---

### `src/app/page.tsx`
**Purpose:** Homepage/landing page

**Why Created:**
- First page users see
- Provides navigation
- Auto-creates demo data

**What It Contains:**
- Welcome message
- "How It Works" guide
- Links to Admin and Storefront
- Auto-setup demo data on mount

**How It's Used:**
- Renders at `/` route
- Entry point for the application

---

### `src/app/globals.css`
**Purpose:** Global CSS styles

**Why Created:**
- Styles for all blocks
- Admin UI styles
- Theme variable support
- Responsive layouts

**What It Contains:**

**Block Styles:**
- `.hero` - Hero section styles
- `.product-grid` - Product grid layout
- `.product-card` - Product card styling
- `.text-block` - Text block styles
- `.section-container` - Section container

**Admin Styles:**
- `.admin-container` - Admin layout
- `.admin-card` - Card components
- `.admin-form` - Form styling
- `.admin-list` - List components
- `.btn` - Button styles

**Responsive:**
- Grid layouts
- Flexbox layouts
- Mobile-friendly

**How It's Used:**
- Imported in `layout.tsx`
- Available globally
- Blocks use these classes

---

### `src/app/error.tsx`
**Purpose:** Error boundary for component errors

**Why Created:**
- Required by Next.js for error handling
- Catches React component errors
- Shows user-friendly error messages

**What It Contains:**
- Error display component
- "Try again" button
- Logs errors to console

**How It's Used:**
- Next.js automatically wraps pages
- Catches errors in page components
- Shows fallback UI

---

### `src/app/not-found.tsx`
**Purpose:** 404 page handler

**Why Created:**
- Required by Next.js
- Handles unknown routes
- User-friendly 404 page

**What It Contains:**
- 404 message
- Links to home and admin
- Helpful navigation

**How It's Used:**
- Next.js shows this for unknown routes
- Custom 404 page

---

### `src/app/global-error.tsx`
**Purpose:** Global error handler

**Why Created:**
- Catches errors in root layout
- Last resort error handler
- Prevents white screen of death

**What It Contains:**
- Full HTML structure (layout can't render)
- Error message
- Reset button

**How It's Used:**
- Next.js uses for root-level errors
- Only used if layout fails

---

## 📁 Source Code: Admin Panel (`src/app/admin/`)

### `src/app/admin/layout.tsx`
**Purpose:** Layout wrapper for all admin pages

**Why Created:**
- Shared navigation for admin
- Consistent admin UI
- Navigation menu

**What It Contains:**
- Admin header with title
- Navigation menu (Dashboard, Tenants, Stores, Pages, Themes, Plugins)
- Wraps all admin pages

**How It's Used:**
- Next.js wraps all `/admin/*` routes
- Provides consistent admin UI

---

### `src/app/admin/page.tsx`
**Purpose:** Admin dashboard

**Why Created:**
- Overview of system
- Quick stats
- Navigation hub

**What It Contains:**
- Statistics cards (tenants, stores, pages, themes count)
- Quick links to manage each entity
- Welcome message if demo data created
- Quick start guide

**How It's Used:**
- Renders at `/admin` route
- Entry point for admin panel

---

### `src/app/admin/tenants/page.tsx`
**Purpose:** Tenant management page

**Why Created:**
- Create/manage tenants
- Foundation of multi-tenant system

**What It Contains:**
- Form to create tenant (name, domain)
- List of all tenants
- Delete functionality
- Auto-creates domain mapping

**Key Functions:**
- `loadTenants()` - Loads all tenants
- `handleSubmit()` - Creates tenant + mapping
- `handleDelete()` - Deletes tenant

**How It's Used:**
- Renders at `/admin/tenants`
- First step in setup workflow

---

### `src/app/admin/stores/page.tsx`
**Purpose:** Store management page

**Why Created:**
- Create/manage stores
- Link stores to tenants
- View storefront links

**What It Contains:**
- Form to create store (select tenant, name)
- List of all stores
- "View Storefront" button (opens with tenant/store params)
- Delete functionality

**Key Functions:**
- `loadStores()` - Loads all stores
- `handleSubmit()` - Creates store
- `handleDelete()` - Deletes store

**How It's Used:**
- Renders at `/admin/stores`
- Second step in setup workflow

---

### `src/app/admin/themes/page.tsx`
**Purpose:** Theme management page

**Why Created:**
- Create/manage themes
- Design token management
- Theme activation

**What It Contains:**
- Form to create theme (tenant, store, name, tokens JSON)
- List of all themes
- Activate/deactivate functionality
- Delete functionality

**Key Functions:**
- `loadThemes()` - Loads all themes
- `handleSubmit()` - Creates theme (auto-deactivates others)
- `handleActivate()` - Activates theme
- `handleDelete()` - Deletes theme

**Token Format:**
```json
{
  "color.primary": "#000000",
  "font.body": "Inter, sans-serif",
  "radius.md": "8px"
}
```

**How It's Used:**
- Renders at `/admin/themes`
- Third step in setup workflow

---

### `src/app/admin/pages/page.tsx`
**Purpose:** Page list and creation

**Why Created:**
- List all pages
- Create new pages
- Quick actions (edit, publish, view, delete)

**What It Contains:**
- Form to create page (tenant, store, name, route, publish)
- List of all pages with metadata
- "View" button for published pages
- "Edit" button
- "Publish/Unpublish" toggle
- "Delete" button

**Key Functions:**
- `loadPages()` - Loads all pages
- `handleSubmit()` - Creates page with default structure
- `handleTogglePublish()` - Publishes/unpublishes
- `handleDelete()` - Deletes page

**Default Page Structure:**
- Creates `core.section` with `core.hero` child

**How It's Used:**
- Renders at `/admin/pages`
- Fourth step in setup workflow

---

### `src/app/admin/pages/[id]/page.tsx`
**Purpose:** Page editor

**Why Created:**
- Edit page JSON structure
- Add blocks to pages
- Validate before saving

**What It Contains:**
- JSON textarea editor
- Block insertion buttons
- Preview mode (placeholder)
- Save functionality
- Schema validation

**Key Functions:**
- `handleSave()` - Validates and saves JSON
- `addBlock(type)` - Inserts block into JSON
- Loads page on mount

**Block Buttons:**
- Shows all available blocks
- Clicking adds block to JSON
- User edits props manually

**Validation:**
- Uses `blockRegistry.validate()`
- Shows errors before saving
- Prevents invalid structures

**How It's Used:**
- Renders at `/admin/pages/[id]`
- Where users build page structures

---

### `src/app/admin/plugins/page.tsx`
**Purpose:** Plugin management page

**Why Created:**
- View installed plugins
- Plugin metadata display
- Foundation for plugin system

**What It Contains:**
- List of all plugins
- Plugin details (name, version, allowed blocks, permissions)
- Auto-creates default plugin if none exist

**Default Plugin:**
- "Product Reviews" plugin
- Version 1.2.0
- Allowed blocks: `reviews.stars`, `reviews.list`

**How It's Used:**
- Renders at `/admin/plugins`
- Shows plugin registry

---

## 📁 Source Code: Storefront (`src/app/storefront/`)

### `src/app/storefront/[[...path]]/page.tsx`
**Purpose:** Runtime renderer - main storefront route

**Why Created:**
- Renders pages for end users
- Multi-tenant resolution
- Theme application
- Block rendering

**What It Contains:**

**State Management:**
- `content` - Rendered page content
- `theme` - Active theme
- `loading` - Loading state
- `error` - Error state
- `tenants` - All tenants (for selector)
- `stores` - All stores (for selector)
- `selectedTenantId` - Currently selected tenant
- `selectedStoreId` - Currently selected store

**Key Functions:**

**1. `loadPage()` (useEffect):**
- Auto-creates demo data if needed
- Resolves tenant/store (from URL params or domain)
- Loads page by route
- Loads active theme
- Loads enabled plugins
- Builds render context
- Calls `renderPage()`
- Sets content

**2. `handleTenantChange()`:**
- Updates selected tenant
- Filters stores for tenant
- Updates URL params
- Reloads page

**3. `handleStoreChange()`:**
- Updates selected store
- Updates URL params
- Reloads page

**Tenant/Store Selector:**
- Dropdowns at top of page
- Shows current selection
- Updates URL and reloads

**Theme Application:**
- Converts theme tokens to CSS variables
- Applies to root div
- Format: `color.primary` → `--color-primary`

**Error Handling:**
- Shows helpful error messages
- Setup guide if missing data
- Link to admin panel

**How It's Used:**
- Renders at `/storefront` or `/storefront/[any-path]`
- Main user-facing route
- Handles all storefront pages

**URL Parameters:**
- `?tenantId=xxx&storeId=yyy` - Selects specific tenant/store
- Used by "View Storefront" buttons

---

## 📊 File Dependency Graph

```
package.json
  └── Defines dependencies

tsconfig.json
  └── Configures TypeScript
      └── All .ts/.tsx files use this

next.config.js
  └── Configures Next.js
      └── All app routes use this

src/types/index.ts
  └── Used by ALL files for types

src/lib/storage.ts
  └── Used by:
      ├── src/lib/setup.ts
      ├── All admin pages
      └── src/app/storefront/[[...path]]/page.tsx

src/lib/blocks/registry.ts
  └── Used by:
      ├── src/lib/blocks/core.tsx
      ├── src/lib/renderer.tsx
      └── src/app/admin/pages/[id]/page.tsx

src/lib/blocks/core.tsx
  └── Registers blocks
      └── Imported by src/lib/blocks/index.ts

src/lib/blocks/index.ts
  └── Imported by src/lib/renderer.tsx

src/lib/renderer.tsx
  └── Used by:
      └── src/app/storefront/[[...path]]/page.tsx

src/lib/setup.ts
  └── Used by:
      ├── src/app/page.tsx
      ├── src/app/admin/page.tsx
      └── src/app/storefront/[[...path]]/page.tsx

src/app/layout.tsx
  └── Wraps all pages

src/app/globals.css
  └── Imported by src/app/layout.tsx

src/app/admin/layout.tsx
  └── Wraps all /admin/* routes

src/app/storefront/[[...path]]/page.tsx
  └── Uses:
      ├── src/lib/renderer.tsx
      ├── src/lib/storage.ts
      └── src/lib/setup.ts
```

---

## 🎯 Summary by Category

### **Configuration (4 files)**
- `package.json` - Dependencies
- `tsconfig.json` - TypeScript config
- `next.config.js` - Next.js config
- `.gitignore` - Git ignore rules

### **Documentation (3 files)**
- `README.md` - Quick start
- `ARCHITECTURE.md` - Technical docs
- `PROJECT_DOCUMENTATION.md` - Complete reference

### **Types (1 file)**
- `src/types/index.ts` - All TypeScript types

### **Core Library (5 files)**
- `src/lib/storage.ts` - Data persistence
- `src/lib/renderer.tsx` - Rendering engine
- `src/lib/setup.ts` - Demo data
- `src/lib/blocks/registry.ts` - Block registry
- `src/lib/blocks/core.tsx` - Core blocks
- `src/lib/blocks/index.ts` - Block exports

### **App Pages (12 files)**
- `src/app/layout.tsx` - Root layout
- `src/app/page.tsx` - Homepage
- `src/app/globals.css` - Global styles
- `src/app/error.tsx` - Error boundary
- `src/app/not-found.tsx` - 404 page
- `src/app/global-error.tsx` - Global error
- `src/app/admin/layout.tsx` - Admin layout
- `src/app/admin/page.tsx` - Dashboard
- `src/app/admin/tenants/page.tsx` - Tenants
- `src/app/admin/stores/page.tsx` - Stores
- `src/app/admin/themes/page.tsx` - Themes
- `src/app/admin/pages/page.tsx` - Pages list
- `src/app/admin/pages/[id]/page.tsx` - Page editor
- `src/app/admin/plugins/page.tsx` - Plugins
- `src/app/storefront/[[...path]]/page.tsx` - Storefront

**Total: 25 files**

---

## 🔄 Data Flow Example

**Creating and Viewing a Page:**

1. **User creates tenant** (`/admin/tenants`)
   - `tenantStorage.create()` → Saved to localStorage

2. **User creates store** (`/admin/stores`)
   - `storeStorage.create()` → Saved to localStorage

3. **User creates theme** (`/admin/themes`)
   - `themeStorage.create()` → Saved to localStorage

4. **User creates page** (`/admin/pages`)
   - `pageStorage.create()` → Saved to localStorage

5. **User edits page** (`/admin/pages/[id]`)
   - Loads page JSON
   - User edits JSON
   - `blockRegistry.validate()` → Validates
   - `pageStorage.update()` → Saves

6. **User views storefront** (`/storefront`)
   - Resolves tenant/store
   - `pageStorage.getByRoute()` → Loads page
   - `themeStorage.getActive()` → Loads theme
   - `renderPage()` → Renders blocks
   - Applies theme CSS variables
   - Displays HTML

---

*This document covers every file in the project. Each file has a specific purpose and role in the overall system.*
