// Eduvelto — Admin: WhatsApp inbox + broadcast (29 Nov 2026,
// /admin/whatsapp).
//
// Owner/admin only (route sits under AdminGuard in App.tsx; the
// whatsappMessages + whatsappOptIns read rules are isAdmin()).
// Three sections:
//
//   1. Status — live Worker config (token set? webhook verify token
//      set? Firestore store ready?) + the owner steps still pending
//      (template approval, webhook subscription, logo upload).
//      Nothing here claims a step is done unless the Worker reports
//      it or the owner confirmed it.
//   2. Inbox — conversations from whatsappMessages (newest first).
//      Reply is free-form ONLY inside Meta's 24h window from the
//      customer's last message; outside it the reply must be a
//      template (name + parameters). Every incoming message is also
//      auto-forwarded to the owner's personal WhatsApp by the Worker
//      (template) — the forward status shows on each message.
//   3. Broadcast — template broadcast to opted-in numbers only.
//      Dry-run counts recipients and sends nothing. The real send
//      button stays DISABLED until the owner approves the recipient
//      list + the marketing template (the server enforces the same
//      gate — the button is not the only protection).

import { useEffect, useMemo, useState } from 'react';
import { formatBnNumber, formatTime } from '../lib/admin';
import { useLanguage } from '../i18n/LanguageContext';
import { EmptyAdminBox, ErrorBox, LoadingBox, requireDb } from '../components/AdminShared';
import {
  WHATSAPP_DAILY_TEMPLATE,
  WHATSAPP_FORWARD_TEMPLATE,
  WHATSAPP_MESSAGING_LIMIT_PER_DAY,
  WHATSAPP_PHONE_NUMBER_ID,
  WHATSAPP_RECEIPT_TEMPLATE,
  WHATSAPP_SENDER_NUMBER,
  WHATSAPP_WABA_ID,
} from '../lib/whatsapp';
import {
  canReplyFreeForm,
  fetchWhatsappMessages,
  fetchWhatsappOptIns,
  getWhatsappStatus,
  groupWhatsappConversations,
  markWhatsappMessageRead,
  sendWhatsappBroadcast,
  sendWhatsappReply,
  type WhatsappFunctionResult,
} from '../lib/whatsappAdmin';
import type { WhatsappMessage, WhatsappOptIn, WhatsappWorkerStatus } from '../lib/whatsapp';

type Conversation = ReturnType<typeof groupWhatsappConversations>[number];

function statusText(value: boolean, isBn: boolean): string {
  return value ? (isBn ? 'চালু' : 'On') : (isBn ? 'বাকি' : 'Pending');
}

