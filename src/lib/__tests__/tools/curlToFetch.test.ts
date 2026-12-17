// Eduvelto — Curl to Fetch tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { curlToFetch, parseCurl, tokenizeCurl } from '../../tools/curlToFetch';

describe('curlToFetch tokeniser', () => {
  it('splits single quotes literally', () => {
    expect(tokenizeCurl(`curl -d '{"a": 1}' https://x.example`)).toEqual([
      'curl',
      '-d',
      '{"a": 1}',
      'https://x.example',
    ]);
  });

  it('keeps spaces inside double quotes', () => {
    expect(tokenizeCurl('curl -H "Authorization: Bearer abc 123" https://x.example')).toEqual([
      'curl',
      '-H',
      'Authorization: Bearer abc 123',
      'https://x.example',
    ]);
  });

  it('decodes $... strings like bash', () => {
    expect(tokenizeCurl(String.raw`curl --data $'a\nb' https://x.example`)).toEqual([
      'curl',
      '--data',
      'a\nb',
      'https://x.example',
    ]);
  });

  it('treats a backslash-newline as a line continuation', () => {
    expect(tokenizeCurl('curl https://x.example \\\n  -X POST')).toEqual(['curl', 'https://x.example', '-X', 'POST']);
  });

  it('joins quotes in the middle of a word', () => {
    expect(tokenizeCurl(`curl https://x.example/a'b'c`)).toEqual(['curl', 'https://x.example/abc']);
  });
});

describe('curlToFetch', () => {
  it('converts a plain GET', () => {
    const r = curlToFetch('curl https://api.example.com/users');
    expect(r).not.toBeNull();
    expect(r?.url).toBe('https://api.example.com/users');
    expect(r?.method).toBe('GET');
    expect(r?.code).toContain('fetch("https://api.example.com/users")');
    expect(r?.code).toContain('await response.json()');
  });

  it('converts POST with a JSON body to JSON.stringify of an object', () => {
    const r = curlToFetch(`curl -X POST https://api.example.com/users -H "Content-Type: application/json" -d '{"name": "Mizan"}'`);
    expect(r?.method).toBe('POST');
    expect(r?.code).toContain('method: "POST"');
    expect(r?.code).toContain('"Content-Type": "application/json"');
    expect(r?.code).toContain('JSON.stringify({');
    expect(r?.code).toContain('"name": "Mizan"');
  });

  it('adds Content-Type: application/json for --json', () => {
    const r = curlToFetch(`curl --json '{"a": 1}' https://api.example.com/x`);
    expect(r?.method).toBe('POST');
    expect(r?.code).toContain('"Content-Type": "application/json"');
  });

  it('infers POST from a body without -X', () => {
    const r = curlToFetch(`curl -d 'a=1' https://api.example.com/x`);
    expect(r?.method).toBe('POST');
  });

  it('encodes basic login as a Basic header', () => {
    const r = curlToFetch('curl -u admin:secret https://api.example.com/x');
    // base64("admin:secret")
    expect(r?.code).toContain('"Authorization": "Basic YWRtaW46c2VjcmV0"');
  });

  it('builds FormData for -F fields and notes file fields', () => {
    const r = curlToFetch(`curl -F name=Mizan -F photo=@face.png https://api.example.com/upload`);
    expect(r?.code).toContain('const formData = new FormData();');
    expect(r?.code).toContain('formData.append("name", "Mizan");');
    expect(r?.code).toContain('body: formData,');
    expect(r?.notes.some((n) => n.code === 'file-upload-formdata')).toBe(true);
  });

  it('appends data to the query string with -G', () => {
    const r = curlToFetch(`curl -G -d 'q=hello' https://api.example.com/search`);
    expect(r?.url).toBe('https://api.example.com/search?q=hello');
    expect(r?.method).toBe('GET');
    expect(r?.code).not.toContain('body:');
  });

  it('maps -I to HEAD', () => {
    const r = curlToFetch('curl -I https://example.com/');
    expect(r?.method).toBe('HEAD');
  });

  it('notes --insecure instead of dropping it silently', () => {
    const r = curlToFetch('curl -k https://example.com/');
    expect(r?.notes.some((n) => n.code === 'insecure')).toBe(true);
    expect(r?.code).toContain('// Note:');
  });

  it('notes an unknown option with its name', () => {
    const r = curlToFetch('curl --socks5 localhost:1080 https://example.com/');
    expect(r?.notes.some((n) => n.code === 'unknown-option' && n.option === '--socks5')).toBe(true);
  });

  it('supports the .then() style', () => {
    const r = curlToFetch('curl https://example.com/', { style: 'then' });
    expect(r?.code).toContain('.then((response) => response.json())');
    expect(r?.code).not.toContain('await');
  });

  it('supports --data-urlencode as URLSearchParams', () => {
    const r = curlToFetch(`curl --data-urlencode 'q=hello world' https://example.com/search`);
    expect(r?.code).toContain('new URLSearchParams({');
    expect(r?.code).toContain('"q": "hello world"');
  });

  it('returns null for a non-curl command and for a missing URL', () => {
    expect(curlToFetch('wget https://example.com/')).toBeNull();
    expect(curlToFetch('curl')).toBeNull();
    expect(curlToFetch('')).toBeNull();
  });

  it('parseCurl keeps headers in order and reads --header=name: value', () => {
    const p = parseCurl('curl --header="X-A: 1" -H "X-B: 2" https://example.com/');
    expect(p?.headers).toEqual([
      { name: 'X-A', value: '1' },
      { name: 'X-B', value: '2' },
    ]);
  });
});

describe('depth13 curl fixes', () => {
  it('--upload-file and -T consume the file name and imply PUT', () => {
    for (const cmd of [
      'curl --upload-file f.txt https://example.com/up',
      'curl -T f.txt https://example.com/up',
    ]) {
      const parsed = parseCurl(cmd);
      expect(parsed?.url).toBe('https://example.com/up');
      expect(parsed?.method).toBe('PUT');
      expect(parsed?.notes.some((n) => n.code === 'upload-file')).toBe(true);
    }
  });
  it('warns that -d @file reads from disk, but --data-raw stays literal', () => {
    expect(parseCurl('curl -d @data.json https://example.com')?.notes).toContainEqual({
      code: 'data-file',
      option: '@data.json',
    });
    expect(
      parseCurl('curl --data-raw @data.json https://example.com')?.notes.some(
        (n) => n.code === 'data-file',
      ),
    ).toBe(false);
  });
  it('percent-encodes bare --data-urlencode content', () => {
    expect(curlToFetch('curl --data-urlencode "hello world & friends" https://example.com')?.code)
      .toContain('hello%20world%20%26%20friends');
  });
  it('strips -F modifiers from field values', () => {
    const parsed = parseCurl('curl -F "file=@a.png;type=image/png" https://example.com');
    expect(parsed?.formFields).toEqual([{ name: 'file', value: 'a.png', isFile: true }]);
  });
});
