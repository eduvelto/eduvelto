// Remove AI Metadata — unit tests (Images batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  detectMetadataMarkers, hasAnyMetadata, isSupportedStripImage, metadataSummary,
  stripMime, stripOutputName, validateStripFormat,
} from '../../tools/imageMetadataStrip';

function bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

describe('detectMetadataMarkers', () => {
  it('finds EXIF in a JPEG APP1 header', () => {
    const head = new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x10]);
    const rest = bytes('Exif\0\0II*\0');
    const all = new Uint8Array(head.length + rest.length);
    all.set(head, 0);
    all.set(rest, head.length);
    expect(detectMetadataMarkers(all).exif).toBe(true);
  });

  it('finds XMP and JUMBF/C2PA markers', () => {
    const markers = detectMetadataMarkers(bytes('...http://ns.adobe.com/xap/1.0/...jumbf...c2pa...'));
    expect(markers.xmp).toBe(true);
    expect(markers.jumbf).toBe(true);
    expect(markers.exif).toBe(false);
  });

  it('finds IPTC Photoshop blocks', () => {
    expect(detectMetadataMarkers(bytes('Photoshop 3.0 8BIM')).iptc).toBe(true);
  });

  it('reports nothing for clean bytes', () => {
    expect(detectMetadataMarkers(bytes('plain pixels, no metadata here'))).toEqual({
      exif: false, xmp: false, jumbf: false, iptc: false,
    });
  });

  it('hasAnyMetadata / metadataSummary agree', () => {
    const markers = detectMetadataMarkers(bytes('Exif\0\0 ... jumbf'));
    expect(hasAnyMetadata(markers)).toBe(true);
    expect(metadataSummary(markers)).toEqual(['EXIF', 'C2PA']);
    expect(hasAnyMetadata({ exif: false, xmp: false, jumbf: false, iptc: false })).toBe(false);
    expect(metadataSummary({ exif: false, xmp: false, jumbf: false, iptc: false })).toEqual([]);
  });
});

describe('isSupportedStripImage / naming', () => {
  it('accepts canvas-decodable types, rejects HEIC and PDF', () => {
    expect(isSupportedStripImage(new Blob([], { type: 'image/png' }), 'a.png')).toBe(true);
    expect(isSupportedStripImage(new Blob([], { type: 'image/jpeg' }), 'a.jpg')).toBe(true);
    expect(isSupportedStripImage(new Blob([], { type: 'image/webp' }), 'a.webp')).toBe(true);
    expect(isSupportedStripImage(new Blob([], { type: 'image/heic' }), 'a.heic')).toBe(false);
    expect(isSupportedStripImage(new Blob([], { type: 'application/pdf' }), 'a.pdf')).toBe(false);
    expect(isSupportedStripImage(new Blob([]), 'photo.JPG')).toBe(true);
  });

  it('names the clean copy with the chosen format', () => {
    expect(stripOutputName('IMG_1234.jpg', 'png')).toBe('IMG_1234-clean.png');
    expect(stripOutputName('a/b/photo.webp', 'jpeg')).toBe('photo-clean.jpg');
    expect(stripOutputName('plain', 'webp')).toBe('plain-clean.webp');
    expect(() => stripOutputName('a.png', 'gif' as never)).toThrow(/PNG, JPG or WebP/);
    expect(stripMime('jpeg')).toBe('image/jpeg');
    expect(() => validateStripFormat('tiff')).toThrow();
  });
});
