// Eduvelto — role setup (Step 5).
//
// Shown after Google sign-in when the account has NO profile document
// yet: the user picks ONE role (student / teacher / guardian) and fills
// the role's academic fields, then the profile is created with that
// role. The AuthProvider does NOT auto-create a profile while this
// page is open (see lib/auth.tsx — role-setup hold), so the role
// choice is never lost to a default 'student' document.
// Nobody can pick admin / moderator / owner here — those roles are not
// offered, and the rules reject them at creation anyway.
import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { db } from '../firebase';
import { PageShell } from '../components/PageShell';
import { strings } from '../i18n/strings';
import { clearStoredRoleSetupHold, releaseProfileCreationHold, useAuth } from '../lib/auth';
import { getReturnTo } from '../lib/loginReturn';
import { ensureUserProfile } from '../lib/profile';
import type { EducationType, ProfileEdit } from '../lib/profile';
import { T, useLanguage } from '../i18n/LanguageContext';

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  margin: '6px 0 14px',
  fontSize: 16,
  border: '1px solid var(--line-strong)',
  borderRadius: 6,
};

const buttonStyle: React.CSSProperties = {
  padding: '10px 18px',
  fontSize: 16,
  borderRadius: 6,
  border: 'none',
  background: '#0a3d2c',
  color: '#fff',
  cursor: 'pointer',
};

const EDUCATION_TYPES: { value: EducationType; bn: string; en: string }[] = [
  { value: 'general', bn: 'সাধারণ', en: 'General' },
  { value: 'madrasa', bn: 'মাদ্রাসা', en: 'Madrasa' },
  { value: 'technical', bn: 'কারিগরি', en: 'Technical' },
  { value: 'higher', bn: 'উচ্চশিক্ষা', en: 'Higher' },
  { value: 'other', bn: 'অন্যান্য', en: 'Other' },
];

type RoleChoice = 'student' | 'teacher' | 'parent';