export default function AdminWhatsappPage() {
  const { lang, t } = useLanguage();
  const [messages, setMessages] = useState<WhatsappMessage[] | null>(null);
  const [optIns, setOptIns] = useState<WhatsappOptIn[] | null>(null);
  const [workerStatus, setWorkerStatus] = useState<WhatsappWorkerStatus | null>(null);
  const [statusError, setStatusError] = useState('');
  const [error, setError] = useState('');
  const [selectedWaId, setSelectedWaId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [templateParams, setTemplateParams] = useState('');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState('');
  const [broadcastTemplate, setBroadcastTemplate] = useState(WHATSAPP_DAILY_TEMPLATE);
  const [broadcastParams, setBroadcastParams] = useState('');
  const [dryRun, setDryRun] = useState<{ recipients: number; sample: string[] } | null>(null);
  const [broadcastBusy, setBroadcastBusy] = useState(false);
  const [broadcastError, setBroadcastError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const db = requireDb();
        const [m, o] = await Promise.all([fetchWhatsappMessages(db), fetchWhatsappOptIns(db)]);
        if (!cancelled) {
          setMessages(m);
          setOptIns(o);
        }
      } catch {
        if (!cancelled) {
          setError(
            t({
              bn: 'WhatsApp-এর তথ্য লোড করা যায়নি — পরে আবার চেষ্টা করুন।',
              en: 'The WhatsApp data could not be loaded — please try again later.',
            }),
          );
        }
      }
      const st = await getWhatsappStatus();
      if (!cancelled) {
        if (st.ok) setWorkerStatus(st.status);
        else setStatusError(st.error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const conversations = useMemo(
    () => (messages === null ? [] : groupWhatsappConversations(messages)),
    [messages],
  );
  const selected: Conversation | null =
    selectedWaId === null ? null : (conversations.find((c) => c.waId === selectedWaId) ?? null);
  const freeForm = selected !== null && canReplyFreeForm(selected);

  function openConversation(c: Conversation): void {
    setSelectedWaId(c.waId);
    setSendResult('');
    setReplyText('');
    setTemplateName('');
    setTemplateParams('');
    const unread = c.messages.filter((m) => m.direction === 'in' && m.readAt === null);
    void Promise.all(unread.map((m) => markWhatsappMessageRead(m.id).catch(() => undefined))).then(() => {
      setMessages((prev) =>
        prev === null
          ? prev
          : prev.map((m) =>
              unread.some((u) => u.id === m.id) ? { ...m, readAt: new Date().toISOString() } : m,
            ),
      );
    });
  }

  async function sendReply(): Promise<void> {
    if (selected === null || sending) return;
    const to = selected.waId;
    let result: WhatsappFunctionResult;
    setSending(true);
    setSendResult('');
    try {
      if (freeForm) {
        const text = replyText.trim();
        if (text === '') {
          setSendResult(t({ bn: 'উত্তর লিখুন।', en: 'Write a reply first.' }));
          setSending(false);
          return;
        }
        result = await sendWhatsappReply(to, { type: 'text', text });
      } else {
        const name = templateName.trim();
        if (!/^[a-z0-9_]{1,128}$/.test(name)) {
          setSendResult(
            t({
              bn: 'টেমপ্লেটের নাম ছোট হাতের অক্ষর, সংখ্যা ও _ দিয়ে লিখুন (যেমন eduvelto_store_receipt)।',
              en: 'Template names use lowercase letters, digits and _ only (e.g. eduvelto_store_receipt).',
            }),
          );
          setSending(false);
          return;
        }
        const parameters = templateParams
          .split('\n')
          .map((p) => p.trim())
          .filter((p) => p !== '')
          .slice(0, 10);
        result = await sendWhatsappReply(to, { type: 'template', name, language: 'bn', parameters });
      }
    } finally {
      setSending(false);
    }
    if (!result.ok) {
      setSendResult(
        t({ bn: `পাঠানো যায়নি — ${result.error}`, en: `Could not send — ${result.error}` }),
      );
      return;
    }
    const nowIso = new Date().toISOString();
    const sent: WhatsappMessage = {
      id: result.messageId ?? `local-${Date.now()}`,
      waId: to,
      direction: 'out',
      type: freeForm ? 'text' : 'template',
      body: freeForm ? replyText.trim() : templateName.trim(),
      templateName: freeForm ? null : templateName.trim(),
      messageId: result.messageId ?? '',
      status: 'sent',
      forwardStatus: 'skipped',
      forwardMessageId: null,
      conversationId: to,
      timestamp: nowIso,
      createdAt: nowIso,
      repliedAt: null,
      replyMessageId: null,
      forwardedAt: null,
      readAt: nowIso,
    };
    setMessages((prev) => (prev === null ? [sent] : [sent, ...prev]));
    setReplyText('');
    setTemplateParams('');
    setSendResult(t({ bn: 'পাঠানো হয়েছে।', en: 'Sent.' }));
  }

  async function runDryRun(): Promise<void> {
    setBroadcastBusy(true);
    setBroadcastError('');
    setDryRun(null);
    const parameters = broadcastParams
      .split('\n')
      .map((p) => p.trim())
      .filter((p) => p !== '')
      .slice(0, 10);
    const res = await sendWhatsappBroadcast({
      template: broadcastTemplate.trim() || WHATSAPP_DAILY_TEMPLATE,
      language: 'bn',
      parameters,
      dryRun: true,
    });
    setBroadcastBusy(false);
    if (!res.ok) {
      setBroadcastError(
        t({ bn: `ড্রাই-রান হয়নি — ${res.error}`, en: `Dry-run failed — ${res.error}` }),
      );
      return;
    }
    const recipients = typeof res.recipients === 'number' ? res.recipients : 0;
    const sample = Array.isArray(res.sample) ? (res.sample as string[]) : [];
    setDryRun({ recipients, sample });
  }

  return (
    <div>
      <h1 className="ev-admin-page-title">
        {t({ bn: 'WhatsApp ইনবক্স', en: 'WhatsApp Inbox' })}
      </h1>
      <p className="ev-admin-note">
        {t({
          bn: `বিজনেস নম্বর +${WHATSAPP_SENDER_NUMBER} (Eduvelto)। কাস্টমারের মেসেজ এলে Worker সেটা এখানে জমা করে এবং মালিকের ব্যক্তিগত WhatsApp-এ টেমপ্লেট দিয়ে ফরোয়ার্ড করে। উত্তর ফ্রি-ফরমে দেওয়া যায় শুধু কাস্টমারের শেষ মেসেজের ২৪ ঘণ্টার মধ্যে — তার পরে টেমপ্লেট লাগবে। এই তালিকা শুধু মালিকের জন্য, পাবলিক নয়।`,
          en: `Business number +${WHATSAPP_SENDER_NUMBER} (Eduvelto). When a customer messages, the Worker stores it here and forwards it to the owner's personal WhatsApp as a template. A free-form reply is allowed only within 24 hours of the customer's last message — after that, a template is required. This list is owner-only, not public.`,
        })}
      </p>

      <h2 style={{ fontSize: 18, margin: '20px 0 8px' }}>{t({ bn: 'সংযোগের অবস্থা', en: 'Connection status' })}</h2>
      {workerStatus === null && !statusError ? (
        <LoadingBox label={t({ bn: 'অবস্থা দেখা হচ্ছে…', en: 'Checking status…' })} />
      ) : null}
      {statusError ? (
        <ErrorBox
          message={t({
            bn: `Worker-এর অবস্থা দেখা যায়নি — ${statusError}। Worker ডেপ্লয় + Pages env var (WHATSAPP_WORKER_URL) হয়েছে কি না দেখুন।`,
            en: `Could not check the Worker status — ${statusError}. Check whether the Worker is deployed and the Pages env var (WHATSAPP_WORKER_URL) is set.`,
          })}
        />
      ) : null}
      {workerStatus !== null ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 8 }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'API টোকেন', en: 'API token' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}>{statusText(workerStatus.configured, lang === 'bn')}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'Webhook verify টোকেন', en: 'Webhook verify token' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}>{statusText(workerStatus.verifyTokenConfigured, lang === 'bn')}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'Firestore সংরক্ষণ', en: 'Firestore storage' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}>{statusText(workerStatus.storeConfigured, lang === 'bn')}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>WABA ID</td>
                <td style={{ padding: '6px 8px 6px 0' }}><code>{WHATSAPP_WABA_ID}</code></td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'ফোন নম্বর ID', en: 'Phone number ID' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}><code>{WHATSAPP_PHONE_NUMBER_ID}</code></td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'দৈনিক লিমিট', en: 'Daily limit' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}>
                  {lang === 'bn'
                    ? `${formatBnNumber(WHATSAPP_MESSAGING_LIMIT_PER_DAY)} জন/২৪ ঘণ্টা`
                    : `${WHATSAPP_MESSAGING_LIMIT_PER_DAY} customers/24h`}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '6px 8px 6px 0' }}>{t({ bn: 'ব্রডকাস্ট', en: 'Broadcast' })}</td>
                <td style={{ padding: '6px 8px 6px 0' }}>
                  {workerStatus.broadcastEnabled
                    ? t({ bn: 'চালু', en: 'Enabled' })
                    : t({ bn: 'বন্ধ — মালিকের অনুমোদন বাকি', en: 'Disabled — owner approval pending' })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
      <p className="ev-admin-note">
        {t({
          bn: `মালিকের বাকি কাজ: টোকেন তৈরি, টেমপ্লেট জমা (${WHATSAPP_RECEIPT_TEMPLATE}, ${WHATSAPP_FORWARD_TEMPLATE}, ${WHATSAPP_DAILY_TEMPLATE}), webhook সাবস্ক্রাইব, নম্বরে Eduvelto logo বসানো — বিস্তারিত handover নোটে।`,
          en: `Owner steps still pending: token creation, template submission (${WHATSAPP_RECEIPT_TEMPLATE}, ${WHATSAPP_FORWARD_TEMPLATE}, ${WHATSAPP_DAILY_TEMPLATE}), webhook subscription, Eduvelto logo on the number — see the handover note for details.`,
        })}
      </p>

      {error ? <ErrorBox message={error} /> : null}

      <h2 style={{ fontSize: 18, margin: '28px 0 8px' }}>
        {t({ bn: 'ইনবক্স', en: 'Inbox' })}
        {messages !== null ? ` (${lang === 'bn' ? formatBnNumber(conversations.length) : conversations.length})` : ''}
      </h2>
      {messages === null && !error ? (
        <LoadingBox label={t({ bn: 'মেসেজ লোড হচ্ছে…', en: 'Loading messages…' })} />
      ) : null}
      {messages !== null && conversations.length === 0 ? (
        <EmptyAdminBox
          bn="এখনো কোনো মেসেজ নেই — কেউ বিজনেস নম্বরে মেসেজ পাঠালে এখানে দেখা যাবে।"
          en="No messages yet — once someone messages the business number, they will appear here."
        />
      ) : null}
      {conversations.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 320px) 1fr', gap: 16 }}>
          <div>
            {conversations.map((c) => {
              const last = c.messages[c.messages.length - 1];
              return (
                <button
                  key={c.waId}
                  type="button"
                  onClick={() => openConversation(c)}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px',
                    marginBottom: 8,
                    borderRadius: 8,
                    border: `1px solid ${selectedWaId === c.waId ? 'var(--accent, #2563eb)' : 'var(--line)'}`,
                    background: selectedWaId === c.waId ? 'var(--surface, #fff)' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>
                    +{c.waId}
                    {c.unread > 0 ? ` (${lang === 'bn' ? formatBnNumber(c.unread) : c.unread})` : ''}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {last?.body ?? ''}
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {last ? formatTime(last.timestamp, lang) : ''}
                  </div>
                </button>
              );
            })}
          </div>
          <div>
            {selected === null ? (
              <EmptyAdminBox
                bn="উত্তর দিতে বাম থেকে একটি কথোপকথন বেছে নিন।"
                en="Pick a conversation on the left to reply."
              />
            ) : (
              <>
                <div style={{ maxHeight: 360, overflowY: 'auto', marginBottom: 12 }}>
                  {selected.messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        marginBottom: 8,
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--line)',
                        background: m.direction === 'out' ? 'var(--surface, #f8fafc)' : 'transparent',
                      }}
                    >
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {m.direction === 'out'
                          ? t({ bn: 'আপনি', en: 'You' })
                          : `+${m.waId}`}
                        {' • '}
                        {formatTime(m.timestamp, lang)}
                        {m.direction === 'in' ? ` • ${t({ bn: 'ফরোয়ার্ড', en: 'Forward' })}: ${m.forwardStatus}` : ''}
                        {m.templateName ? ` • ${m.templateName}` : ''}
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{m.body}</div>
                    </div>
                  ))}
                </div>
                {freeForm ? (
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    placeholder={t({ bn: 'উত্তর লিখুন…', en: 'Write a reply…' })}
                    style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
                  />
                ) : (
                  <>
                    <p className="ev-admin-note">
                      {t({
                        bn: '২৪ ঘণ্টা পেরিয়ে গেছে — ফ্রি-ফরম উত্তর দেওয়া যাবে না। অনুমোদিত টেমপ্লেটের নাম ও প্যারামিটার (প্রতি লাইনে একটি) দিন।',
                        en: 'The 24h window has passed — a free-form reply is not allowed. Give an approved template name and parameters (one per line).',
                      })}
                    </p>
                    <input
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="eduvelto_store_receipt"
                      style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)', marginBottom: 8 }}
                    />
                    <textarea
                      value={templateParams}
                      onChange={(e) => setTemplateParams(e.target.value)}
                      rows={3}
                      placeholder={t({ bn: 'প্যারামিটার — প্রতি লাইনে একটি', en: 'Parameters — one per line' })}
                      style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
                    />
                  </>
                )}
                <p style={{ marginTop: 8 }}>
                  <button type="button" className="ev-btn ev-btn-sm" onClick={() => void sendReply()} disabled={sending}>
                    {sending
                      ? t({ bn: 'পাঠানো হচ্ছে…', en: 'Sending…' })
                      : t({ bn: 'উত্তর পাঠান', en: 'Send reply' })}
                  </button>
                </p>
                {sendResult ? <p style={{ color: 'var(--muted)' }}>{sendResult}</p> : null}
              </>
            )}
          </div>
        </div>
      ) : null}

      <h2 style={{ fontSize: 18, margin: '28px 0 8px' }}>
        {t({ bn: 'ডেইলি ব্রডকাস্ট', en: 'Daily broadcast' })}
        {optIns !== null
          ? ` (${lang === 'bn' ? formatBnNumber(optIns.filter((o) => o.active).length) : optIns.filter((o) => o.active).length})`
          : ''}
      </h2>
      <p className="ev-admin-note">
        {t({
          bn: 'শুধু যারা opt-in করেছে তাদেরই ব্রডকাস্ট যায় — কেনা বা সংগ্রহ করা তালিকায় কখনো নয়। পাঠানো বন্ধ আছে যতক্ষণ না মালিক প্রাপকের তালিকা + মার্কেটিং টেমপ্লেট অনুমোদন করেন। ড্রাই-রান শুধু সংখ্যা গোনে, কিছু পাঠায় না।',
          en: 'Broadcasts go only to people who opted in — never to a bought or scraped list. Sending stays disabled until the owner approves the recipient list + the marketing template. Dry-run only counts, it sends nothing.',
        })}
      </p>
      {optIns === null && !error ? (
        <LoadingBox label={t({ bn: 'opt-in তালিকা লোড হচ্ছে…', en: 'Loading the opt-in list…' })} />
      ) : null}
      {optIns !== null && optIns.filter((o) => o.active).length === 0 ? (
        <EmptyAdminBox
          bn="এখনো কোনো opt-in নেই — প্রাপকের তালিকা অনুমোদনের পর এখানে সংখ্যা দেখা যাবে।"
          en="No opt-ins yet — the count will appear here once the recipient list is approved."
        />
      ) : null}
      <div style={{ display: 'grid', gap: 8, maxWidth: 560 }}>
        <label>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t({ bn: 'টেমপ্লেট', en: 'Template' })}</span>
          <input
            value={broadcastTemplate}
            onChange={(e) => setBroadcastTemplate(e.target.value)}
            style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
          />
        </label>
        <label>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            {t({ bn: 'প্যারামিটার — প্রতি লাইনে একটি (তারিখ, গতকালের ভিজিটর, আজকের নতুন)', en: 'Parameters — one per line (date, yesterday’s visitors, today’s highlight)' })}
          </span>
          <textarea
            value={broadcastParams}
            onChange={(e) => setBroadcastParams(e.target.value)}
            rows={3}
            style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
          />
        </label>
        <p style={{ margin: 0, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="ev-btn ev-btn-sm" onClick={() => void runDryRun()} disabled={broadcastBusy}>
            {broadcastBusy
              ? t({ bn: 'গোনা হচ্ছে…', en: 'Counting…' })
              : t({ bn: 'ড্রাই-রান — কতজন পাবে দেখুন', en: 'Dry-run — see how many would receive it' })}
          </button>
          <button
            type="button"
            className="ev-btn ev-btn-sm"
            disabled
            title={t({
              bn: 'মালিকের অনুমোদন না হওয়া পর্যন্ত ব্রডকাস্ট পাঠানো বন্ধ।',
              en: 'Broadcast sending is disabled until the owner approves it.',
            })}
          >
            {t({ bn: 'ব্রডকাস্ট পাঠান (বন্ধ)', en: 'Send broadcast (disabled)' })}
          </button>
        </p>
        {dryRun !== null ? (
          <p style={{ color: 'var(--muted)' }}>
            {t({
              bn: `ড্রাই-রান: ${formatBnNumber(dryRun.recipients)} জন পাবে। কিছু পাঠানো হয়নি।`,
              en: `Dry-run: ${dryRun.recipients} recipients would receive it. Nothing was sent.`,
            })}
          </p>
        ) : null}
        {broadcastError ? <ErrorBox message={broadcastError} /> : null}
      </div>
    </div>
  );
}
