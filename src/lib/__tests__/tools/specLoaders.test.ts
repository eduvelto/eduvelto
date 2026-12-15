// Speed split (15 Dec 2026): every registered generated-tool spec
// must have a per-slug loader, or its page would render nothing.
import { describe, expect, it } from 'vitest';
import { GENERATED_TOOL_SPECS } from '../../tools/specs/index';
import { hasGeneratedTool, loadGeneratedTool } from '../../tools/specs/loaders';

describe('generated-tool spec loaders', () => {
  it('covers every registered spec slug', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      expect(hasGeneratedTool(spec.slug), spec.slug).toBe(true);
    }
    expect(hasGeneratedTool('translate')).toBe(false);
    expect(hasGeneratedTool('no-such-tool')).toBe(false);
  });

  it('loads a spec by slug', async () => {
    const spec = await loadGeneratedTool('percentage-calculator');
    expect(spec?.slug).toBe('percentage-calculator');
    expect(await loadGeneratedTool('no-such-tool')).toBeUndefined();
  });
});
