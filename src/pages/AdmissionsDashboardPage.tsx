// Eduvelto — Admission Candidate Dashboard (NU-5, 22 Nov 2026;
// design doc §5.10, §8).
//
// ROUTE DECISION (NU-Q6, FINAL): `/admissions/dashboard` — the
// section-scoped dashboard, following Job's `/jobs/dashboard`
// precedent; the roadmap's `/dashboard/admissions` predates that
// pattern. Recorded in team/nu-admission-status.md.
//
// The full dashboard (17 items, §8) is NU-11 — this page is the
// honest placeholder for it: it lists the 17 items as PLANNED, with
// no numbers, no progress, no results — because none of that data
// exists yet. It links to what DOES exist today (the NU hub, the
// profile). It never shows a fake streak, score or rank.

import { useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { loginState } from '../lib/loginReturn';
import { PageShell, EmptyState } from '../components/PageShell';
import { LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import { NU_HUB_ROUTE } from '../lib/nuStructure';


export default function AdmissionsDashboardPage() {
  const { t } = useLanguage();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const { user, profile } = useAuth();
  return (
    <PageShell titleBn="আমার ভর্তি ড্যাশবোর্ড" titleEn="My Admission Dashboard" wide hideHomeLink>
      <p style={{ marginTop: 0 }}>
        <Link to="/admissions" style={{ fontWeight: 600 }}>
          {t({ bn: '← ভর্তি প্রস্তুতি', en: '← Admission Preparation' })}
        </Link>
      </p>
      {!user ? (
        <div>
          <EmptyState
            bn="ভর্তি ড্যাশবোর্ড দেখতে লগইন করুন।"
            en="Sign in to see your admission dashboard."
          />
          <p style={{ marginTop: 12 }}>
            <LinkButton to="/login" state={back} variant="primary">
              {t({ bn: 'লগইন করুন', en: 'Sign in' })}
            </LinkButton>
          </p>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
            {t({
              bn: `স্বাগতম${profile?.displayName ? `, ${profile.displayName}` : ''} — ভর্তি প্রস্তুতির সবকিছু এখান থেকে শুরু করুন।`,
              en: `Welcome${profile?.displayName ? `, ${profile.displayName}` : ''} — start your admission preparation from here.`,
            })}
          </p>
          <EmptyState
            bn="এখনো কোনো অগ্রগতি, ফলাফল বা মক নেই — তাই এখানে কোনো সংখ্যা দেখানো হয়নি। অনুশীলন ও মক শুরু হলে আপনার আসল অগ্রগতি এখানে আসবে।"
            en="There is no progress, result or mock yet — so no number is shown here. Once practice and mocks begin, your real progress will appear here."
          />
          <p style={{ marginTop: 16 }}>
            <LinkButton to={NU_HUB_ROUTE} variant="primary">
              {t({ bn: 'জাতীয় বিশ্ববিদ্যালয় হাবে যান', en: 'Go to the National University hub' })} →
            </LinkButton>{' '}
            <LinkButton to="/profile" variant="outline">
              {t({ bn: 'প্রোফাইল দেখুন', en: 'View profile' })}
            </LinkButton>
          </p>
        </div>
      )}
    </PageShell>
  );
}
