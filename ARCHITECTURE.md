# Architecture Documentation

## 1. How Components/Blocks Are Added to Pages

### Current System Overview

The system uses a **JSON-based block structure** stored in localStorage. Here's how it works:

### Block Registration System

**1. Block Definition** (`src/lib/blocks/registry.ts`)
```typescript
interface BlockDefinition {
  type: string;              // Unique identifier (e.g., "core.hero")
  name: string;              // Display name
  schema: {                  // Validation schema
    props: Record<string, {
      type: 'string' | 'number' | 'boolean' | 'object' | 'array';
      required?: boolean;
      default?: any;
    }>;
  };
  dataRequirements?: (props, ctx) => DataRequirement[];  // What data this block needs
  render: (props, ctx) => React.ReactNode;              // How to render
}
```

**2. Block Registration** (`src/lib/blocks/core.tsx`)
- Blocks are registered when the module loads
- Example: `blockRegistry.register(heroBlock)`
- All core blocks auto-register via `src/lib/blocks/index.ts`

**3. Available Blocks** (currently):
- `core.hero` - Hero section with title, subtitle, image, CTA
- `core.text` - Rich text content block
- `core.section` - Container for grouping blocks
- `commerce.productGrid` - Product grid with collection support

### Page Configuration Structure

**Page Storage** (`src/types/index.ts`):
```typescript
interface Page {
  id: string;
  tenantId: string;
  storeId: string;
  name: string;
  route: string;              // e.g., "/" or "/collections/winter"
  root: BlockSchema;           // The block tree
  tags: string[];              // Cache invalidation tags
  isPublished: boolean;
  // ...
}

interface BlockSchema {
  type: string;                 // Block type (e.g., "core.hero")
  props: Record<string, any>;  // Block properties
  children?: BlockSchema[];      // Nested blocks (for containers)
}
```

### How Pages Are Created

**Current Method** (Admin Panel - `/admin/pages/[id]`):

1. **JSON Editor**: Users edit JSON directly in a textarea
2. **Block Buttons**: Click buttons to add blocks (inserts into JSON)
3. **Validation**: Schema validation before saving
4. **Storage**: Saved to localStorage via `pageStorage`

**Example Page JSON**:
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

### Rendering Flow

**1. Page Resolution** (`src/app/storefront/[[...path]]/page.tsx`):
```
Request → Resolve Tenant/Store → Load Page from Storage → Get Block Tree (JSON)
```

**2. Render Plan** (`src/lib/renderer.tsx`):
```
Block Tree (JSON) → Walk Tree → Collect Data Requirements → Build Render Plan
```

**3. Data Orchestration**:
```
Render Plan → Aggregate Requirements → Batch Fetch Data → Inject into Context
```

**4. Block Rendering**:
```
Block Tree → renderBlock() → Lookup in Registry → Validate → Render with Data
```

**Rendering Process**:
```typescript
renderBlock(blockSchema, context) {
  1. Lookup block definition in registry
  2. Validate block against schema
  3. Recursively render children (if any)
  4. Call block.render(props, context)
  5. Return React component
}
```

### Adding New Blocks

**To add a new block**:

1. **Define Block** (`src/lib/blocks/core.tsx` or new file):
```typescript
const myBlock: BlockDefinition = {
  type: 'custom.myBlock',
  name: 'My Custom Block',
  schema: {
    props: {
      title: { type: 'string', required: true },
      count: { type: 'number', default: 0 }
    }
  },
  render: (props, ctx) => {
    return <div>{props.title} - {props.count}</div>;
  }
};

blockRegistry.register(myBlock);
```

2. **Block automatically available** in:
   - Admin page editor (block buttons)
   - Page JSON structure
   - Runtime renderer

### Current Limitations

- ❌ No visual page builder UI (planned for later)
- ✅ JSON-based editing works but requires technical knowledge
- ✅ Block buttons help but still need JSON understanding
- ✅ Schema validation prevents invalid structures

---

## 2. SEO Handling - Current State

### Current SEO Implementation: **MINIMAL**

**What's Currently Implemented:**

1. **Basic Metadata** (`src/app/layout.tsx`):
```typescript
export const metadata: Metadata = {
  title: 'Storefront Runtime Renderer',
  description: 'Multi-tenant storefront rendering engine',
};
```
- ❌ Static for all pages
- ❌ No page-specific metadata
- ❌ No dynamic SEO tags

2. **HTML Structure**:
- ✅ Semantic HTML (`<section>`, `<h1>`, etc.) from blocks
- ✅ Proper heading hierarchy in hero blocks
- ❌ No structured data (JSON-LD)
- ❌ No Open Graph tags
- ❌ No Twitter Cards

3. **Rendering**:
- ❌ **Client-side only** (`'use client'` in storefront page)
- ❌ No server-side rendering (SSR)
- ❌ No static generation (SSG)
- ❌ Search engines see empty HTML initially

### SEO Issues

**Critical Problems:**

1. **Client-Side Rendering**: 
   - Pages render in browser, not server
   - Search engines may not see content
   - Slow initial load

2. **No Page-Specific Metadata**:
   - All pages have same title/description
   - No dynamic meta tags per page
   - No Open Graph for social sharing

3. **No Structured Data**:
   - No JSON-LD for products/collections
   - No breadcrumbs schema
   - No organization schema

4. **No Canonical URLs**:
   - No canonical tags
   - No handling of duplicate content

### What Needs to Be Added for SEO

**1. Server-Side Rendering (SSR)**:
- Convert storefront page to Server Component
- Render blocks on server
- Return HTML with content

**2. Dynamic Metadata API**:
```typescript
// In storefront page
export async function generateMetadata({ params }): Promise<Metadata> {
  const page = await getPage(params);
  return {
    title: page.seoTitle || page.name,
    description: page.seoDescription,
    openGraph: { ... },
  };
}
```

**3. Structured Data**:
- Add JSON-LD for products
- Add breadcrumb schema
- Add organization schema

**4. Page Model Extension**:
```typescript
interface Page {
  // ... existing fields
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  ogImage?: string;
  canonicalUrl?: string;
}
```

---

## Summary

### Component/Block System ✅
- **How**: JSON-based block tree stored in localStorage
- **Registration**: Blocks registered in registry, auto-loaded
- **Rendering**: Recursive tree walk, registry lookup, React rendering
- **Adding Blocks**: Define block → Register → Available everywhere
- **Current UI**: JSON editor + block buttons (visual builder planned)

### SEO Status ❌
- **Current**: Minimal, static metadata only
- **Issues**: Client-side rendering, no page-specific SEO, no structured data
- **Needs**: SSR, dynamic metadata, structured data, canonical URLs

**Recommendation**: Add SEO support before production use. The architecture supports it - just needs implementation.
