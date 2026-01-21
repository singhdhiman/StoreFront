// Core types for the Storefront Runtime Renderer

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  createdAt: string;
}

export interface Store {
  id: string;
  tenantId: string;
  name: string;
  createdAt: string;
}

export interface Theme {
  id: string;
  tenantId: string;
  storeId: string;
  name: string;
  versionId: string;
  tokens: Record<string, string>;
  variants: Record<string, any>;
  isActive: boolean;
  createdAt: string;
}

export interface BlockSchema {
  type: string;
  props: Record<string, any>;
  children?: BlockSchema[];
}

export interface Page {
  id: string;
  tenantId: string;
  storeId: string;
  name: string;
  route: string;
  pageVersionId: string;
  root: BlockSchema;
  tags: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Plugin {
  id: string;
  name: string;
  version: string;
  allowedBlocks: string[];
  permissions: string[];
}

export interface TenantStoreMapping {
  domain: string;
  tenantId: string;
  storeId: string;
}

export interface RenderContext {
  tenantId: string;
  storeId: string;
  route: string;
  theme: Theme;
  plugins: Plugin[];
  data: Record<string, any>;
}

export interface DataRequirement {
  service: string;
  type: string;
  id?: string;
  ids?: string[];
  [key: string]: any;
}

export interface RenderPlan {
  blocks: Array<{
    type: string;
    needs: DataRequirement[];
  }>;
  cacheTags: string[];
}
