// Eduvelto Speak — Mithu's Shop (Phase B, 1 Dec 2026).
//
// Spend EARNED gems on accessories for Mithu (cap, scarf, headphones,
// star badge). Gems only — never money, never a purchase. Buying also
// equips the item; any owned item can be equipped or taken off.

import { useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Button, Card } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { SPEAK_ACCESSORIES } from '../../lib/speakCourse';
import {
  buyAccessory,
  equipAccessory,
  loadSpeakState,
} from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

export default function SpeakShopPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());

  return (
    <PageShell titleBn="মিঠুর সাজ" titleEn="Mithu’s Shop" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'মিঠুর সাজ' : 'Mithu’s Shop' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={140} accessory={state.activeAccessory} />
        <p style={{ flex: 1, minWidth: 220, fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
          {lang === 'bn'
            ? 'পাঠ আর খেলা থেকে অর্জিত রত্ন দিয়ে মিঠুর জন্য সাজ কিনুন। টাকা দিয়ে কিছু কেনা যায় না — শুধু শিখে অর্জন করা যায়।'
            : 'Spend gems earned from lessons and games on outfits for Mithu. Nothing here costs money — only learning earns it.'}
        </p>
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {SPEAK_ACCESSORIES.map((item) => {
          const owned = state.accessories.includes(item.id);
          const equipped = state.activeAccessory === item.id;
          return (
            <Card key={item.id}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <MithuMascot mood="happy" size={64} accessory={item.id} />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
                    {lang === 'bn' ? item.nameBn : item.nameEn}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                    {lang === 'bn' ? `◆ ${item.cost} রত্ন` : `◆ ${item.cost} gems`}
                    {equipped ? (lang === 'bn' ? ' · পরা আছে' : ' · equipped') : ''}
                  </div>
                </div>
                {equipped ? (
                  <Button
                    aria-label={lang === 'bn' ? `${item.nameBn} খুলে ফেলুন` : `Take off ${item.nameEn}`}
                    onClick={() => {
                      const next = equipAccessory(state, null);
                      if (next) setState(next);
                    }}
                  >
                    {lang === 'bn' ? 'খুলে ফেলুন' : 'Take off'}
                  </Button>
                ) : owned ? (
                  <Button
                    aria-label={lang === 'bn' ? `${item.nameBn} পরান` : `Equip ${item.nameEn}`}
                    onClick={() => {
                      const next = equipAccessory(state, item.id);
                      if (next) setState(next);
                    }}
                  >
                    {lang === 'bn' ? 'পরান' : 'Equip'}
                  </Button>
                ) : (
                  <Button
                    aria-label={lang === 'bn' ? `${item.nameBn} কিনুন (${item.cost} রত্ন)` : `Buy ${item.nameEn} (${item.cost} gems)`}
                    disabled={state.gems < item.cost}
                    onClick={() => {
                      const next = buyAccessory(state, item.id);
                      if (next) setState(next);
                    }}
                  >
                    {lang === 'bn' ? `কিনুন (${item.cost} রত্ন)` : `Buy (${item.cost} gems)`}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
