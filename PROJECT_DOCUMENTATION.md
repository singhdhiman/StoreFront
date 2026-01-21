# Storefront Runtime Renderer - Complete Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [What Was Built](#what-was-built)
3. [Project Structure](#project-structure)
4. [Core Features](#core-features)
5. [Technical Architecture](#technical-architecture)
6. [How to Use](#how-to-use)
7. [API Reference](#api-reference)
8. [Current Limitations](#current-limitations)
9. [Future Enhancements](#future-enhancements)

---

## 🎯 Project Overview

**Storefront Runtime Renderer** is a multi-tenant storefront rendering engine built with Next.js 14 (App Router) and TypeScript. It's designed to render storefronts for multiple tenants/stores using a JSON-based block system, with all data persisted in localStorage (no backend required).

### Key Concepts

- **Multi-tenant**: Support for multiple organizations (tenants) and stores
- **Block-based**: Pages are built using reusable blocks (components)
- **JSON-driven**: Page structures stored as JSON, not code
- **Theme system**: Token-based theming with CSS variables
- **Runtime rendering**: Fast, dynamic page rendering engine

---

## 🏗️ What Was Built

### 1. **Data Layer** (`src/lib/storage.ts`)

Complete localStorage-based persistence system for:

- ✅ **Tenants** - Organizations/companies
- ✅ **Stores** - Individual storefronts per tenant
- ✅ **Pages** - Page configurations with block structures
- ✅ **Themes** - Design tokens and styling
- ✅ **Plugins** - Extensible plugin system
- ✅ **Domain Mappings** - Tenant/store resolution by domain
- ✅ **Mock Data** - Sample products and collections

**Key Functions:**
- `tenantStorage` - CRUD operations for tenants
- `storeStorage` - Store management
- `pageStorage` - Page management with route resolution
- `themeStorage` - Theme management with activation
- `pluginStorage` - Plugin registry
- `mappingStorage` - Domain → tenant/store mapping
- `mockDataStorage` - Mock product/collection data

### 2. **Type System** (`src/types/index.ts`)

Complete TypeScript type definitions:

```typescript
- Tenant, Store, Page, Theme, Plugin
- BlockSchema (block tree structure)
- RenderContext (rendering context)
- RenderPlan (render execution plan)
- DataRequirement (data fetching requirements)
- TenantStoreMapping (domain mapping)
```

### 3. **Block Registry System** (`src/lib/blocks/`)

**Block Registry** (`registry.ts`):
- Central registry for all blocks
- Schema validation
- Block lookup and management

**Core Blocks** (`core.tsx`):
- `core.hero` - Hero section with title, subtitle, image, CTA
- `core.text` - Rich text content block
- `core.section` - Container block for grouping
- `commerce.productGrid` - Product grid with collection support

**Block Definition Structure:**
```typescript
{
  type: string;           // Unique identifier
  name: string;           // Display name
  schema: {              // Validation schema
    props: Record<...>
  };
  dataRequirements?: () => DataRequirement[];  // What data needed
  render: (props, ctx) => React.ReactNode;    // Render function
}
```

### 4. **Runtime Renderer Engine** (`src/lib/renderer.tsx`)

**Core Functions:**

- `buildRenderPlan()` - Analyzes block tree, collects data requirements
- `orchestrateData()` - Batches and fetches data efficiently
- `renderBlock()` - Recursively renders blocks with validation
- `renderPage()` - Main rendering function

**Rendering Flow:**
```
Page JSON → Build Plan → Collect Data Requirements → 
Batch Fetch Data → Render Blocks → Return HTML
```

**Features:**
- ✅ Schema validation before rendering
- ✅ Error isolation (one block fails, page still renders)
- ✅ Data orchestration (batched, parallel fetching)
- ✅ Cache tagging for invalidation
- ✅ Fallback UI for invalid/unknown blocks

### 5. **Admin UI** (`src/app/admin/`)

**Dashboard** (`page.tsx`):
- Overview statistics
- Quick navigation
- Setup status indicator

**Tenants Management** (`tenants/page.tsx`):
- Create/delete tenants
- Domain configuration
- Auto-creates domain mapping

**Stores Management** (`stores/page.tsx`):
- Create stores linked to tenants
- "View Storefront" button
- Filter by tenant

**Themes Management** (`themes/page.tsx`):
- Create themes with JSON tokens
- Activate/deactivate themes
- Token-based CSS variables
- Example: `{"color.primary": "#000000"}`

**Pages Management** (`pages/page.tsx` + `pages/[id]/page.tsx`):
- Create pages with routes
- JSON editor for block structure
- Block insertion buttons
- Schema validation
- Publish/unpublish functionality
- "View" button for published pages

**Plugins Management** (`plugins/page.tsx`):
- View installed plugins
- Plugin metadata display

### 6. **Storefront Runtime** (`src/app/storefront/[[...path]]/page.tsx`)

**Features:**
- ✅ Multi-tenant route resolution
- ✅ Tenant/store selector dropdown
- ✅ URL parameter support (`?tenantId=xxx&storeId=yyy`)
- ✅ Theme application (CSS variables)
- ✅ Page rendering with data orchestration
- ✅ Error handling with helpful messages
- ✅ Loading states

**Resolution Flow:**
```
Request → URL Params OR Domain Mapping → 
Resolve Tenant/Store → Load Page → Load Theme → 
Load Plugins → Render Page → Apply Theme
```

### 7. **Setup & Demo Data** (`src/lib/setup.ts`)

**Auto-setup System:**
- Creates demo tenant, store, theme, and pages on first visit
- Prevents duplicate creation
- Browser-only execution (SSR-safe)

**Demo Data Includes:**
- Demo tenant ("Demo Store")
- Demo store ("Main Store")
- Default theme with tokens
- Homepage with hero, text, and product grid
- Collections page

### 8. **Error Handling** (`src/app/error.tsx`, `not-found.tsx`, `global-error.tsx`)

- ✅ Component-level error boundaries
- ✅ 404 page handling
- ✅ Global error handler
- ✅ User-friendly error messages

### 9. **Styling** (`src/app/globals.css`)

Complete CSS for:
- Block styles (hero, product grid, text, sections)
- Admin UI components
- Responsive layouts
- Theme variable support
- Error states

---

## 📁 Project Structure

```
Renderer/
├── src/
│   ├── app/
│   │   ├── admin/                    # Admin panel
│   │   │   ├── layout.tsx           # Admin layout with navigation
│   │   │   ├── page.tsx             # Dashboard
│   │   │   ├── tenants/             # Tenant management
│   │   │   ├── stores/              # Store management
│   │   │   ├── themes/              # Theme management
│   │   │   ├── pages/               # Page management
│   │   │   │   └── [id]/           # Page editor
│   │   │   └── plugins/             # Plugin management
│   │   ├── storefront/              # Runtime renderer
│   │   │   └── [[...path]]/        # Catch-all route
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Homepage
│   │   ├── globals.css              # Global styles
│   │   ├── error.tsx                # Error boundary
│   │   ├── not-found.tsx            # 404 page
│   │   └── global-error.tsx         # Global error handler
│   ├── lib/
│   │   ├── blocks/                  # Block system
│   │   │   ├── registry.ts         # Block registry
│   │   │   ├── core.tsx            # Core blocks
│   │   │   └── index.ts            # Block exports
│   │   ├── renderer.tsx              # Runtime renderer engine
│   │   ├── storage.ts               # localStorage data layer
│   │   └── setup.ts                 # Demo data setup
│   └── types/
│       └── index.ts                 # TypeScript types
├── package.json
├── tsconfig.json
├── next.config.js
├── README.md
├── ARCHITECTURE.md                  # Technical architecture docs
└── PROJECT_DOCUMENTATION.md         # This file
```

---

## 🎨 Core Features

### 1. Multi-Tenant Architecture

- Multiple tenants (organizations)
- Multiple stores per tenant
- Domain-based routing (simulated)
- Tenant/store isolation

### 2. Block-Based Page System

- JSON-based page structures
- Reusable blocks
- Schema validation
- Nested block support (containers)
- Extensible block registry

### 3. Theme System

- Token-based design system
- CSS variable injection
- Per-store themes
- Active theme management

### 4. Data Orchestration

- Declarative data requirements
- Batched API calls
- Parallel fetching
- Cache tagging

### 5. Admin Panel

- Complete CRUD for all entities
- JSON editor for pages
- Block insertion helpers
- Tenant/store selector
- Quick navigation

### 6. Runtime Rendering

- Fast page rendering
- Error isolation
- Fallback UI
- Loading states
- Theme application

---

## 🔧 Technical Architecture

### Data Flow

```
1. User creates tenant/store/page in admin
   ↓
2. Data saved to localStorage
   ↓
3. User visits storefront route
   ↓
4. Resolve tenant/store (from URL params or domain)
   ↓
5. Load page JSON from storage
   ↓
6. Build render plan (analyze blocks, collect data needs)
   ↓
7. Orchestrate data (batch fetch)
   ↓
8. Render blocks recursively
   ↓
9. Apply theme (CSS variables)
   ↓
10. Return HTML
```

### Block Rendering Process

```
BlockSchema (JSON)
  ↓
Lookup in Registry
  ↓
Validate Schema
  ↓
Collect Data Requirements
  ↓
Fetch Data (batched)
  ↓
Render Block (React Component)
  ↓
Render Children (recursive)
  ↓
Return HTML
```

### Storage System

- **Location**: Browser localStorage
- **Keys**: `renderer_tenants`, `renderer_stores`, `renderer_pages`, etc.
- **Format**: JSON arrays
- **Operations**: CRUD via storage utilities

---

## 📖 How to Use

### Initial Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Visit homepage:**
   - `http://localhost:3000/` - Auto-creates demo data

### Creating a Storefront

**Step 1: Create Tenant**
- Go to `/admin/tenants`
- Click "Create Tenant"
- Enter name and domain
- Creates tenant + default mapping

**Step 2: Create Store**
- Go to `/admin/stores`
- Select tenant
- Enter store name
- Creates store

**Step 3: Create Theme**
- Go to `/admin/themes`
- Select tenant and store
- Enter theme name
- Add tokens JSON:
  ```json
  {
    "color.primary": "#000000",
    "font.body": "Inter, sans-serif",
    "radius.md": "8px"
  }
  ```
- Set as active

**Step 4: Create Page**
- Go to `/admin/pages`
- Select tenant and store
- Enter page name and route (e.g., `/`)
- Click "Create"
- Click "Edit" on the page
- Add blocks using buttons or edit JSON
- Save and publish

**Step 5: View Storefront**
- Go to `/storefront`
- Select tenant/store from dropdowns
- Or use URL: `/storefront?tenantId=xxx&storeId=yyy`

### Adding Blocks to Pages

**Method 1: Using Block Buttons**
1. Go to page editor (`/admin/pages/[id]`)
2. Click block button (e.g., "Hero Section")
3. Block added to JSON
4. Edit props in JSON
5. Save

**Method 2: Direct JSON Editing**
1. Edit JSON directly in textarea
2. Follow block schema
3. Validate before saving

**Example Page JSON:**
```json
{
  "type": "core.section",
  "props": { "padding": "2rem" },
  "children": [
    {
      "type": "core.hero",
      "props": {
        "title": "Welcome",
        "subtitle": "Hello World"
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
}
```

---

## 📚 API Reference

### Storage APIs

**Tenants:**
```typescript
tenantStorage.getAll(): Tenant[]
tenantStorage.getById(id: string): Tenant | undefined
tenantStorage.create(tenant): Tenant
tenantStorage.update(id, updates): Tenant | null
tenantStorage.delete(id): boolean
```

**Stores:**
```typescript
storeStorage.getAll(): Store[]
storeStorage.getByTenant(tenantId): Store[]
storeStorage.getById(id): Store | undefined
storeStorage.create(store): Store
storeStorage.update(id, updates): Store | null
storeStorage.delete(id): boolean
```

**Pages:**
```typescript
pageStorage.getAll(): Page[]
pageStorage.getByTenantStore(tenantId, storeId): Page[]
pageStorage.getByRoute(tenantId, storeId, route): Page | undefined
pageStorage.create(page): Page
pageStorage.update(id, updates): Page | null
pageStorage.delete(id): boolean
```

**Themes:**
```typescript
themeStorage.getAll(): Theme[]
themeStorage.getByTenantStore(tenantId, storeId): Theme[]
themeStorage.getActive(tenantId, storeId): Theme | undefined
themeStorage.create(theme): Theme
themeStorage.update(id, updates): Theme | null
themeStorage.delete(id): boolean
```

### Renderer APIs

**Main Functions:**
```typescript
renderPage(pageRoot: BlockSchema, ctx: RenderContext): Promise<{
  html: React.ReactElement;
  cacheTags: string[];
  revalidate: number;
}>

renderBlock(block: BlockSchema, ctx: RenderContext): React.ReactNode

buildRenderPlan(root: BlockSchema, ctx: RenderContext): RenderPlan

orchestrateData(plan: RenderPlan, ctx: RenderContext): Promise<Record<string, any>>
```

### Block Registry APIs

```typescript
blockRegistry.register(block: BlockDefinition): void
blockRegistry.get(type: string): BlockDefinition | undefined
blockRegistry.getAll(): BlockDefinition[]
blockRegistry.validate(block: BlockSchema): { valid: boolean; errors: string[] }
```

---

## ⚠️ Current Limitations

### 1. **No Visual Page Builder**
- Pages edited via JSON only
- No drag-and-drop interface
- Planned for future

### 2. **localStorage Only**
- Data lost on browser clear
- No persistence across devices
- No real database

### 3. **Client-Side Rendering**
- All pages are client-side (`'use client'`)
- Not SEO-friendly
- Slower initial load

### 4. **No Real Backend**
- Mock data only
- No real API calls
- No authentication
- No real caching/CDN

### 5. **Limited SEO**
- Static metadata only
- No page-specific SEO
- No structured data
- No Open Graph tags

### 6. **Basic Error Handling**
- Basic error boundaries
- No error reporting
- No analytics

### 7. **No Real Multi-Domain**
- Domain mapping simulated
- All on localhost
- No edge middleware

---

## 🚀 Future Enhancements

### Short-Term
- [ ] Visual page builder UI
- [ ] Better block editor (form-based)
- [ ] More block types
- [ ] Image upload support
- [ ] Page templates

### Mid-Term
- [ ] Server-side rendering (SSR)
- [ ] Dynamic SEO metadata
- [ ] Structured data (JSON-LD)
- [ ] Real database integration
- [ ] Authentication system

### Long-Term
- [ ] Edge middleware for tenant resolution
- [ ] ISR (Incremental Static Regeneration)
- [ ] Cache revalidation system
- [ ] Plugin sandboxing
- [ ] Personalization hooks
- [ ] Analytics integration
- [ ] Multi-language support

---

## 🎓 Key Concepts Explained

### Block Schema

A block schema is a JSON structure representing a block:

```typescript
interface BlockSchema {
  type: string;                 // Block type identifier
  props: Record<string, any>;  // Block properties
  children?: BlockSchema[];     // Nested blocks (optional)
}
```

### Render Context

Context passed to blocks during rendering:

```typescript
interface RenderContext {
  tenantId: string;
  storeId: string;
  route: string;
  theme: Theme;
  plugins: Plugin[];
  data: Record<string, any>;  // Fetched data
}
```

### Data Requirements

Blocks declare what data they need:

```typescript
interface DataRequirement {
  service: string;    // e.g., "catalog", "pricing"
  type: string;       // e.g., "collectionProducts"
  id?: string;        // Specific ID
  ids?: string[];     // Multiple IDs
}
```

### Theme Tokens

Design tokens converted to CSS variables:

```json
{
  "color.primary": "#000000"  →  --color-primary: #000000
}
```

---

## 📝 Development Notes

### Adding a New Block

1. **Define block** in `src/lib/blocks/core.tsx`:
```typescript
const myBlock: BlockDefinition = {
  type: 'custom.myBlock',
  name: 'My Block',
  schema: {
    props: {
      title: { type: 'string', required: true }
    }
  },
  render: (props, ctx) => {
    return <div>{props.title}</div>;
  }
};

blockRegistry.register(myBlock);
```

2. **Block automatically available** in:
   - Admin page editor (block buttons)
   - Page JSON structures
   - Runtime renderer

### Adding a New Storage Entity

1. **Add type** in `src/types/index.ts`
2. **Add storage key** in `src/lib/storage.ts`
3. **Add storage functions** (getAll, getById, create, update, delete)
4. **Add admin UI** in `src/app/admin/[entity]/`

---

## 🐛 Troubleshooting

### "Page not found" Error
- Ensure page is published (`isPublished: true`)
- Check route matches exactly
- Verify tenant/store IDs are correct

### "Missing required prop" Error
- Check block schema for required props
- Ensure all required props are in JSON
- Use block buttons to get correct structure

### Blocks Not Rendering
- Check block is registered in registry
- Verify block type matches exactly
- Check browser console for errors

### Theme Not Applying
- Ensure theme is set as active
- Check tokens are valid JSON
- Verify CSS variables are being set

---

## 📄 License

MIT

---

## 👤 Created By

This project was built as a complete Storefront Runtime Renderer platform with:
- Next.js 14 (App Router)
- TypeScript
- React 18
- localStorage for persistence
- Complete admin UI
- Runtime rendering engine

**Total Files Created:** 21 TypeScript/TSX files + configuration files
**Lines of Code:** 2,584+ lines of TypeScript/React code
**Features:** Multi-tenant, block-based, theme system, admin panel, runtime renderer

---

*Last Updated: January 2025*