export default function RoleSetupPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Sections audit (24 Nov 2026): after role setup, return to the page
  // the user came from when one was passed along (legacy Google flow).
  const returnTo = getReturnTo(location) ?? '/dashboard';
  const { t } = useLanguage();
  const d = strings.dashboard;
  const [role, setRole] = useState<RoleChoice>('student');
  const [educationType, setEducationType] = useState<EducationType>('general');
  const [board, setBoard] = useState('');
  const [institution, setInstitution] = useState('');
  const [academicSession, setAcademicSession] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [phone, setPhone] = useState('');
  const [teachingLevel, setTeachingLevel] = useState('');
  const [subjects, setSubjects] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The stored role-setup hold has served its purpose once this page
  // mounts (the auth listener already consumed the in-memory flag) —
  // clear it so a later sign-in is unaffected. The in-memory flag
  // stays set until the profile is created below.
  useEffect(() => {
    clearStoredRoleSetupHold();
  }, []);

  if (loading) {
    return (
      <PageShell titleBn={d.rolePickerTitle.bn} titleEn={d.rolePickerTitle.en}>
        <p>{t(strings.common.loading)}</p>
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell titleBn={d.rolePickerTitle.bn} titleEn={d.rolePickerTitle.en}>
        <p>{t(strings.profile.notSignedIn)}</p>
        <p>
          <Link to="/login">{t(strings.auth.loginTitle)}</Link>
        </p>
      </PageShell>
    );
  }

  if (profile) {
    return (
      <PageShell titleBn={d.rolePickerTitle.bn} titleEn={d.rolePickerTitle.en}>
        <p>{t({ bn: 'আপনার প্রোফাইল ইতিমধ্যে তৈরি আছে।', en: 'Your profile already exists.' })}</p>
        <p>
          <Link to="/dashboard">{t({ bn: 'ড্যাশবোর্ডে যান →', en: 'Go to your dashboard →' })}</Link>
        </p>
      </PageShell>
    );
  }

  async function onSubmit(e: FormEvent): Promise<void> {
    e.preventDefault();
    if (!db || !user) return;
    setError(null);
    if (role === 'parent' && phone.trim().length < 11) {
      setError(t({ bn: 'অভিভাবকের ফোন নম্বর আবশ্যক (কমপক্ষে ১১ সংখ্যা)।', en: 'A guardian phone number is required (at least 11 digits).' }));
      return;
    }
    if (role === 'teacher' && (!subjects.trim() || !qualifications.trim())) {
      setError(t({ bn: 'শিক্ষকের কমপক্ষে একটি বিষয় ও একটি যোগ্যতা লাগবে।', en: 'A teacher needs at least one subject and one qualification.' }));
      return;
    }
    const fields: ProfileEdit = {
      educationType,
      board: board.trim() || null,
      institution: institution.trim() || null,
      academicSession: academicSession.trim() || null,
      curriculum: curriculum.trim() || null,
      classLevel: classLevel.trim() || null,
      department: department.trim() || null,
      semester: semester.trim() || null,
    };
    if (role === 'parent') fields.phone = phone.trim();
    if (role === 'teacher') {
      fields.teachingLevel = teachingLevel.trim() || null;
      fields.subjects = subjects.split(',').map((s) => s.trim()).filter(Boolean);
      fields.qualifications = qualifications.trim() || null;
    }
    setBusy(true);
    try {
      await ensureUserProfile(db, user, undefined, { role, fields });
      releaseProfileCreationHold();
      navigate(returnTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'প্রোফাইল তৈরি করা যায়নি।', en: 'Could not create the profile.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell titleBn={d.rolePickerTitle.bn} titleEn={d.rolePickerTitle.en}>
      <p style={{ color: 'var(--ink-soft)' }}>
        {t({
          bn: 'একটি ভূমিকা বাছাই করুন — পরে এটি নিজে বদলানো যায় না।',
          en: 'Choose one role — you cannot change it yourself later.',
        })}
      </p>
      <form onSubmit={onSubmit}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {(
            [
              ['student', d.roleStudent],
              ['teacher', d.roleTeacher],
              ['parent', d.roleGuardian],
            ] as [RoleChoice, { bn: string; en: string }][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              style={{
                ...buttonStyle,
                background: role === value ? '#0A1F44' : '#fff',
                color: role === value ? '#fff' : '#0A1F44',
                border: '1px solid var(--heading)',
              }}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <label>
          <T bn={strings.profile.educationType.bn} en={strings.profile.educationType.en} />
          <select
            style={inputStyle}
            value={educationType}
            onChange={(e) => setEducationType(e.target.value as EducationType)}
          >
            {EDUCATION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                <T bn={t.bn} en={t.en} />
              </option>
            ))}
          </select>
        </label>
        <label>
          <T bn={strings.profile.board.bn} en={strings.profile.board.en} />
          <input style={inputStyle} type="text" value={board} onChange={(e) => setBoard(e.target.value)} placeholder={t({ bn: 'যেমন: National University', en: 'e.g.: National University' })} />
        </label>
        <label>
          <T bn={strings.profile.institution.bn} en={strings.profile.institution.en} />
          <input style={inputStyle} type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} />
        </label>
        <label>
          <T bn={d.academicSession.bn} en={d.academicSession.en} />
          <input style={inputStyle} type="text" value={academicSession} onChange={(e) => setAcademicSession(e.target.value)} placeholder={t({ bn: 'যেমন: 2025-26', en: 'e.g.: 2025-26' })} />
        </label>
        <label>
          <T bn={d.curriculum.bn} en={d.curriculum.en} />
          <input style={inputStyle} type="text" value={curriculum} onChange={(e) => setCurriculum(e.target.value)} placeholder={t({ bn: 'যেমন: NCTB 2023, NU 2013-14', en: 'e.g.: NCTB 2023, NU 2013-14' })} />
        </label>
        <label>
          <T bn={strings.profile.classLevel.bn} en={strings.profile.classLevel.en} />
          <input style={inputStyle} type="text" value={classLevel} onChange={(e) => setClassLevel(e.target.value)} placeholder={t({ bn: 'যেমন: Class 5, SSC, 3rd Year', en: 'e.g.: Class 5, SSC, 3rd Year' })} />
        </label>
        <label>
          <T bn={strings.profile.department.bn} en={strings.profile.department.en} />
          <input style={inputStyle} type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder={t({ bn: 'যেমন: Science, English', en: 'e.g.: Science, English' })} />
        </label>
        {educationType === 'higher' ? (
          <label>
            <T bn={d.semester.bn} en={d.semester.en} />
            <input style={inputStyle} type="text" value={semester} onChange={(e) => setSemester(e.target.value)} placeholder={t({ bn: 'যেমন: 1st Semester', en: 'e.g.: 1st Semester' })} />
          </label>
        ) : null}
        {role === 'parent' ? (
          <label>
            <T bn={d.phone.bn} en={d.phone.en} /> *
            <input style={inputStyle} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t({ bn: 'যেমন: 01XXXXXXXXX', en: 'e.g.: 01XXXXXXXXX' })} />
          </label>
        ) : null}
        {role === 'teacher' ? (
          <>
            <label>
              <T bn={d.teachingLevel.bn} en={d.teachingLevel.en} />
              <input style={inputStyle} type="text" value={teachingLevel} onChange={(e) => setTeachingLevel(e.target.value)} placeholder={t({ bn: 'যেমন: Honours', en: 'e.g.: Honours' })} />
            </label>
            <label>
              <T bn={d.subjects.bn} en={d.subjects.en} /> * <T bn="(কমা দিয়ে আলাদা করুন)" en="(comma-separated)" />
              <input style={inputStyle} type="text" value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder={t({ bn: 'যেমন: English, Mathematics', en: 'e.g.: English, Mathematics' })} />
            </label>
            <label>
              <T bn={d.qualifications.bn} en={d.qualifications.en} /> *
              <input style={inputStyle} type="text" value={qualifications} onChange={(e) => setQualifications(e.target.value)} placeholder={t({ bn: 'যেমন: M.A. in English', en: 'e.g.: M.A. in English' })} />
            </label>
            <p style={{ color: 'var(--ink-soft)' }}>
              <T bn={strings.auth.teacherRegisterNote.bn} en={strings.auth.teacherRegisterNote.en} />
            </p>
          </>
        ) : null}
        {error ? <p style={{ color: 'var(--error)' }}>{error}</p> : null}
        <button style={buttonStyle} type="submit" disabled={busy}>
          {busy ? <T bn={strings.common.loading.bn} en={strings.common.loading.en} /> : <T bn={strings.common.save.bn} en={strings.common.save.en} />}
        </button>
      </form>
    </PageShell>
  );
}
