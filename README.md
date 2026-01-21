# Storefront Runtime Renderer

A multi-tenant storefront rendering engine built with Next.js. This is a UI-only implementation using localStorage for data persistence.

## Features

- **Multi-tenant Architecture**: Support for multiple tenants and stores
- **Page Management**: Create and edit pages with a JSON-based block system
- **Theme System**: Token-based theming with CSS variables
- **Block Registry**: Extensible block system with schema validation
- **Data Orchestration**: Mock BaaS data layer for products and collections
- **Runtime Rendering**: Fast, SEO-ready HTML rendering

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Architecture

### Core Components

1. **Storage Layer** (`src/lib/storage.ts`)
   - localStorage-based data persistence
   - CRUD operations for tenants, stores, pages, themes, plugins

2. **Block Registry** (`src/lib/blocks/`)
   - Block definitions with schema validation
   - Core blocks: hero, product grid, text, section

3. **Runtime Renderer** (`src/lib/renderer.tsx`)
   - Page rendering engine
   - Data orchestration
   - Cache tagging

4. **Admin UI** (`src/app/admin/`)
   - Tenant management
   - Store management
   - Page editor
   - Theme editor

5. **Storefront** (`src/app/storefront/`)
   - Runtime rendering route
   - Theme application
   - Multi-tenant resolution

## Usage

### 1. Create a Tenant

1. Go to `/admin/tenants`
2. Click "Create Tenant"
3. Enter name and domain (e.g., `nike-demo.yourplatform.com`)

### 2. Create a Store

1. Go to `/admin/stores`
2. Select a tenant
3. Enter store name

### 3. Create a Theme

1. Go to `/admin/themes`
2. Select tenant and store
3. Enter theme name
4. Define tokens in JSON format:
   ```json
   {
     "color.primary": "#000000",
     "font.body": "Inter",
     "radius.md": "8px"
   }
   ```
5. Set as active theme

### 4. Create a Page

1. Go to `/admin/pages`
2. Select tenant and store
3. Enter page name and route (e.g., `/collections/winter`)
4. Click "Create"

### 5. Edit Page Structure

1. Click "Edit" on a page
2. Use "Available Blocks" to add blocks
3. Edit JSON structure directly
4. Example structure:
   ```json
   {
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
   }
   ```
5. Click "Save"
6. Make sure to publish the page

### 6. View Storefront

1. Go to `/storefront` or `/storefront/[your-route]`
2. The page will be rendered using the active theme

## Available Blocks

### Core Blocks

- **core.hero**: Hero section with title, subtitle, image, and CTA
- **core.text**: Rich text content block
- **core.section**: Container block for grouping other blocks

### Commerce Blocks

- **commerce.productGrid**: Product grid with collection or product IDs

## Block Schema

Each block has:
- `type`: Block identifier (e.g., `core.hero`)
- `props`: Block properties (defined by block schema)
- `children`: Optional child blocks (for containers)

## Theme Tokens

Theme tokens are converted to CSS variables:
- `color.primary` → `--color-primary`
- `font.body` → `--font-body`

Blocks can reference these variables in their styles.

## Data Layer

The mock data layer includes:
- Products (stored in localStorage)
- Collections (stored in localStorage)

Products can be fetched by:
- Collection handle
- Product IDs

## Limitations (UI-Only Version)

- No real backend services
- No actual API calls
- No real caching/CDN
- No edge middleware
- localStorage only (data lost on clear)

## Next Steps

To make this production-ready:
1. Replace localStorage with a real database
2. Implement actual BaaS services
3. Add edge middleware for tenant resolution
4. Implement ISR and cache revalidation
5. Add plugin sandboxing
6. Add streaming SSR
7. Implement personalization hooks

## Project Structure

```
src/
├── app/
│   ├── admin/          # Admin UI
│   ├── storefront/     # Runtime renderer
│   └── layout.tsx      # Root layout
├── lib/
│   ├── blocks/         # Block registry and definitions
│   ├── renderer.tsx    # Core rendering engine
│   └── storage.ts      # localStorage data layer
└── types/
    └── index.ts        # TypeScript types
```

## License

MIT
# StoreFront
