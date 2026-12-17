// Eduvelto — Admit Card Checklist tool UI.
// Pure logic in src/lib/tools/admitCardChecklist.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ADMIT_CARD_ITEMS, checklistProgress, isDuplicateChecklistItem } from '../../lib/tools/admitCardChecklist';
import {
  CopyBtn, Tiles, ToolSection, inputStyle, noteStyle, resultStyle,
} from './eduToolUi';

export function AdmitCardChecklistTool() {
  const { t } = useLanguage();
  const [checked, setChecked] = useState<string[]>([]);
  const [extra, setExtra] = useState<{ id: string; bn: string; en: string; category: string }[]>([]);
  const [newItem, setNewItem] = useState('');
  const [addError, setAddError] = useState(false);
  const items = useMemo(() => [...ADMIT_CARD_ITEMS, ...extra], [extra]);

  const addCustom = () => {
    const v = newItem.trim();
    if (!v) return;
    if (isDuplicateChecklistItem(items, v)) { setAddError(true); return; }
    setAddError(false);
    setExtra((prev) => [...prev, { id: `custom-${Date.now()}`, bn: v, en: v, category: 'custom' }]);
    setNewItem('');
  };

  const progress = checklistProgress(checked, items);

  const toggle = (id: string) =>
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const remaining = items.filter((i) => !checked.includes(i.id));
  const copyText = remaining.length === 0
    ? t({ bn: 'সব প্রস্তুত!', en: 'All ready!' })
    : t({ bn: 'বাকি আছে:\n', en: 'Still to pack:\n' }) + remaining.map((i) => `• ${t({ bn: i.bn, en: i.en })}`).join('\n');

  return (
    <ToolSection id="admit-checklist-title" titleBn="প্রবেশপত্র চেকলিস্ট" titleEn="Admit Card Checklist"
      descBn="পরীক্ষার দিনের জন্য প্রয়োজনীয় জিনিসের চেকলিস্ট বানান।"
      descEn="Make a checklist of everything needed on exam day.">
      <Tiles items={[
        { label: t({ bn: 'প্রস্তুত', en: 'Packed' }), value: `${progress.done} / ${progress.total}` },
        { label: t({ bn: 'অগ্রগতি', en: 'Progress' }), value: `${progress.percent}%` },
        { label: t({ bn: 'বাকি', en: 'Remaining' }), value: String(progress.total - progress.done) },
      ]} />
      <div style={{ marginTop: 14, height: 12, borderRadius: 999, background: 'var(--line)', overflow: 'hidden' }}>
        <div style={{ width: `${progress.percent}%`, height: '100%', background: 'var(--teal-deep)', transition: 'width 0.2s' }} />
      </div>
      {progress.allDone ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'সব প্রস্তুত — শুভকামনা!', en: 'All packed — good luck!' })}</strong></p>
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
        {items.map((item) => (
          <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', flex: 1, cursor: 'pointer', minWidth: 0 }}>
              <input type="checkbox" checked={checked.includes(item.id)} onChange={() => toggle(item.id)} style={{ width: 20, height: 20, flexShrink: 0 }} />
              <span style={{ fontSize: 15, overflowWrap: 'anywhere', textDecoration: checked.includes(item.id) ? 'line-through' : 'none', color: checked.includes(item.id) ? 'var(--muted)' : 'var(--heading)' }}>
                {t({ bn: item.bn, en: item.en })}
              </span>
            </label>
            {item.category === 'custom' ? (
              <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '4px 10px', fontSize: 13 }}
                aria-label={t({ bn: `${item.bn} সরান`, en: `Remove ${item.en}` })}
                onClick={() => {
                  setExtra((prev) => prev.filter((x) => x.id !== item.id));
                  setChecked((prev) => prev.filter((x) => x !== item.id));
                }}>
                {t({ bn: 'সরান', en: 'Remove' })}
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input style={{ ...inputStyle, flex: 1, minWidth: 0 }} type="text" value={newItem}
          onChange={(e) => { setNewItem(e.target.value); setAddError(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
          placeholder={t({ bn: 'নিজের জিনিস যোগ করুন', en: 'Add your own item' })} />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          onClick={addCustom}>
          {t({ bn: 'যোগ করুন', en: 'Add' })}
        </button>
      </div>
      {addError ? (
        <p style={{ ...noteStyle, color: '#b3261e' }} role="alert">
          {t({ bn: 'এই জিনিসটি তালিকায় আগেই আছে।', en: 'That item is already on the list.' })}
        </p>
      ) : null}
      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <CopyBtn text={copyText} labelBn="বাকিগুলো কপি করুন" labelEn="Copy remaining" />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
          onClick={() => setChecked([])}>
          {t({ bn: 'টিক মুছুন', en: 'Clear ticks' })}
        </button>
      </div>
      <p style={noteStyle}>{t({ bn: 'পরীক্ষার আগের রাতে ব্যাগ গুছিয়ে রাখুন। টিকগুলো সংরক্ষণ হয় না — পাতা বন্ধ করলে তালিকা নতুন করে শুরু হবে, তাই বাকিগুলো কপি করে রাখতে পারেন।', en: 'Pack your bag the night before the exam. Ticks are not saved — closing the page starts the list fresh, so copy the remaining items if you need them later.' })}</p>
    </ToolSection>
  );
}
