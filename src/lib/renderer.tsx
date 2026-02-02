// Runtime Renderer Engine - Core rendering logic

import React from 'react';
import './blocks'; // Import to register core blocks
import { blockRegistry } from './blocks/registry';
import type {
  BlockSchema,
  RenderContext,
  RenderPlan,
  DataRequirement,
} from '@/types';
import { mockDataStorage } from './storage';

// Build render plan from page tree
export function buildRenderPlan(
  root: BlockSchema,
  ctx: RenderContext
): RenderPlan {
  const blocks: RenderPlan['blocks'] = [];
  const cacheTags = new Set<string>();

  function walkTree(block: BlockSchema): void {
    const definition = blockRegistry.get(block.type);
    if (!definition) {
      blocks.push({ type: block.type, needs: [] });
      return;
    }

    const needs =
      definition.dataRequirements?.(block.props || {}, ctx) || [];
    blocks.push({ type: block.type, needs });

    // Extract cache tags from data requirements
    needs.forEach((req) => {
      if (req.id) {
        cacheTags.add(`${req.service}:${req.id}`);
      }
      if (req.ids) {
        req.ids.forEach((id) => {
          cacheTags.add(`${req.service}:${id}`);
        });
      }
    });

    // Walk children
    if (block.children) {
      block.children.forEach(walkTree);
    }
  }

  walkTree(root);

  return {
    blocks,
    cacheTags: Array.from(cacheTags),
  };
}

// Data orchestration - aggregates and fetches data
export async function orchestrateData(
  plan: RenderPlan,
  ctx: RenderContext
): Promise<Record<string, any>> {
  const data: Record<string, any> = {};

  // Aggregate requirements by service
  const requirements: Record<string, DataRequirement[]> = {};
  plan.blocks.forEach((block) => {
    block.needs.forEach((need) => {
      if (!requirements[need.service]) {
        requirements[need.service] = [];
      }
      requirements[need.service].push(need);
    });
  });

  // Execute batched calls per service
  for (const [service, reqs] of Object.entries(requirements)) {
    if (service === 'catalog') {
      data.catalog = await fetchCatalogData(reqs);
    } else if (service === 'pricing') {
      data.pricing = await fetchPricingData(reqs);
    }
    // Add more services as needed
  }

  return data;
}

// Mock catalog data fetcher
async function fetchCatalogData(
  requirements: DataRequirement[]
): Promise<any> {
  const products: any[] = [];
  const collections = mockDataStorage.getCollections();
  const allProducts = mockDataStorage.getProducts();

  for (const req of requirements) {
    if (req.type === 'collectionProducts') {
      const collection = collections.find((c) => c.handle === req.id);
      if (collection) {
        const collectionProducts = allProducts.filter((p) =>
          collection.productIds.includes(p.id)
        );
        products.push(...collectionProducts);
      }
    } else if (req.type === 'products' && req.ids) {
      const requestedProducts = allProducts.filter((p) =>
        req.ids!.includes(p.id)
      );
      products.push(...requestedProducts);
    }
  }

  // Deduplicate
  const uniqueProducts = Array.from(
    new Map(products.map((p) => [p.id, p])).values()
  );

  return { products: uniqueProducts };
}

// Mock pricing data fetcher
async function fetchPricingData(
  requirements: DataRequirement[]
): Promise<any> {
  // In real system, this would call pricing service
  return { prices: {} };
}

// Render a block tree
export function renderBlock(
  block: BlockSchema,
  ctx: RenderContext
): React.ReactNode {
  const definition = blockRegistry.get(block.type);

  if (!definition) {
    // Fallback UI for unknown blocks
    return (
      <div
        className="block-error"
        style={{
          padding: '1rem',
          border: '2px dashed #ccc',
          color: '#999',
        }}
      >
        Unknown block type: {block.type}
      </div>
    );
  }

  // Validate block
  const validation = blockRegistry.validate(block);
  if (!validation.valid) {
    return (
      <div
        className="block-error"
        style={{
          padding: '1rem',
          border: '2px dashed #f00',
          color: '#f00',
        }}
      >
        Block validation failed: {validation.errors.join(', ')}
      </div>
    );
  }

  try {
    // Render children first if they exist
    let renderedChildren: React.ReactNode[] | undefined;
    if (block.children && block.children.length > 0) {
      renderedChildren = block.children.map((child) =>
        renderBlock(child, ctx)
      );
    }

    // Create enhanced context
    const enhancedCtx = { ...ctx };
    const props = { ...block.props };

    // Render the block
    const result = definition.render(props, enhancedCtx);

    // If block has children, wrap them inside the result
    if (renderedChildren && renderedChildren.length > 0) {
      // For section blocks, children should be rendered inside
      if (block.type === 'core.section') {
        return (
          <section
            className="section-container"
            style={{
              backgroundColor: props.backgroundColor,
              padding: props.padding,
            }}
          >
            {renderedChildren}
          </section>
        );
      }
      // For columns blocks, render children in a grid
      if (block.type === 'core.columns') {
        const columns = props.columns || 2;
        const gap = props.gap || '2rem';
        return (
          <section
            className="columns-container"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gap: gap,
            }}
          >
            {renderedChildren}
          </section>
        );
      }
      // For other blocks that might support children, render them
      return (
        <>
          {result}
          {renderedChildren}
        </>
      );
    }

    return result;
  } catch (error) {
    console.error(`Error rendering block ${block.type}:`, error);
    return (
      <div
        className="block-error"
        style={{
          padding: '1rem',
          border: '2px dashed #f00',
          color: '#f00',
        }}
      >
        Error rendering block: {error instanceof Error ? error.message : 'Unknown error'}
      </div>
    );
  }
}

// Main render function
export async function renderPage(
  pageRoot: BlockSchema,
  ctx: RenderContext
): Promise<{
  html: React.ReactElement;
  cacheTags: string[];
  revalidate: number;
}> {
  // Build render plan
  const plan = buildRenderPlan(pageRoot, ctx);

  // Orchestrate data
  const data = await orchestrateData(plan, ctx);

  // Enhance context with data
  const enhancedCtx: RenderContext = {
    ...ctx,
    data,
  };

  // Render the page
  const rendered = renderBlock(pageRoot, enhancedCtx);

  return {
    html: <>{rendered}</>,
    cacheTags: plan.cacheTags,
    revalidate: 300, // 5 minutes
  };
}
