// Block registry - manages all available blocks

import type { BlockSchema, DataRequirement, RenderContext } from '@/types';

export interface BlockDefinition {
  type: string;
  name: string;
  schema: {
    props: Record<string, {
      type: 'string' | 'number' | 'boolean' | 'object' | 'array';
      default?: any;
      required?: boolean;
    }>;
  };
  dataRequirements?: (
    props: Record<string, any>,
    ctx: RenderContext
  ) => DataRequirement[];
  render: (props: Record<string, any>, ctx: RenderContext) => React.ReactNode;
}

class BlockRegistry {
  private blocks: Map<string, BlockDefinition> = new Map();

  register(block: BlockDefinition): void {
    this.blocks.set(block.type, block);
  }

  get(type: string): BlockDefinition | undefined {
    return this.blocks.get(type);
  }

  getAll(): BlockDefinition[] {
    return Array.from(this.blocks.values());
  }

  validate(block: BlockSchema): { valid: boolean; errors: string[] } {
    const definition = this.get(block.type);
    if (!definition) {
      return {
        valid: false,
        errors: [`Unknown block type: ${block.type}`],
      };
    }

    const errors: string[] = [];
    const schema = definition.schema.props;

    // Validate props
    for (const [key, propSchema] of Object.entries(schema)) {
      if (propSchema.required && !(key in block.props)) {
    
    
        errors.push(`Missing required prop: ${key} for block ${block.type}`);
      }
    }

    // Validate children recursively
    if (block.children) {
      block.children.forEach((child, index) => {
        const childValidation = this.validate(child);
        if (!childValidation.valid) {
          errors.push(
            `Child ${index} of ${block.type}: ${childValidation.errors.join(', ')}`
          );
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

export const blockRegistry = new BlockRegistry();
