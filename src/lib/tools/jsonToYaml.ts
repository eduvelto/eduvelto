// Eduvelto — JSON to YAML logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Thin wrapper over the shared yamlData emitter: JSON
// becomes clean, readable YAML, strings quoted only where YAML needs
// it, multi-line text as a literal block. The YAML written here reads
// back to the same JSON.

import { jsonToYaml as emitYaml } from './yamlData';

export function convertJsonToYaml(text: string): string {
  if (text.trim() === '') throw new Error('Empty input — paste some JSON first.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Invalid JSON.');
  }
  return emitYaml(parsed);
}
