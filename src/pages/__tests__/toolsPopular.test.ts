import { describe, it, expect } from 'vitest';
import { POPULAR_TOOL_SLUGS } from '../ToolsHubPage';
import { TOOLS_META } from '../../lib/toolsMeta';
describe('popular tools first', () => {
  it('unique, exist, pdf first', () => {
    expect(new Set(POPULAR_TOOL_SLUGS).size).toBe(POPULAR_TOOL_SLUGS.length);
    for (const s of POPULAR_TOOL_SLUGS) expect(TOOLS_META.some(t=>t.slug===s), s).toBe(true);
    expect(POPULAR_TOOL_SLUGS.slice(0,3)).toEqual(['pdf-merger','pdf-compressor','pdf-splitter']);
  });
});
