// Eduvelto — Gitignore generator tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildGitignore, gitignoreSetById, GITIGNORE_SETS } from '../../tools/gitignoreGenerator';

describe('gitignoreGenerator', () => {
  it('offers the expected sets across the four categories', () => {
    const ids = GITIGNORE_SETS.map((s) => s.id);
    for (const id of ['node', 'python', 'java', 'go', 'rust', 'ruby', 'php', 'dotnet', 'android', 'flutter', 'react', 'django', 'laravel', 'wordpress', 'terraform', 'vscode', 'intellij', 'macos', 'windows', 'linux']) {
      expect(ids).toContain(id);
    }
    expect(gitignoreSetById('node')?.category).toBe('language');
    expect(gitignoreSetById('vscode')?.category).toBe('editor');
    expect(gitignoreSetById('macos')?.category).toBe('os');
  });

  it('builds a Node file under its own heading', () => {
    const out = buildGitignore(['node']);
    expect(out).toContain('# Node.js');
    expect(out).toContain('/node_modules');
    expect(out).toContain('.env');
    expect(out).toContain('!.env.example');
    expect(out).toContain('npm-debug.log*');
  });

  it('builds a Python file with venv and cache rules', () => {
    const out = buildGitignore(['python']);
    expect(out).toContain('# Python');
    expect(out).toContain('__pycache__/');
    expect(out).toContain('.venv/');
    expect(out).toContain('.pytest_cache/');
  });

  it('keeps each selected set under its own heading, in canonical order', () => {
    const out = buildGitignore(['macos', 'node']);
    expect(out.indexOf('# Node.js')).toBeLessThan(out.indexOf('# macOS'));
    expect(out).toContain('# Node.js');
    expect(out).toContain('# macOS');
  });

  it('writes a shared line such as .DS_Store only once', () => {
    const out = buildGitignore(['node', 'macos', 'react']);
    const matches = out.split('\n').filter((line) => line === '.DS_Store');
    expect(matches).toHaveLength(1);
  });

  it('ignores unknown set ids', () => {
    expect(buildGitignore(['no-such-set'])).toBe('');
  });

  it('appends custom patterns under a Custom heading', () => {
    const out = buildGitignore(['node'], ['secret-keys.txt', 'my-notes/']);
    expect(out).toContain('# Custom');
    expect(out).toContain('secret-keys.txt');
    expect(out).toContain('my-notes/');
  });

  it('returns an empty string when nothing is selected', () => {
    expect(buildGitignore([])).toBe('');
    expect(buildGitignore([], [])).toBe('');
  });

  it('keeps .env.example even when both Node and Python are selected', () => {
    const out = buildGitignore(['node', 'python']);
    const matches = out.split('\n').filter((line) => line === '!.env.example');
    expect(matches).toHaveLength(1);
    expect(out).toContain('.env');
  });
});
