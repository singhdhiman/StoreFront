// Core blocks implementation

import React from 'react';
import { blockRegistry, type BlockDefinition } from './registry';
import type { DataRequirement, RenderContext } from '@/types';
import { mockDataStorage } from '@/lib/storage';

// Hero Block
const heroBlock: BlockDefinition = {
  type: 'core.hero',
  name: 'Hero Section',
  schema: {
    props: {
      title: { type: 'string', required: true },
      subtitle: { type: 'string', required: false },
      imageUrl: { type: 'string', required: false },
      ctaText: { type: 'string', required: false },
      ctaLink: { type: 'string', required: false },
    },
  },
  render: (props, ctx) => {
    const style = {
      '--color-primary': ctx.theme.tokens['color.primary'] || '#000',
    } as React.CSSProperties;

    return (
      <section
        className="hero"
        style={style}
      >
        {props.imageUrl && (
          <img
            src={props.imageUrl}
            alt={props.title}
            className="hero-image"
          />
        )}
        <div className="hero-content">
          <h1 className="hero-title">{props.title}</h1>
          {props.subtitle && (
            <p className="hero-subtitle">{props.subtitle}</p>
          )}
          {props.ctaText && props.ctaLink && (
            <a
              href={props.ctaLink}
              className="hero-cta"
            >
              {props.ctaText}
            </a>
          )}
        </div>
      </section>
    );
  },
};

// Product Grid Block
const productGridBlock: BlockDefinition = {
  type: 'commerce.productGrid',
  name: 'Product Grid',
  schema: {
    props: {
      collectionHandle: { type: 'string', required: false },
      productIds: { type: 'array', required: false },
      columns: { type: 'number', default: 3 },
    },
  },
  dataRequirements: (props, ctx) => {
    const requirements: DataRequirement[] = [];
    if (props.collectionHandle) {
      requirements.push({
        service: 'catalog',
        type: 'collectionProducts',
        id: props.collectionHandle,
      });
    }
    if (props.productIds && Array.isArray(props.productIds)) {
      requirements.push({
        service: 'catalog',
        type: 'products',
        ids: props.productIds,
      });
    }
    return requirements;
  },
  render: (props, ctx) => {
    const products = ctx.data.catalog?.products || [];
    const columns = props.columns || 3;

    return (
      <section className="product-grid">
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        >
          {products.map((product: any) => (
            <div
              key={product.id}
              className="product-card"
            >
              <img
                src={product.image}
                alt={product.title}
                className="product-image"
              />
              <h3 className="product-title">{product.title}</h3>
              <p className="product-price">${product.price}</p>
            </div>
          ))}
        </div>
      </section>
    );
  },
};

// Text Block
const textBlock: BlockDefinition = {
  type: 'core.text',
  name: 'Text Block',
  schema: {
    props: {
      content: { type: 'string', required: true },
      align: { type: 'string', default: 'left' },
    },
  },
  render: (props, ctx) => {
    return (
      <section
        className="text-block"
        style={{ textAlign: props.align || 'left' }}
      >
        <div
          dangerouslySetInnerHTML={{ __html: props.content }}
        />
      </section>
    );
  },
};

// Section Block (container)
const sectionBlock: BlockDefinition = {
  type: 'core.section',
  name: 'Section Container',
  schema: {
    props: {
      backgroundColor: { type: 'string', required: false },
      padding: { type: 'string', default: '2rem' },
    },
  },
  render: (props, ctx) => {
    // This is a placeholder - actual rendering happens in renderer.tsx
    // to properly handle children
    return null;
  },
};

// Heading Block
const headingBlock: BlockDefinition = {
  type: 'core.heading',
  name: 'Heading',
  schema: {
    props: {
      text: { type: 'string', required: true },
      level: { type: 'number', default: 2 },
      align: { type: 'string', default: 'left' },
    },
  },
  render: (props, ctx) => {
    const Tag = `h${props.level || 2}` as keyof JSX.IntrinsicElements;
    return (
      <section className="heading-block">
        <Tag
          style={{
            textAlign: props.align || 'left',
            color: ctx.theme.tokens['color.primary'] || '#000',
          }}
        >
          {props.text}
        </Tag>
      </section>
    );
  },
};

// Button Block
const buttonBlock: BlockDefinition = {
  type: 'core.button',
  name: 'Button',
  schema: {
    props: {
      text: { type: 'string', required: true },
      link: { type: 'string', required: true },
      variant: { type: 'string', default: 'primary' },
      size: { type: 'string', default: 'medium' },
    },
  },
  render: (props, ctx) => {
    const style = {
      '--color-primary': ctx.theme.tokens['color.primary'] || '#000',
    } as React.CSSProperties;

    return (
      <section className="button-block">
        <a
          href={props.link}
          className={`btn btn-${props.variant || 'primary'} btn-${props.size || 'medium'}`}
          style={style}
        >
          {props.text}
        </a>
      </section>
    );
  },
};

// Image Block
const imageBlock: BlockDefinition = {
  type: 'core.image',
  name: 'Image',
  schema: {
    props: {
      src: { type: 'string', required: true },
      alt: { type: 'string', required: true },
      width: { type: 'string', default: '100%' },
      align: { type: 'string', default: 'center' },
    },
  },
  render: (props, ctx) => {
    return (
      <section className="image-block" style={{ textAlign: props.align || 'center' }}>
        <img
          src={props.src}
          alt={props.alt}
          style={{
            width: props.width || '100%',
            maxWidth: '100%',
            height: 'auto',
            borderRadius: ctx.theme.tokens['radius.md'] || '8px',
          }}
        />
      </section>
    );
  },
};

// Spacer Block
const spacerBlock: BlockDefinition = {
  type: 'core.spacer',
  name: 'Spacer',
  schema: {
    props: {
      height: { type: 'string', default: '2rem' },
    },
  },
  render: (props, ctx) => {
    return (
      <div
        style={{
          height: props.height || '2rem',
          width: '100%',
        }}
      />
    );
  },
};

// Divider Block
const dividerBlock: BlockDefinition = {
  type: 'core.divider',
  name: 'Divider',
  schema: {
    props: {
      style: { type: 'string', default: 'solid' },
      color: { type: 'string', default: '#e0e0e0' },
      thickness: { type: 'string', default: '1px' },
    },
  },
  render: (props, ctx) => {
    return (
      <section className="divider-block">
        <hr
          style={{
            border: 'none',
            borderTop: `${props.thickness || '1px'} ${props.style || 'solid'} ${props.color || '#e0e0e0'}`,
            margin: '2rem 0',
          }}
        />
      </section>
    );
  },
};

// Columns Block (container for side-by-side content)
const columnsBlock: BlockDefinition = {
  type: 'core.columns',
  name: 'Columns',
  schema: {
    props: {
      columns: { type: 'number', default: 2 },
      gap: { type: 'string', default: '2rem' },
    },
  },
  render: (props, ctx) => {
    // This is a placeholder - actual rendering happens in renderer.tsx
    return null;
  },
};

// Register all core blocks
blockRegistry.register(heroBlock);
blockRegistry.register(productGridBlock);
blockRegistry.register(textBlock);
blockRegistry.register(sectionBlock);
blockRegistry.register(headingBlock);
blockRegistry.register(buttonBlock);
blockRegistry.register(imageBlock);
blockRegistry.register(spacerBlock);
blockRegistry.register(dividerBlock);
blockRegistry.register(columnsBlock);