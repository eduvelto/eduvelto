// PDF page organizer — plan logic + organizePdfPages engine tests
// (16 Dec 2026, quality batch B). Fixtures are real pdf-lib PDFs with
// distinct page widths so order/delete/duplicate are provable.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  createOrganizePlan,
  duplicateOrganizeItem,
  normalizeRotation,
  organizePdfPages,
  reverseOrganizePlan,
  rotateOrganizeItem,
  setOrganizeItemDeleted,
  summarizeOrganizePlan,
} from '../../tools/pdfPageOps';

async function makePdf(widths: number[], rotations: number[] = []): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  widths.forEach((w, i) => {
    const page = doc.addPage([w, 600]);
    page.drawText(`Page ${i + 1}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
    if (rotations[i]) page.setRotation(degrees(rotations[i]));
  });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageInfo(blob: Blob): Promise<Array<{ width: number; rotation: number }>> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPages().map((p) => ({ width: p.getWidth(), rotation: p.getRotation().angle }));
}

describe('organizer plan (pure)', () => {
  it('creates an identity plan and rejects a bad page count', () => {
    expect(createOrganizePlan(3)).toEqual([
      { id: 'page-1', sourcePage: 1, rotation: 0, deleted: false },
      { id: 'page-2', sourcePage: 2, rotation: 0, deleted: false },
      { id: 'page-3', sourcePage: 3, rotation: 0, deleted: false },
    ]);
    expect(() => createOrganizePlan(0)).toThrow(/page count/);
  });

  it('normalizes rotation to 0/90/180/270', () => {
    expect(normalizeRotation(0)).toBe(0);
    expect(normalizeRotation(90)).toBe(90);
    expect(normalizeRotation(360)).toBe(0);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(450)).toBe(90);
  });

  it('rotates one item by +90 steps and wraps, without mutating the plan', () => {
    const plan = createOrganizePlan(2);
    const once = rotateOrganizeItem(plan, 0);
    expect(once[0].rotation).toBe(90);
    expect(plan[0].rotation).toBe(0);
    const full = rotateOrganizeItem(rotateOrganizeItem(rotateOrganizeItem(once, 0), 0), 0);
    expect(full[0].rotation).toBe(0);
    expect(() => rotateOrganizeItem(plan, 5)).toThrow(/outside/);
  });

  it('deletes and restores an item', () => {
    const deleted = setOrganizeItemDeleted(createOrganizePlan(3), 1, true);
    expect(deleted.map((p) => p.deleted)).toEqual([false, true, false]);
    const restored = setOrganizeItemDeleted(deleted, 1, false);
    expect(restored.every((p) => !p.deleted)).toBe(true);
  });

  it('duplicates an item after itself with a fresh id, never born deleted', () => {
    let plan = setOrganizeItemDeleted(createOrganizePlan(2), 0, true);
    plan = duplicateOrganizeItem(plan, 0, 'copy-1');
    expect(plan.map((p) => p.sourcePage)).toEqual([1, 1, 2]);
    expect(plan[1]).toEqual({ id: 'copy-1', sourcePage: 1, rotation: 0, deleted: false });
    expect(() => duplicateOrganizeItem(plan, 0, 'copy-1')).toThrow(/fresh/);
  });

  it('reverses the plan and summarizes kept/deleted/rotated/duplicated', () => {
    let plan = createOrganizePlan(3);
    plan = duplicateOrganizeItem(plan, 2, 'copy-9');
    plan = rotateOrganizeItem(plan, 0);
    plan = setOrganizeItemDeleted(plan, 1, true);
    expect(reverseOrganizePlan(plan).map((p) => p.sourcePage)).toEqual([3, 3, 2, 1]);
    expect(summarizeOrganizePlan(plan)).toEqual({
      total: 4, kept: 3, deleted: 1, rotated: 1, duplicated: 1,
    });
  });
});

describe('organizePdfPages (engine)', () => {
  it('reorders, deletes and duplicates in one build, with real progress', async () => {
    let plan = createOrganizePlan(3); // widths 400, 500, 600
    plan = setOrganizeItemDeleted(plan, 1, true); // drop page 2 (500)
    plan = duplicateOrganizeItem(plan, 2, 'copy-1'); // page 3 twice
    plan = reverseOrganizePlan(plan); // 3, 3, 2(deleted), 1
    const progress: Array<[number, number]> = [];
    const out = await organizePdfPages(await makePdf([400, 500, 600]), plan, (d, t) => progress.push([d, t]));
    expect((await pageInfo(out)).map((p) => p.width)).toEqual([600, 600, 400]);
    expect(progress).toEqual([[1, 3], [2, 3], [3, 3]]);
  });

  it('adds rotation on top of the source page rotation', async () => {
    // Source page 1 already carries 90°; +90 in the plan must land at 180°.
    const plan = rotateOrganizeItem(createOrganizePlan(2), 0, 90);
    const out = await organizePdfPages(await makePdf([400, 500], [90, 0]), plan);
    expect((await pageInfo(out)).map((p) => p.rotation)).toEqual([180, 0]);
  });

  it('refuses to build when every page is deleted', async () => {
    let plan = createOrganizePlan(2);
    plan = setOrganizeItemDeleted(setOrganizeItemDeleted(plan, 0, true), 1, true);
    await expect(organizePdfPages(await makePdf([400, 500]), plan)).rejects.toThrow(/at least one page/);
  });

  it('rejects an out-of-range source page and a non-90 rotation', async () => {
    const bad = [{ id: 'x', sourcePage: 9, rotation: 0, deleted: false }];
    await expect(organizePdfPages(await makePdf([400]), bad)).rejects.toThrow(/out of range/);
    const badRot = [{ id: 'x', sourcePage: 1, rotation: 45, deleted: false }];
    await expect(organizePdfPages(await makePdf([400]), badRot)).rejects.toThrow(/0, 90, 180 or 270/);
  });
});
