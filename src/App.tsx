import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { loginState } from './lib/loginReturn';
import { useAuth } from './lib/auth';
import {
  adsActive,
  getBannerPlacementForPath,
  getBannerReservePx,
  getBottomNavOffsetPx,
  isPreviewHost,
} from './lib/adsConfig';
// AdSlot is lazy: ad code must not block first paint (PageSpeed, 16 Dec 2026).
const AdSlot = lazy(() => import('./components/AdSlot'));
import BottomNav from './components/BottomNav';
import CookieConsentBanner from './components/CookieConsentBanner';
import HeaderNav from './components/HeaderNav';
import Footer from './components/Footer';
import InstallAppPrompt from './components/InstallAppPrompt';
import AppSplash from './components/AppSplash';
import {
  AppVersionBlockedScreen,
  AppVersionUpdateBar,
  isGateExemptPath,
  useAppVersionGate,
} from './components/AppVersionGate';
import { AdminGuard } from './components/AdminGuard';
import { OwnerOnlyGuard } from './components/OwnerOnlyGuard';
import { AppLoadingScreen } from './components/AppLoadingScreen';
import { RouteSeo } from './components/RouteSeo';
import { VisitCounter } from './components/VisitCounter';
import { NuQuestionWorkbenchGuard } from './components/NuQuestionWorkbenchGuard';
import { T, getStoredLanguage, useLanguage } from './i18n/LanguageContext';
import { isSupportedLang, legacyRedirectTarget, removedLangRedirectTarget, resolveRootLang } from './lib/langRouting';
import { isNativeApp } from './lib/isNativeApp';
import { TOOL_CATEGORY_HUB_SLUGS } from './lib/toolCategoryHubSlugs';
import { setupNativeBackButton } from './lib/nativeBackButton';
import { setupPushNotifications } from './lib/pushNotifications';
// SCALE (10k users): route-level code splitting. Before this change the
// first visit downloaded ALL 35 pages in one 909 kB bundle (admin pages
// included, for every visitor). Now the first load is only the shell +
// Home; each route's chunk loads on demand. The header, auth and ad
// shell stay static — they are small and needed on every page.
// EXCEPTION (28 Nov 2026 AdSense-readiness): HomePage is a STATIC
// import, not lazy — while it was lazy, renderToString could not
// resolve it during prerender, so the prerendered homepage body was
// the Suspense fallback ("লোড হচ্ছে…") instead of the real hero,
// hubs and tools. Eager HomePage means the prerender carries the
// real homepage content; every other route stays lazy.
import HomePage from './pages/HomePage';
// Class pages removed (owner order 22 Dec 2026) — ClassIndexPage /
// ClassDashboardPage / ClassSubjectPage / AcademicPracticePage stay
// in the repo as backup (git history too) but are no longer routed;
// /class[...] and /learn/practice[...] 301 to admissions in the
// Pages Function, with the Navigate fallbacks below for dev/preview.
// Eduvelto app (10 Dec 2026, owner-sent mockups): the Android app's
// own screens — NOT the website's pages/layout. Dedicated /app entry.
const AppShell = lazy(() => import('./pages/app/AppShell'));
const AppHomePage = lazy(() => import('./pages/app/AppHomePage'));
const AppScannerPage = lazy(() => import('./pages/app/AppScannerPage'));
const AppScanCameraPage = lazy(() => import('./pages/app/AppScanCameraPage'));
const AppDictionaryPage = lazy(() => import('./pages/app/AppDictionaryPage'));
const AppToolsPage = lazy(() => import('./pages/app/AppToolsPage'));
const AppToolPage = lazy(() => import('./pages/app/AppToolPage'));
const AppFilesPage = lazy(() => import('./pages/app/AppFilesPage'));
const AppStudioPage = lazy(() => import('./pages/app/AppStudioPage'));
const AppStudyPage = lazy(() => import('./pages/app/AppStudyPage'));
const AppAiArtPage = lazy(() => import('./pages/app/AppAiArtPage'));
const JobsPage = lazy(() => import('./pages/JobsPage'));
const JobHubPage = lazy(() => import('./pages/JobHubPage'));
const JobSubjectPage = lazy(() => import('./pages/JobSubjectPage'));
const JobTopicPage = lazy(() => import('./pages/JobTopicPage'));
const JobsCommonPage = lazy(() => import('./pages/JobsCommonPage'));
const JobPracticePage = lazy(() => import('./pages/JobPracticePage'));
const JobMockPage = lazy(() => import('./pages/JobMockPage'));
const JobResultPage = lazy(() => import('./pages/JobResultPage'));
const JobAnalysisPage = lazy(() => import('./pages/JobAnalysisPage'));
const JobSeekerDashboardPage = lazy(() => import('./pages/JobSeekerDashboardPage'));
const JobPlannerPage = lazy(() => import('./pages/JobPlannerPage'));
const JobWrongAnswersPage = lazy(() => import('./pages/JobWrongAnswersPage'));
const JobWrongAnswersPracticePage = lazy(() => import('./pages/JobWrongAnswersPracticePage'));
const JobCircularsPage = lazy(() => import('./pages/JobCircularsPage'));
const JobCircularDetailPage = lazy(() => import('./pages/JobCircularDetailPage'));
const JobCalendarPage = lazy(() => import('./pages/JobCalendarPage'));
const JobNotificationsPage = lazy(() => import('./pages/JobNotificationsPage'));
const JobLiveExamPage = lazy(() => import('./pages/JobLiveExamPage'));
const LiveExamPage = lazy(() => import('./pages/LiveExamPage'));
const JobGuidePage = lazy(() => import('./pages/JobGuidePage'));
const JobPostFamilyPage = lazy(() => import('./pages/JobPostFamilyPage'));
const JobWrittenIndexPage = lazy(() => import('./pages/JobWrittenIndexPage'));
const JobWrittenQuestionPage = lazy(() => import('./pages/JobWrittenQuestionPage'));
const JobModelTestPage = lazy(() => import('./pages/JobModelTestPage'));
const AdminJobQuestionsPage = lazy(() => import('./pages/AdminJobQuestionsPage'));
const AdminLibraryReviewPage = lazy(() => import('./pages/AdminLibraryReviewPage'));
const AdminJobWrittenPage = lazy(() => import('./pages/AdminJobWrittenPage'));
const AdminJobPreviousPage = lazy(() => import('./pages/AdminJobPreviousPage'));
const AdminJobApprovalsPage = lazy(() => import('./pages/AdminJobApprovalsPage'));
const AdminJobSchedulePage = lazy(() => import('./pages/AdminJobSchedulePage'));
const AdminJobResultsPage = lazy(() => import('./pages/AdminJobResultsPage'));
const AdminJobSubjectsPage = lazy(() => import('./pages/AdminJobSubjectsPage'));
const AdminJobExamsPage = lazy(() => import('./pages/AdminJobExamsPage'));
/* AdSense Part 1 (public content, F1 fix): static BCS English practice
   + sample lessons, visible WITHOUT login. No Firestore reads. */
const PublicBcsEnglishPage = lazy(() => import('./pages/PublicBcsEnglishPage'));
/* Question Paper Generator (Milestone 2.5, MVP 25 Nov 2026): routing-
   agnostic page. Mounted at /question-paper-generator for now; the
   parallel SSG branch restructures public routes to /:lang — on merge,
   SSG lands first, then this route moves under the /:lang pattern. */
const QuestionPaperGeneratorPage = lazy(() => import('./pages/QuestionPaperGeneratorPage'));
/* Question Maker landing page (public SEO, Milestone 2.5): routing-
   agnostic mount at /question-maker for now; the SSG branch moves
   public routes under /:lang — SSG merges first, then this route
   moves under that pattern. */
const QuestionMakerLandingPage = lazy(() => import('./pages/QuestionMakerLandingPage'));
/* Pricing page (public, PROPOSED ONLY — Turn 32) + OMR evaluator
   (Turn 32): routing-agnostic mounts at /pricing and /omr-evaluator
   for now; the SSG branch moves public routes under /:lang — SSG
   merges first, then these routes move under that pattern. */
const PricingPage = lazy(() => import('./pages/PricingPage'));
const OmrEvaluatorPage = lazy(() => import('./pages/OmrEvaluatorPage'));
/* Custom paper service (owner 25 Nov 10:50, "koro"): routing-agnostic
   mount at /custom-paper for now; the SSG branch moves public routes
   under /:lang — SSG merges first, then this route moves under that
   pattern. */
const CustomPaperPage = lazy(() => import('./pages/CustomPaperPage'));
/* Question Paper Generator Phase 2 (25 Nov 2026): Sheet Builder,
   Smartboard (+ share view), Contribute, My Orders — same /:lang
   pattern as the generator. Admin queues live under /admin. */
const SheetBuilderPage = lazy(() => import('./pages/SheetBuilderPage'));
const SmartboardPage = lazy(() => import('./pages/SmartboardPage'));
const ContributePage = lazy(() => import('./pages/ContributePage'));
const MyQpgOrdersPage = lazy(() => import('./pages/MyQpgOrdersPage'));
const AdminQpgOrdersPage = lazy(() => import('./pages/AdminQpgOrdersPage'));
const AdminQpgContributionsPage = lazy(() => import('./pages/AdminQpgContributionsPage'));
/* Branded WhatsApp redirect (owner 25 Nov 10:19): eduvelto.com/whatsapp
   hides the number; production is served by the firebase.json 302, this
   route is the dev/preview fallback. */
const WhatsappRedirectPage = lazy(() => import('./pages/WhatsappRedirectPage'));
const PublicLessonPage = lazy(() => import('./pages/PublicLessonPage'));
const LearnHubPage = lazy(() => import('./pages/LearnHubPage'));
const StudyHubPage = lazy(() => import('./pages/StudyHubPage'));
/* Brand-SEO wave 1 (24 Nov 2026): 10 static public guides + 4 trust
   pages. Same pattern as PublicLessonPage — static data, no login,
   zero Firestore reads. Each guide route is explicit (slug prop),
   never derived from a raw URL slug. */
const PublicGuidePage = lazy(() => import('./pages/PublicGuidePage'));
/* World Dictionary (30 Nov 2026): 12-tab dictionary hub + word pages.
   Hub subsumes B2's DictionaryIndexPage (kept in repo as fallback,
   unrouted). Static tab routes rank above the dynamic :word route. */
const DictionaryHubPage = lazy(() => import('./pages/DictionaryHubPage'));
const DictionaryTranslatorPage = lazy(() => import('./pages/dictionary/DictionaryTranslatorPage'));
const DictionaryPronunciationPage = lazy(() => import('./pages/dictionary/DictionaryPronunciationPage'));
const DictionaryExplorerPage = lazy(() => import('./pages/dictionary/DictionaryExplorerPage'));
const DictionarySynonymsPage = lazy(() => import('./pages/dictionary/DictionarySynonymsPage'));
const DictionaryIdiomsPage = lazy(() => import('./pages/dictionary/DictionaryIdiomsPage'));
const DictionaryAcademicPage = lazy(() => import('./pages/dictionary/DictionaryAcademicPage'));
const DictionaryVocabularyPage = lazy(() => import('./pages/dictionary/DictionaryVocabularyPage'));
const DictionaryHistoryPage = lazy(() => import('./pages/dictionary/DictionaryHistoryPage'));
const DictionaryWordOfDayPage = lazy(() => import('./pages/dictionary/DictionaryWordOfDayPage'));
const DictionaryVoiceSearchPage = lazy(() => import('./pages/dictionary/DictionaryVoiceSearchPage'));
const DictionarySpecializedPage = lazy(() => import('./pages/dictionary/DictionarySpecializedPage'));
const DictionarySubmitPage = lazy(() => import('./pages/dictionary/DictionarySubmitPage'));
const DictionaryWordPage = lazy(() => import('./pages/DictionaryWordPage'));
const AdminDictionaryPage = lazy(() => import('./pages/AdminDictionaryPage'));
/* English Course (30 Nov 2026): 5-level course, Level 1 complete.
   Explicit routes (slug/prop pattern, never a raw URL slug). */
const EnglishCourseHubPage = lazy(() => import('./pages/EnglishCourseHubPage'));
const SpeakUnitPage = lazy(() => import('./pages/speak/SpeakUnitPage'));
const SpeakLessonPage = lazy(() => import('./pages/speak/SpeakLessonPage'));
const SpeakGuidebookPage = lazy(() => import('./pages/speak/SpeakGuidebookPage'));
const SpeakReviewPage = lazy(() => import('./pages/speak/SpeakReviewPage'));
const SpeakPlacementPage = lazy(() => import('./pages/speak/SpeakPlacementPage'));
const SpeakExamPage = lazy(() => import('./pages/speak/SpeakExamPage'));
const SpeakCertificatePage = lazy(() => import('./pages/speak/SpeakCertificatePage'));
const SpeakDailyPage = lazy(() => import('./pages/speak/SpeakDailyPage'));
const SpeakRoleplayPage = lazy(() => import('./pages/speak/SpeakRoleplayPage'));
const SpeakShopPage = lazy(() => import('./pages/speak/SpeakShopPage'));
const SpeakGamesPage = lazy(() => import('./pages/speak/SpeakGamesPage'));
const WordMatchingGame = lazy(() => import('./pages/speak/games/WordMatchingGame'));
const SpellingGame = lazy(() => import('./pages/speak/games/SpellingGame'));
const SentenceBuilderGame = lazy(() => import('./pages/speak/games/SentenceBuilderGame'));
const ListenChooseGame = lazy(() => import('./pages/speak/games/ListenChooseGame'));
const KnowledgeQuestGame = lazy(() => import('./pages/speak/games/KnowledgeQuestGame'));
const WordCatchGame = lazy(() => import('./pages/speak/games/WordCatchGame'));
const SpeedQuizGame = lazy(() => import('./pages/speak/games/SpeedQuizGame'));
const AdventurePathGame = lazy(() => import('./pages/speak/games/AdventurePathGame'));
/* Verified Answers Hub (Day 4, 1 Dec 2026): sourced answers with
   official source links + verification dates. Explicit routes,
   slug/prop pattern, never a raw URL slug. */
const VerifiedAnswersHubPage = lazy(() => import('./pages/VerifiedAnswersHubPage'));
const VerifiedAnswerPage = lazy(() => import('./pages/VerifiedAnswerPage'));
/* Eduvelto News (2 Dec 2026): education news only — /news hub +
   one explicit route per story (see src/lib/news.ts). Same static
   data file, same slug/prop pattern as Verified Answers. */
const NewsHubPage = lazy(() => import('./pages/NewsHubPage'));
const NewsArticlePage = lazy(() => import('./pages/NewsArticlePage'));
const ServicesHubPage = lazy(() => import('./pages/ServicesHubPage'));
const ServicesDetailPage = lazy(() => import('./pages/ServicesDetailPage'));
const SportsHubPage = lazy(() => import('./pages/SportsHubPage'));
const SportsMatchPage = lazy(() => import('./pages/SportsMatchPage'));
const GamesHubPage = lazy(() => import('./pages/GamesHubPage'));
const WordleGamePage = lazy(() => import('./pages/games/WordleGamePage'));
const AmarJibonGamePage = lazy(() => import('./pages/games/AmarJibonGamePage'));
const AmarJibon3DGamePage = lazy(() => import('./pages/games/AmarJibon3DGamePage'));
const Game2048Page = lazy(() => import('./pages/games/Game2048Page'));
const SudokuGamePage = lazy(() => import('./pages/games/SudokuGamePage'));
const ReactionGamePage = lazy(() => import('./pages/games/ReactionGamePage'));
const MathDuelGamePage = lazy(() => import('./pages/games/MathDuelGamePage'));
const PerfectCircleGamePage = lazy(() => import('./pages/games/PerfectCircleGamePage'));
const InfiniteAlchemyGamePage = lazy(() => import('./pages/games/InfiniteAlchemyGamePage'));
const HumanBenchmarkGamePage = lazy(() => import('./pages/games/HumanBenchmarkGamePage'));
const SpendBillionGamePage = lazy(() => import('./pages/games/SpendBillionGamePage'));
const SuikaGamePage = lazy(() => import('./pages/games/SuikaGamePage'));
const PasswordGamePage = lazy(() => import('./pages/games/PasswordGamePage'));
const HigherLowerGamePage = lazy(() => import('./pages/games/HigherLowerGamePage'));
const MapPinGamePage = lazy(() => import('./pages/games/MapPinGamePage'));
const RunnerGamePage = lazy(() => import('./pages/games/RunnerGamePage'));
const ColorBlindGamePage = lazy(() => import('./pages/games/ColorBlindGamePage'));
const Drive3DGamePage = lazy(() => import('./pages/games/Drive3DGamePage'));
const NumberMemoryGamePage = lazy(() => import('./pages/games/NumberMemoryGamePage'));
const WordScrambleGamePage = lazy(() => import('./pages/games/WordScrambleGamePage'));
const CreatorHubPage = lazy(() => import('./pages/CreatorHubPage'));
/* Phase 2 (25 Nov 2026): Study Guides hub — /guides lists the 15
   long-form bilingual guides; each has an explicit route below,
   same pattern as the /learn guides (slug prop, never a raw URL). */
const GuidesHubPage = lazy(() => import('./pages/GuidesHubPage'));
const EditorialPolicyPage = lazy(() => import('./pages/EditorialPolicyPage'));
const ContentAccuracyPage = lazy(() => import('./pages/ContentAccuracyPage'));
const CertificatePolicyPage = lazy(() => import('./pages/CertificatePolicyPage'));
const DisclaimerPage = lazy(() => import('./pages/DisclaimerPage'));
const CopyrightPolicyPage = lazy(() => import('./pages/CopyrightPolicyPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const HolidaysPage = lazy(() => import('./pages/HolidaysPage'));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'));
const OpportunityHubPage = lazy(() => import('./pages/OpportunityHubPage'));
const OpportunityDetailPage = lazy(() => import('./pages/OpportunityDetailPage'));
const OpportunityGuidePage = lazy(() => import('./pages/OpportunityGuidePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const RoleSetupPage = lazy(() => import('./pages/RoleSetupPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const StudentDashboardPage = lazy(() => import('./pages/StudentDashboardPage'));
const TeacherDashboardPage = lazy(() => import('./pages/TeacherDashboardPage'));
const GuardianDashboardPage = lazy(() => import('./pages/GuardianDashboardPage'));
const GuardianLinksPage = lazy(() => import('./pages/GuardianLinksPage'));
const TeacherRegisterPage = lazy(() => import('./pages/TeacherRegisterPage'));
const DirectoryPage = lazy(() => import('./pages/DirectoryPage'));
const SubjectPage = lazy(() => import('./pages/SubjectPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const BookPage = lazy(() => import('./pages/BookPage'));
const ChapterPage = lazy(() => import('./pages/ChapterPage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const QuizResultPage = lazy(() => import('./pages/QuizResultPage'));
const FreeQuizPage = lazy(() => import('./pages/FreeQuizPage'));
const RecentRepeatedPage = lazy(() => import('./pages/RecentRepeatedPage'));
const PracticeDraftsPage = lazy(() => import('./pages/PracticeDraftsPage'));
const SyllabusMockPage = lazy(() => import('./pages/SyllabusMockPage'));
const AdmissionUnitPage = lazy(() => import('./pages/AdmissionUnitPage'));
const NursingMockPage = lazy(() => import('./pages/NursingMockPage'));
const VerifyCertificatePage = lazy(() => import('./pages/VerifyCertificatePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AdminAds = lazy(() => import('./pages/AdminAds'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));
const AdminUserDetailPage = lazy(() => import('./pages/AdminUserDetailPage'));
const AdminTeachersPage = lazy(() => import('./pages/AdminTeachersPage'));
const AdminGuardiansPage = lazy(() => import('./pages/AdminGuardiansPage'));
const AdminFeaturesPage = lazy(() => import('./pages/AdminFeaturesPage'));
const AdminBackupPage = lazy(() => import('./pages/AdminBackupPage'));
const AdminAuditPage = lazy(() => import('./pages/AdminAuditPage'));
const AdminNuStructurePage = lazy(() => import('./pages/AdminNuStructurePage'));
const AdminNuSyllabusPage = lazy(() => import('./pages/AdminNuSyllabusPage'));
const AdminNuQuestionsPage = lazy(() => import('./pages/AdminNuQuestionsPage'));
// NU-5: National University admission hub (design §5) — index, hub +
// 8 tabs, group pages, candidate dashboard. Static group routes rank
// above the hub's `:tab` route, so the two never collide.
const AdminLayout = lazy(() => import('./components/AdminLayout'));
const AdminJobsPage = lazy(() => import('./pages/AdminJobsPage'));
const AdminJobCircularsPage = lazy(() => import('./pages/AdminJobCircularsPage'));
const AdminJobCircularEditPage = lazy(() => import('./pages/AdminJobCircularEditPage'));
const AdminJobReportsPage = lazy(() => import('./pages/AdminJobReportsPage'));
const AdminQuestionReportsPage = lazy(() => import('./pages/AdminQuestionReportsPage'));
const AdminJobCorrectionsPage = lazy(() => import('./pages/AdminJobCorrectionsPage'));
const AdminJobDomainsPage = lazy(() => import('./pages/AdminJobDomainsPage'));
const AdminAdmissionsPage = lazy(() => import('./pages/AdminAdmissionsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/AdminAnalyticsPage'));
const AdminReferralsPage = lazy(() => import('./pages/AdminReferralsPage'));
const AdminStorePage = lazy(() => import('./pages/AdminStorePage'));
const AdminWhatsappPage = lazy(() => import('./pages/AdminWhatsappPage'));
const AdminSettingsPage = lazy(() => import('./pages/AdminSettingsPage'));
const OwnerSecurityPage = lazy(() => import('./pages/OwnerSecurityPage'));
const AdminContentPage = lazy(() => import('./pages/AdminContentPage'));
const AdminExamsPage = lazy(() => import('./pages/AdminExamsPage'));
const CeoLayout = lazy(() => import('./components/CeoLayout'));
const CeoHomePage = lazy(() => import('./pages/CeoHomePage'));
const CeoDashboardPage = lazy(() => import('./pages/CeoDashboardPage'));
const CeoStrategyPage = lazy(() => import('./pages/CeoStrategyPage'));
const CeoRevenuePage = lazy(() => import('./pages/CeoRevenuePage'));
const CeoTeamPage = lazy(() => import('./pages/CeoTeamPage'));
const CeoContentPage = lazy(() => import('./pages/CeoContentPage'));
const CeoGrowthPage = lazy(() => import('./pages/CeoGrowthPage'));
const CeoSettingsPage = lazy(() => import('./pages/CeoSettingsPage'));
const CeoApprovalsPage = lazy(() => import('./pages/CeoApprovalsPage'));
const CeoGuideReviewPage = lazy(() => import('./pages/CeoGuideReviewPage'));
const AdminAppVersionPage = lazy(() => import('./pages/AdminAppVersionPage'));
const InstallPage = lazy(() => import('./pages/InstallPage'));
const AiTeacherPage = lazy(() => import('./pages/AiTeacherPage'));
const AiAssistantPage = lazy(() => import('./pages/AiAssistantPage'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const MockExamPage = lazy(() => import('./pages/MockExamPage'));
const RoutinePage = lazy(() => import('./pages/RoutinePage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const SocialPage = lazy(() => import('./pages/SocialPage'));
const HealthPage = lazy(() => import('./pages/HealthPage'));
const HealthMedicinesPage = lazy(() => import('./pages/HealthMedicinesPage'));
const HealthDiseasesPage = lazy(() => import('./pages/HealthDiseasesPage'));
const HealthDoctorsPage = lazy(() => import('./pages/HealthDoctorsPage'));
const HealthHospitalsPage = lazy(() => import('./pages/HealthHospitalsPage'));
const HealthReportPage = lazy(() => import('./pages/HealthReportPage'));
const LifeHubPage = lazy(() => import('./pages/LifeHubPage'));
const LifeBudgetPage = lazy(() => import('./pages/LifeBudgetPage'));
const LifeCalculatorsPage = lazy(() => import('./pages/LifeCalculatorsPage'));
const LifeConvertersPage = lazy(() => import('./pages/LifeConvertersPage'));
const LifePlannerPage = lazy(() => import('./pages/LifePlannerPage'));
const LifePdfToolsPage = lazy(() => import('./pages/LifePdfToolsPage'));
const LifeHealthPage = lazy(() => import('./pages/LifeHealthPage'));
const LifeGovernmentPage = lazy(() => import('./pages/LifeGovernmentPage'));
const LifeTravelPage = lazy(() => import('./pages/LifeTravelPage'));
const LifeServicesPage = lazy(() => import('./pages/LifeServicesPage'));
// 100-Tools Project, Phase 1 (26 Nov 2026): Tools hub + slug-driven
// detail page (one component for all 105 tools; the 8 existing
// tools render their own page via the aliasPage dispatch).
const ToolsHubPage = lazy(() => import('./pages/ToolsHubPage'));
const MathCalculatorsPage = lazy(() => import('./pages/MathCalculatorsPage'));
const ToolCategoryHubPage = lazy(() => import('./pages/ToolCategoryHubPage'));
const ToolsDetailPage = lazy(() => import('./pages/ToolsDetailPage'));
// Growth batch (28 Nov 2026, items 3+4): converter pair pages +
// chrome-free embed pages.
const ConvertPairPage = lazy(() => import('./pages/ConvertPairPage'));
const EmbedToolPage = lazy(() => import('./pages/EmbedToolPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
/* 7-day sprint, Day 6 (26 Nov 2026): Suggestion PDF Store —
// honest coming-soon store (no verified PDF content yet, sales
// gate in lib/orders.ts stays off); same /:lang pattern as
// /support. */
const SuggestionsPage = lazy(() => import('./pages/SuggestionsPage'));
// Digital Store (owner order 29 Nov 2026, 06:32) — the 4 Gumroad
// products sold in BDT via bKash/Nagad TrxID verify + download;
// /digital-products 301-redirects here (see functions/[[path]].js).
const StorePage = lazy(() => import('./pages/StorePage'));
// Medical last-minute note landing page (owner 14 Dec 2026): the
// note's own link shows that note only, not the whole store.
const MedicalNotePage = lazy(() => import('./pages/MedicalNotePage'));
// One landing page per store product (owner order 15 Dec 2026):
// every PDF/product gets its own link, like the medical note.
const StoreProductPage = lazy(() => import('./pages/StoreProductPage'));
// STAGING MERGE (scale #4): FounderPage added as lazy — the scale branch
// was based on f112b5c (pre-founder) and had no /founder route at all;
// main 054c230 + the live site do, so the route is restored here.
const FounderPage = lazy(() => import('./pages/FounderPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ToolsAppPrivacyPage = lazy(() => import('./pages/ToolsAppPrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const WhyEduveltoPage = lazy(() => import('./pages/WhyEduveltoPage'));
const AdmissionsIndexPage = lazy(() => import('./pages/AdmissionsIndexPage'));
const NuHubPage = lazy(() => import('./pages/NuHubPage'));
const NuGroupPage = lazy(() => import('./pages/NuGroupPage'));
const NuSubjectPage = lazy(() => import('./pages/NuSubjectPage'));
const NuTopicPage = lazy(() => import('./pages/NuTopicPage'));
const AdmissionsDashboardPage = lazy(() => import('./pages/AdmissionsDashboardPage'));

// Step 5 — role-based dashboards: /dashboard routes by the signed-in
// user's role. Owner/admin/moderator go to the Owner Admin Dashboard
// (/admin); student → /student, teacher → /teacher, guardian →
// /guardian. A signed-in user with NO profile yet (Google sign-in
// mid-role-setup) goes to /register/role; a signed-out visitor goes
// to /login.
function DashboardRedirect() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return to /dashboard after sign-in.
  const back = loginState(location.pathname + location.search);
  if (loading) return <AppLoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={back} />;
  if (!profile) return <Navigate to="/register/role" replace />;
  if (profile.role === 'owner' || profile.role === 'admin' || profile.role === 'moderator') {
    return <Navigate to="/admin" replace />;
  }
  if (profile.role === 'teacher') return <Navigate to="/teacher" replace />;
  if (profile.role === 'parent') return <Navigate to="/guardian" replace />;
  return <Navigate to="/student" replace />;
}


// BILINGUAL ROUTING (Phase 1, 25 Nov 2026, SSG + bilingual; widened
// to 8 languages 28 Nov 2026, owner order: bn, en, hi, ar, es, pt,
// fr, id):
// public content lives under /:lang (bn | en | hi | ar | es | pt | fr
// | id). Root '/' redirects
// (?lang > localStorage > user profile > browser language, default bn);
// legacy public URLs redirect to /bn/... — in-app via LegacyRedirect
// below, and for direct loads via the firebase.json 301s (which
// evaluate BEFORE rewrites). /app, /admin, /ceo, /login, /register,
// /profile, /dashboard, /student, /teacher, /guardian, /directory,
// /subjects, /quiz, /exam, /routine, /progress and /social stay
// OUTSIDE /:lang (client-only / login-gated) and never redirect.
// ALL real pages stay live — nothing is commented out (Gemini's
// draft App.tsx commented them all out; that must never happen).
// v0.2.2: the Suspense fallback is app-aware. On /app* the lazy
// route chunks load behind the app's own light loader (blue,
// English) — never the website's navy/gold brand block with the
// Bangla tagline, which used to flash on every bottom-nav switch.
function RouteLoadingFallback() {
  const isApp =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/app');
  if (isApp) {
    return (
      <main style={{ maxWidth: 480, margin: '0 auto', padding: '48px 16px', textAlign: 'center', background: '#f8fafc', minHeight: '100dvh' }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: '#2563eb' }}>Eduvelto</div>
        <div style={{ marginTop: 8, fontSize: 14, color: '#64748b' }}>Loading…</div>
      </main>
    );
  }
  // Slow-3G UX (20 Dec 2026): section hubs (news first) get a
  // skeleton that mirrors the real card layout instead of a blank
  // brand block, so the prerender->React handover never reads as a
  // broken/empty page while the route chunk downloads.
  const isNews =
    typeof window !== 'undefined' && /\/(bn|en)\/news\/?$/.test(window.location.pathname);
  if (isNews) {
    return (
      <main aria-busy="true" aria-label="Eduvelto News" style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>Eduvelto News</div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ border: '1px solid var(--border, #e5e0d0)', borderRadius: 12, padding: 16, marginBottom: 12 }}>
            <div style={{ height: 18, width: '72%', borderRadius: 6, background: 'var(--muted, #ccc)', opacity: 0.35, marginBottom: 10 }} />
            <div style={{ height: 13, width: '94%', borderRadius: 6, background: 'var(--muted, #ccc)', opacity: 0.25, marginBottom: 6 }} />
            <div style={{ height: 13, width: '58%', borderRadius: 6, background: 'var(--muted, #ccc)', opacity: 0.25 }} />
          </div>
        ))}
      </main>
    );
  }
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '48px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: 24, fontWeight: 800 }}>Eduvelto</div>
      <div style={{ marginTop: 8, fontSize: 14, color: 'var(--muted)' }}>সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান</div>
    </main>
  );
}

export function RootRedirect() {
  // v0.2.4 (local-assets APK): the bundled app boots at https://localhost/
  // with no network and no /app prefix — inside the native app the root
  // IS the app entry, so go straight to /app. Browsers keep the
  // language-home redirect below. Without this, the local bundle would
  // first paint the website home and only reach the app afterwards.
  if (isNativeApp()) return <Navigate to="/app" replace />;
  const location = useLocation();
  const { profile } = useAuth();
  const params = new URLSearchParams(location.search);
  const lang = resolveRootLang({
    queryLang: params.get('lang'),
    storedLang: getStoredLanguage(),
    profileLang: profile?.language ?? null,
    browserLang: typeof navigator !== 'undefined' ? navigator.language : null,
  });
  params.delete('lang');
  const suffix = params.toString() ? `?${params.toString()}` : '';
  return <Navigate to={`/${lang}${suffix}`} replace />;
}

function LangLayout() {
  const { lang } = useParams<{ lang: string }>();
  const location = useLocation();
  const { syncLanguageFromPath } = useLanguage();
  useEffect(() => {
    if (isSupportedLang(lang)) syncLanguageFromPath(lang);
  }, [lang, syncLanguageFromPath]);
  // ?lang= fix (26 Nov 2026): an old shared link to a prefixed URL
  // (e.g. /bn/jobs/bcs?lang=en) redirects to the clean path — the
  // /:lang segment is the only language carrier. Other params stay.
  const params = new URLSearchParams(location.search);
  if (params.has('lang')) {
    params.delete('lang');
    const suffix = params.toString() ? `?${params.toString()}` : '';
    const target = isSupportedLang(lang)
      ? `${location.pathname}${suffix}`
      : (legacyRedirectTarget(location.pathname) ?? `/en${location.pathname}`) + suffix;
    return <Navigate to={target} replace />;
  }
  const removedTarget = removedLangRedirectTarget(location.pathname);
  if (removedTarget) {
    // Removed site locale (owner order 22 Dec 2026, bn/en only):
    // /es/tools -> /en/tools. The Pages Function 301s this on a full
    // load; this covers client-side navigation to an old link.
    const p2 = new URLSearchParams(location.search);
    p2.delete('lang');
    const s2 = p2.toString() ? `?${p2.toString()}` : '';
    return <Navigate to={`${removedTarget}${s2}`} replace />;
  }
  if (!isSupportedLang(lang)) {
    // A non-language first segment reached the :lang route (a legacy
    // URL the static redirect routes did not outrank): send it
    // through the legacy mapping, else to /en + the same path.
    const stored = getStoredLanguage();
    const target = legacyRedirectTarget(location.pathname, isSupportedLang(stored) ? stored : 'en') ?? `/${isSupportedLang(stored) ? stored : 'en'}${location.pathname}`;
    return <Navigate to={`${target}${location.search}`} replace />;
  }
  return <Outlet />;
}

function LegacyRedirect() {
  const location = useLocation();
  // ?lang= fix (26 Nov 2026): an old shared link (e.g.
  // /jobs/bcs?lang=en) redirects to the clean /:lang path IN THAT
  // language — the param is consumed here, never passed through.
  const params = new URLSearchParams(location.search);
  const queryLang = params.get('lang');
  const stored = getStoredLanguage();
  const lang = isSupportedLang(queryLang) ? queryLang : isSupportedLang(stored) ? stored : 'en';
  params.delete('lang');
  const suffix = params.toString() ? `?${params.toString()}` : '';
  const target = legacyRedirectTarget(location.pathname, lang) ?? '/en';
  return <Navigate to={`${target}${suffix}`} replace />;
}

// D-05 (QA 27 Nov 2026): /bn/login, /bn/register, /bn/register/role,
// /bn/teacher/register and /bn/admission rendered the client-side 404
// page — login/register/admission live OUTSIDE /:lang, so the prefixed
// forms fell through to the :lang catch-all. These redirects (mounted
// as :lang children, before the catch-all) send them to the real
// routes, preserving the query string (?next= return-to included).
// /bn/admission lands on the admissions hub in the same language
// (bare /admission already 301s to /bn/admissions via firebase.json).
function PrefixedAuthRedirect({ to }: { to: string }) {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
}

function PrefixedAdmissionRedirect() {
  const { lang } = useParams<{ lang: string }>();
  const location = useLocation();
  const l = lang === 'bn' || lang === 'en' ? lang : 'bn';
  return <Navigate to={`/${l}/admissions${location.search}`} replace />;
}

// Routes mirror page-map.md + the Phase 2 route list.
// /social is a DESIGN PROPOSAL only (blueprint §7): no live social
// features, no messaging, until safety + moderation are ready.
// /ai-teacher is a scripted demonstration, not live AI (blueprint §5).
// Step 1: the header reflects the auth state, and a suspended account
// (profile isActive === false) sees only the suspended screen — Auth
// login still succeeds, but the app cannot be used (plan Step 1).
// SCROLL RESTORATION (owner bug report 24 Nov 2026 07:58 — "kono button a
// click korle nicher dikhe cole jai"): the app had NO scroll management at
// all, so React Router kept the scroll position across navigations. When
// the new page is data-backed (/library loads 609 books from Firestore)
// the browser's scroll anchoring pins the viewport to the document
// bottom while content grows — a tap on a content link (quick tile,
// section card, sheet link) landed the user at the BOTTOM of the new
// page (measured live 24 Nov: scrollY 53 -> 8222 = max scroll on
// /library; 1500 -> 660 = max scroll on /exam). Taps on fixed-nav links
// did not jump (no anchor in the scrolled content), which is why the bug
// looked like "any button". Fix: reset scroll to the top on every route
// change. The router is a plain BrowserRouter, so react-router's
// <ScrollRestoration/> cannot be used (it needs a data router).
// Back-button scroll positions are not restored by this — the standard
// trade-off; landing at the top of a new page is the correct behaviour.
// Non-navigating taps (sheet open/close, buttons) do not change the
// pathname, so they are unaffected.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// ANDROID BACK BUTTON (owner bug report 24 Nov 2026 09:40): inside the
// Capacitor app, back on any in-app page exited the whole app. The
// native @capacitor/app plugin fires a backButton event; this component
// registers the listener (lib/nativeBackButton.ts) — history.back() when
// there is in-app history, App.exitApp() only on the home page. In a
// normal browser setupNativeBackButton() is a no-op, so the browser back
// button is untouched.
function NativeBackButton() {
  useEffect(() => setupNativeBackButton(), []);
  return null;
}

// Push notifications, Phase A (app audit, 24 Nov 2026): registers for
// push + subscribes to the 'eduvelto-announcements' topic once the
// user is signed in, native-app only (lib/pushNotifications.ts). A
// tap deep-links to notification data `link`. In a browser, or without
// google-services.json in the wrapper, setupPushNotifications() is a
// silent no-op.
function NativePushNotifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!user) return () => undefined;
    return setupPushNotifications(navigate);
  }, [user, navigate]);
  return null;
}

export default function App() {
  const { t } = useLanguage();
  const { profile, suspended, signOut } = useAuth();
  const location = useLocation();
  // FORCED APP UPDATE (owner brief 22 Nov 2026): on every app load the
  // gate fetches config/appVersion from the server (no cache). If this
  // bundled version is below minVersion, the WHOLE shell is replaced by
  // the block screen — no header, nav, footer or routes are usable.
  // /install, /login and /admin/* are exempt (see AppVersionGate), so the
  // owner can always reach the fix. While 'checking'/'unknown' (offline)
  // the app renders normally — fail open, never block on a slow check.
  const { status: appVersionStatus, config: appVersionConfig } = useAppVersionGate();
  if (appVersionStatus === 'blocked' && !isGateExemptPath(location.pathname)) {
    return <AppVersionBlockedScreen config={appVersionConfig} />;
  }
  // Persistent bottom banner (ads placement plan 22 Nov 2026 — see
  // team/ads-placement-plan-2026-11-22.md and lib/adsConfig.ts).
  // getBannerPlacementForPath() decides the variant per route:
  // - null: NO banner at all — login/register, admin, EXAM pages
  //   (23 Nov 2026: NO ads during exams — the 22 Nov small-banner rule
  //   is superseded), AI Teacher pages (the whole page is a conversation
  //   surface), and profile pages.
  // - 'bottom-banner': every other page, INCLUDING quiz/job RESULT
  //   pages (after the quiz ends — "quiz only AFTER the quiz ends").
  //   Mandatory, no off-switch.
  // - 'bottom-banner-small': RETAINED as a code path only; no route
  //   returns it any more.
  // The banner renders nothing until AdSense is configured AND the
  // master switch is on (adsActive). While live — or while its labelled
  // preview placeholder shows on a preview host — the page reserves the
  // banner's height (+ safe-area inset) as bottom padding, so the fixed
  // banner never covers content, buttons or essential controls. When
  // ads are not configured there is no reservation and no gap.
  // 28 Nov 2026 (AdSense-readiness): the reservation applies ONLY
  // once AdSense actually fills the banner (or on a preview host,
  // where the placeholder always shows). An unfilled / not-yet-filled
  // banner is a zero-footprint <ins> — reserving its height would
  // leave a tall empty gap at the bottom of every page.
  const bannerPlacement = getBannerPlacementForPath(location.pathname);
  const bannerLive = bannerPlacement !== null && adsActive(bannerPlacement);
  const bannerReservePx =
    bannerPlacement !== null ? getBannerReservePx(bannerPlacement) : 0;
  // The preview placeholder (labelled, preview host only) also needs
  // its reserved space, or it would cover content in the preview.
  const bannerVisible =
    bannerPlacement !== null && (bannerLive || isPreviewHost());
  // Bottom-nav offset follows the banner's ACTUAL state (owner 24 Nov
  // 2026 07:14): when AdSense reports the bottom banner unfilled the
  // slot collapses to nothing, so the nav must drop to the viewport
  // bottom instead of floating bannerReservePx up over an empty gap
  // with page content visible below it. The AdSlot reports the
  // collapse via onUnfilled (below); a new banner placement remounts
  // the slot, so the flag resets with it.
  const [bottomBannerCollapsed, setBottomBannerCollapsed] = useState(false);
  // True once AdSense reports the bottom banner FILLED (28 Nov 2026
  // AdSense-readiness) — the page reserves the banner height only
  // then; before the fill the slot is zero-footprint and no gap is
  // reserved. Resets with the placement, like the collapsed flag.
  const [bottomBannerFilled, setBottomBannerFilled] = useState(false);
  useEffect(() => {
    setBottomBannerCollapsed(false);
    setBottomBannerFilled(false);
  }, [bannerPlacement]);
  const handleBottomBannerUnfilled = useCallback(() => {
    setBottomBannerCollapsed(true);
  }, []);
  const handleBottomBannerFilled = useCallback(() => {
    setBottomBannerFilled(true);
  }, []);
  const effectiveBannerReservePx = getBottomNavOffsetPx({
    bannerVisible: bannerVisible && (bottomBannerFilled || isPreviewHost()),
    bannerReservePx,
    bannerCollapsed: bottomBannerCollapsed,
  });
  // Cookie consent banner height (owner order 28 Nov 2026): the
  // banner reports its measured height so the shell can reserve it
  // in the bottom padding (--ev-cookie) — page content and footer
  // buttons scroll clear of the banner while it is visible.
  const [cookieBannerHeightPx, setCookieBannerHeightPx] = useState(0);
  // Admin + CEO panels render their own shell (sidebar/top bar/bottom
  // nav) — the public header, footer and BottomNav are hidden there.
  // Growth batch, item 4 (28 Nov 2026): /embed/* pages are chrome-free
  // too (iframe embeds carry only the tool + Powered-by link).
  // Eduvelto app (10 Dec 2026): /app* renders its own app shell
  // (AppShell + AppBottomNav) — no website header/footer/nav/ads.
  const isAdminShell = location.pathname.startsWith('/admin') || location.pathname.startsWith('/ceo') || location.pathname.startsWith('/embed') || location.pathname.startsWith('/app');
  return (
    <div
      className="ev-app-shell"
      style={
        effectiveBannerReservePx > 0 || cookieBannerHeightPx > 0
          ? ({
              '--ev-banner': `${effectiveBannerReservePx}px`,
              '--ev-cookie': `${cookieBannerHeightPx}px`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <ScrollToTop />
      <NativeBackButton />
      <NativePushNotifications />
      {/* Light header (homepage redesign, 21 Nov 2026): Home pill + 4
          section dropdowns + search + dark-mode (Coming Soon) + auth.
          See components/HeaderNav.tsx. Hidden on /admin* and /ceo* —
          those panels render their own shell. */}
      {/* Top sticky greeting bar REMOVED (owner revision 24 Nov 2026):
          the Bismillah/ayah appeared in two places on the homepage.
          The ayah bar itself was REMOVED 25 Nov 2026 (owner: "takbe
          na") and replaced by the announcement ticker below the hero
          on the homepage (components/AnnouncementTicker.tsx). */}
      {isAdminShell ? null : <HeaderNav />}
      {/* Route-level SEO (22 Nov 2026, feature/seo-visibility): title,
          meta description, Open Graph, canonical + JSON-LD per public
          route. Renders nothing on auth/admin/founder routes. */}
      <RouteSeo />
      {/* Free visitor counter (29 Nov 2026): one write per unique
          browser per day, guarded by localStorage. Renders nothing. */}
      <VisitCounter />
      {suspended ? (
        <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ border: '1px solid var(--error)', borderRadius: 8, padding: '20px 16px', background: 'var(--error-bg)' }}>
            <h1 style={{ marginTop: 0, color: 'var(--error)', fontSize: 24 }}>{t({ bn: 'অ্যাকাউন্টটি স্থগিত আছে', en: 'This account is suspended' })}</h1>
            <p>{t({
                bn: 'অ্যাডমিন আপনার অ্যাকাউন্টটি স্থগিত করেছেন। লগইন কাজ করলেও অ্যাপ ব্যবহার করা যাবে না। সাহায্যের জন্য অ্যাডমিনের সঙ্গে যোগাযোগ করুন।',
                en: 'An admin has suspended your account. Sign-in still works, but the app cannot be used. Contact an admin for help.',
              })}</p>
            {profile?.suspendedReason ? (
              <p>
                <strong>{t({ bn: 'স্থগিতের কারণ', en: 'Reason' })}:</strong> {profile.suspendedReason}
              </p>
            ) : null}
            <p style={{ color: 'var(--ink-soft)', fontSize: 14 }}>
              {t({ bn: 'আপিল করতে অ্যাডমিনের সঙ্গে যোগাযোগ করুন (সাপোর্ট পাতা / ইমেইল)। আপনি মালিক হলে: Firebase console → Firestore → users → আপনার ডকুমেন্ট → isActive ফিল্ডটি মুছে দিন (শুধু মালিকের অ্যাকাউন্টের ক্ষেত্রে)।', en: 'To appeal, contact an admin (support page / email). If you are the owner: Firebase console → Firestore → users → your document → delete the isActive field.' })}
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              style={{ padding: '10px 18px', minHeight: 48, fontSize: 16, borderRadius: 6, border: 'none', background: '#142B3B', color: '#fff', cursor: 'pointer' }}
            >
              <T bn="লগআউট" en="Log out" />
            </button>
          </div>
        </main>
      ) : (
        <>
        <InstallAppPrompt />
        {appVersionStatus === 'update-available' ? (
          <AppVersionUpdateBar config={appVersionConfig} />
        ) : null}
        {/* Animated app intro (held bundle, 11 Dec 2026): mounted
            OUTSIDE the lazy Suspense so it paints the moment React
            boots, in the static loader's end state — it only fades
            out. Renders only on /app* (or localhost); null elsewhere. */}
        <AppSplash />
        {/* 28 Nov 2026 (AdSense-readiness): the Suspense fallback is a
            static brand block — NO "লোড হচ্ছে…" text. It is the
            prerendered shell for every lazy route (the homepage
            included, while its chunk loads), and a loading line there
            reads as a stuck page. HomePage itself is now eager, so
            the homepage prerender carries the real content.
            v0.2.2: the fallback is app-aware — on /app* it shows the
            app's own light loader (blue, English), never the
            website's navy/gold brand block with the Bangla tagline. */}
        <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path=":lang" element={<LangLayout />}>
        <Route index element={<HomePage />} />
        {/* Global Search (homepage redesign, 24 Nov 2026): /search?q=…
            searches books + jobs + opportunities + life services. The
            page is deliberately NOT in seo.ts STATIC_ROUTES and is
            disallowed in robots.txt — search result pages are noindex. */}
        <Route path="search" element={<SearchPage />} />
        {/* /skills redirects to the tools hub (28 Nov 2026 completeness
            audit — the /skills section does not exist yet and showed a
            "coming soon" page; the nav no longer lists it).
            /admissions is now the hub index (NU-5) — see below.
            Class pages removed 22 Dec 2026 (owner order): /class and
            /class/* land on admissions (real 301 in the Pages
            Function; this Navigate is the dev/preview fallback). */}
        <Route path="class" element={<Navigate to="../admissions" replace />} />
        <Route path="class/*" element={<Navigate to="../admissions" replace />} />
        <Route path="skills" element={<Navigate to="../tools" replace />} />
        {/* NU admission (NU-5, design §5): index → NU hub (8 tabs) →
            group pages → candidate dashboard. The dashboard and the
            three STATIC group routes sit above the hub's `:tab` route
            (React Router ranks static above dynamic), so
            `/admissions/national-university/science` is the Science
            group page, never the "science" tab. NU-Q6 (final):
            the dashboard is `/admissions/dashboard`. */}
        <Route path="admissions" element={<AdmissionsIndexPage />} />
        {/* Practice drafts (owner order 29 Nov 2026, "sob live koro"):
            the full Admission draft bank (1,097 incl. 120 Nursing) as
            PRACTICE — login-free, static chunks, never Verified. */}
        <Route path="admissions/practice-drafts" element={<PracticeDraftsPage bank="admission" />} />
        {/* Question SEO Phase B (4 Dec 2026): per-group pages —
            /admissions/practice-drafts/:group renders the same page
            with the group preselected from the URL, so each group has
            its own prerendered page + sitemap URL. Static route ranks
            above the :institution/:unit param route below. */}
        <Route path="admissions/practice-drafts/:group" element={<PracticeDraftsPage bank="admission" />} />
        {/* Nursing practice mock (BNMC pattern, owner order 29 Nov
            2026, 22:50): /admissions/nursing/mock?course=bsc|diploma.
            Static route ranks above the :institution/:unit param
            route below, so /admissions/nursing/mock never renders as
            a unit page. */}
        <Route path="admissions/nursing/mock" element={<NursingMockPage />} />
        {/* Job & Admission Prep (owner order 28 Nov 2026, 10:23):
            admission unit hubs — structure only, patterns unverified.
            One param route: static NU routes above rank higher, so
            /admissions/national-university/* still wins. Unknown
            combos render the page's honest "not built yet" state. */}
        <Route path="admissions/:institution/:unit" element={<AdmissionUnitPage />} />
        <Route path="admissions/dashboard" element={<AdmissionsDashboardPage />} />
        <Route path="admissions/national-university" element={<NuHubPage />} />
        <Route path="admissions/national-university/humanities" element={<NuGroupPage group="humanities" />} />
        <Route path="admissions/national-university/science" element={<NuGroupPage group="science" />} />
        <Route path="admissions/national-university/business" element={<NuGroupPage group="business" />} />
        {/* NU-6 (design §5.4): subject → chapter → topic pages. Five
            segments, so they never match the hub's 3-segment `:tab`
            route; a wrong group/subject/topic slug shows the page's
            own honest "not found" card. */}
        <Route path="admissions/national-university/:group/subjects/:subject" element={<NuSubjectPage />} />
        <Route path="admissions/national-university/:group/subjects/:subject/:topic" element={<NuTopicPage />} />
        <Route path="admissions/national-university/:tab" element={<NuHubPage />} />
        {/* Job Preparation (B-1.3): /jobs → hub index, /jobs/common, /jobs/dashboard, /jobs/:exam[/:tab]. /jobs/common and /jobs/dashboard must come before /jobs/:exam. Step 6 subject/topic pages are 4- and 5-segment routes (/jobs/:exam/subjects/:subject[/:topic]) — they cannot match the 3-segment /jobs/:exam/:tab route. */}
        <Route path="jobs" element={<JobsPage />} />
        {/* Job & Admission Prep (owner order 28 Nov 2026, 10:23):
            Recent & Most Repeated (verified pool only) + the
            syllabus-based mock engine. Static routes, before
            /jobs/:exam/:tab below. */}
        <Route path="jobs/recent-repeated" element={<RecentRepeatedPage />} />
        {/* Practice drafts (owner order 29 Nov 2026, "sob live koro"):
            the full Job draft bank as PRACTICE — login-free,
            static chunks, never Verified. Static route, before
            /jobs/:exam/:tab below. */}
        <Route path="jobs/practice-drafts" element={<PracticeDraftsPage bank="job" />} />
        {/* Question SEO Phase B (4 Dec 2026): per-group pages —
            /jobs/practice-drafts/:group renders the same page with the
            group preselected from the URL, so each group has its own
            prerendered page + sitemap URL. Static route, before
            /jobs/:exam/:tab below. */}
        <Route path="jobs/practice-drafts/:group" element={<PracticeDraftsPage bank="job" />} />
        <Route path="jobs/syllabus-mock" element={<SyllabusMockPage />} />
        <Route path="jobs/syllabus-mock/:exam" element={<SyllabusMockPage />} />
        <Route path="jobs/common" element={<JobsCommonPage />} />
        <Route path="jobs/dashboard" element={<JobSeekerDashboardPage />} />
        <Route path="jobs/:exam/subjects/:subject" element={<JobSubjectPage />} />
        <Route path="jobs/:exam/subjects/:subject/:topic" element={<JobTopicPage />} />
        {/* Step 8: practice + result MUST come before /jobs/:exam/:tab
            — otherwise '/jobs/practice/:scope' matches :exam='practice'. */}
        <Route path="jobs/practice/:scope" element={<JobPracticePage />} />
        {/* Step 9: mock MUST come before /jobs/:exam/:tab for the
            same reason — otherwise '/jobs/mock/:mockId' matches
            :exam='mock'. */}
        <Route path="jobs/mock/:mockId" element={<JobMockPage />} />
        <Route path="jobs/result/:attemptId" element={<JobResultPage />} />
        {/* Step 10: analysis MUST come before /jobs/:exam/:tab
            — otherwise '/jobs/analysis' matches :exam='analysis'. */}
        <Route path="jobs/analysis" element={<JobAnalysisPage />} />
        {/* Step 12: planner MUST come before /jobs/:exam/:tab
            — otherwise '/jobs/planner' matches :exam='planner'. */}
        <Route path="jobs/planner" element={<JobPlannerPage />} />
        {/* Step 13: wrong-answer notebook + its re-practice
            session MUST come before /jobs/:exam/:tab — otherwise
            '/jobs/wrong-answers' matches :exam='wrong-answers'. */}
        <Route path="jobs/wrong-answers" element={<JobWrongAnswersPage />} />
        <Route path="jobs/wrong-answers/practice/:topicId" element={<JobWrongAnswersPracticePage />} />
        {/* Step 14: circulars + calendar + notifications MUST come
            before /jobs/:exam/:tab — otherwise '/jobs/circulars'
            matches :exam='circulars'. */}
        <Route path="jobs/circulars" element={<JobCircularsPage />} />
        <Route path="jobs/circulars/:circularId" element={<JobCircularDetailPage />} />
        <Route path="jobs/calendar" element={<JobCalendarPage />} />
        <Route path="jobs/notifications" element={<JobNotificationsPage />} />
        {/* Live Exam (design §6 item 12): MUST come before
            /jobs/:exam/:tab — otherwise '/jobs/live-exam/:exam'
            matches :exam='live-exam'. */}
        <Route path="jobs/live-exam/:exam" element={<JobLiveExamPage />} />
        {/* Job Preparation System (owner brief 24 Nov 2026 20:38):
            11–20 post-family pages, typing simulator, written
            system and model tests MUST come before /jobs/:exam/:tab
            — otherwise '/jobs/grade-11-20/posts/:postSlug' matches
            :exam='grade-11-20', :tab='posts'. */}
        <Route path="jobs/grade-11-20/posts/:postSlug" element={<JobPostFamilyPage />} />
        <Route path="jobs/grade-11-20/typing" element={<Navigate to="../tools/typing-speed-test" replace />} />
        <Route path="jobs/:exam/written" element={<JobWrittenIndexPage />} />
        <Route path="jobs/:exam/written/:questionId" element={<JobWrittenQuestionPage />} />
        <Route path="jobs/model-test" element={<JobModelTestPage />} />
        <Route path="jobs/model-test/:modelTestId" element={<JobModelTestPage />} />
        {/* Step 16: guide pages MUST come before /jobs/:exam/:tab —
            otherwise '/jobs/viva' matches :exam='viva'. */}
        <Route path="jobs/viva" element={<JobGuidePage kind="viva" />} />
        <Route path="jobs/career" element={<JobGuidePage kind="career" />} />
        <Route path="jobs/cv" element={<JobGuidePage kind="cv" />} />
        {/* AdSense Part 1 (public content, F1 fix): static BCS English
            practice (hub + 3 categories) and 2 sample lessons — public,
            no login, no Firestore. Placed with the other specific /jobs
            routes, before /jobs/:exam/:tab, by the file's convention.
            The :category param is validated inside PublicBcsEnglishPage;
            unknown values show an honest not-found, never the raw slug. */}
        <Route path="jobs/bcs/practice/english" element={<PublicBcsEnglishPage />} />
        <Route path="jobs/bcs/practice/english/:category" element={<PublicBcsEnglishPage />} />
        {/* Question Paper Generator (Milestone 2.5 MVP): rebased under
            the /:lang pattern per the merge flag (SSG merged first). */}
        <Route path="question-paper-generator" element={<QuestionPaperGeneratorPage />} />
        {/* Question Maker landing page (public SEO, Milestone 2.5):
            rebased under the /:lang pattern. */}
        <Route path="question-maker" element={<QuestionMakerLandingPage />} />
        {/* Pricing (public) + OMR evaluator (Turn 32): rebased under
            the /:lang pattern. */}
        <Route path="pricing" element={<PricingPage />} />
        <Route path="omr-evaluator" element={<OmrEvaluatorPage />} />
        {/* Custom paper service (owner 25 Nov 10:50): rebased under
            the /:lang pattern. */}
        <Route path="custom-paper" element={<CustomPaperPage />} />
        {/* Question Paper Generator Phase 2 (25 Nov 2026): Sheet
            Builder, Smartboard (+ share view), Contribute, My Orders
            — same /:lang pattern as the generator. */}
        <Route path="sheet-builder" element={<SheetBuilderPage />} />
        <Route path="smartboard" element={<SmartboardPage />} />
        <Route path="smartboard/:boardId" element={<SmartboardPage />} />
        <Route path="contribute" element={<ContributePage />} />
        <Route path="my-orders" element={<MyQpgOrdersPage />} />
        {/* Branded WhatsApp redirect (owner 25 Nov 10:19): visitors see
            only eduvelto.com/whatsapp; production redirect lives in
            firebase.json (302), this route is the dev/preview fallback. */}
        <Route path="whatsapp" element={<WhatsappRedirectPage />} />
        <Route path="learn" element={<LearnHubPage />} />
        {/* Study hub pilot (Phase 3.5, 18 Dec 2026): one entry point
            reusing class/library/guides/English surfaces. */}
        <Route path="study" element={<StudyHubPage />} />
        {/* Class-wise chapter practice removed 22 Dec 2026 (owner
            order, with the class pages): /learn/practice[...] lands
            on admissions (real 301 in the Pages Function; Navigate
            fallback here). The question bank itself is untouched —
            Question Maker / job / admission practice keep using it. */}
        <Route path="learn/practice" element={<Navigate to="../admissions" replace />} />
        <Route path="learn/practice/*" element={<Navigate to="../admissions" replace />} />
        <Route path="learn/bcs-english-tense" element={<PublicLessonPage lesson="tense" />} />
        <Route path="learn/bcs-english-preposition" element={<PublicLessonPage lesson="preposition" />} />
        {/* Brand-SEO wave 1 (24 Nov 2026) + wave 2 (24 Nov 2026) +
            wave 3 (24 Nov 2026) + wave 4 (24 Nov 2026): 29 public guides — explicit routes,
            one per guide slug (see PublicGuidePage). */}
        <Route path="learn/bcs-preparation-guide" element={<PublicGuidePage guide="bcs-preparation-guide" />} />
        <Route path="learn/bank-job-preparation" element={<PublicGuidePage guide="bank-job-preparation" />} />
        <Route path="learn/primary-teacher-preparation" element={<PublicGuidePage guide="primary-teacher-preparation" />} />
        <Route path="learn/ntrca-preparation" element={<PublicGuidePage guide="ntrca-preparation" />} />
        <Route path="learn/nu-admission-guide" element={<PublicGuidePage guide="nu-admission-guide" />} />
        <Route path="learn/english-grammar-basics" element={<PublicGuidePage guide="english-grammar-basics" />} />
        <Route path="learn/scholarship-guide" element={<PublicGuidePage guide="scholarship-guide" />} />
        <Route path="learn/what-is-ai" element={<PublicGuidePage guide="what-is-ai" />} />
        <Route path="learn/cv-writing-guide" element={<PublicGuidePage guide="cv-writing-guide" />} />
        <Route path="learn/budget-planner-guide" element={<PublicGuidePage guide="budget-planner-guide" />} />
        <Route path="learn/revision-strategy" element={<PublicGuidePage guide="revision-strategy" />} />
        <Route path="learn/note-taking-guide" element={<PublicGuidePage guide="note-taking-guide" />} />
        <Route path="learn/time-management-students" element={<PublicGuidePage guide="time-management-students" />} />
        <Route path="learn/english-writing-basics" element={<PublicGuidePage guide="english-writing-basics" />} />
        <Route path="learn/online-safety-guide" element={<PublicGuidePage guide="online-safety-guide" />} />
        <Route path="learn/bangla-spelling-common-mistakes" element={<PublicGuidePage guide="bangla-spelling-common-mistakes" />} />
        <Route path="learn/computer-basics-students" element={<PublicGuidePage guide="computer-basics-students" />} />
        <Route path="learn/exam-day-strategy" element={<PublicGuidePage guide="exam-day-strategy" />} />
        <Route path="learn/mcq-answering-techniques" element={<PublicGuidePage guide="mcq-answering-techniques" />} />
        <Route path="learn/memory-techniques-students" element={<PublicGuidePage guide="memory-techniques-students" />} />
        <Route path="learn/study-routine-job-seekers" element={<PublicGuidePage guide="study-routine-job-seekers" />} />
        <Route path="learn/healthy-habits-students" element={<PublicGuidePage guide="healthy-habits-students" />} />
        <Route path="learn/digital-skills-basics" element={<PublicGuidePage guide="digital-skills-basics" />} />
        <Route path="learn/exam-anxiety-management" element={<PublicGuidePage guide="exam-anxiety-management" />} />
        <Route path="learn/presentation-skills" element={<PublicGuidePage guide="presentation-skills" />} />
        <Route path="learn/group-study-guide" element={<PublicGuidePage guide="group-study-guide" />} />
        <Route path="learn/english-vocabulary-building" element={<PublicGuidePage guide="english-vocabulary-building" />} />
        <Route path="learn/effective-reading-habits" element={<PublicGuidePage guide="effective-reading-habits" />} />
        <Route path="learn/self-motivation-students" element={<PublicGuidePage guide="self-motivation-students" />} />
        <Route path="learn/how-to-use-free-library" element={<PublicGuidePage guide="how-to-use-free-library" />} />
        <Route path="learn/how-to-use-job-practice" element={<PublicGuidePage guide="how-to-use-job-practice" />} />
        <Route path="learn/how-to-use-ai-assistant" element={<PublicGuidePage guide="how-to-use-ai-assistant" />} />
        <Route path="learn/how-to-use-opportunity-hub" element={<PublicGuidePage guide="how-to-use-opportunity-hub" />} />
        <Route path="learn/how-to-use-life-services" element={<PublicGuidePage guide="how-to-use-life-services" />} />
        <Route path="learn/spoken-english-practice" element={<PublicGuidePage guide="spoken-english-practice" />} />
        <Route path="learn/goal-setting-students" element={<PublicGuidePage guide="goal-setting-students" />} />
        <Route path="learn/staying-focused-studying" element={<PublicGuidePage guide="staying-focused-studying" />} />
        <Route path="learn/sleep-and-study" element={<PublicGuidePage guide="sleep-and-study" />} />
        <Route path="learn/reading-comprehension-strategies" element={<PublicGuidePage guide="reading-comprehension-strategies" />} />
        <Route path="learn/learning-with-phone" element={<PublicGuidePage guide="learning-with-phone" />} />
        <Route path="learn/asking-questions-class" element={<PublicGuidePage guide="asking-questions-class" />} />
        {/* World Dictionary (30 Nov 2026): 12-tab hub + word pages.
            Static tab routes first — React Router ranks static above
            dynamic, but keep them above :word for readability.
            /dictionary/history is NOT a route — "history" is a seed
            word, so it must keep resolving to the word page. */}
        <Route path="dictionary" element={<DictionaryHubPage />} />
        <Route path="dictionary/translator" element={<DictionaryTranslatorPage />} />
        <Route path="dictionary/pronunciation" element={<DictionaryPronunciationPage />} />
        <Route path="dictionary/explorer" element={<DictionaryExplorerPage />} />
        <Route path="dictionary/synonyms" element={<DictionarySynonymsPage />} />
        <Route path="dictionary/idioms" element={<DictionaryIdiomsPage />} />
        <Route path="dictionary/academic-dictionary" element={<DictionaryAcademicPage />} />
        <Route path="dictionary/my-vocabulary" element={<DictionaryVocabularyPage />} />
        <Route path="dictionary/my-history" element={<DictionaryHistoryPage />} />
        <Route path="dictionary/word-of-the-day" element={<DictionaryWordOfDayPage />} />
        <Route path="dictionary/voice-search" element={<DictionaryVoiceSearchPage />} />
        <Route path="dictionary/specialized-dictionaries" element={<DictionarySpecializedPage />} />
        <Route path="dictionary/submit-word" element={<DictionarySubmitPage />} />
        <Route path="dictionary/:word" element={<DictionaryWordPage />} />
        {/* English Course (Batch 6, 3 Dec 2026): Speak IS the English
            course — the Academy (Levels 1–2, grammar hub, Academy
            certificate) is deleted. /english-course renders the Speak
            hub; /english-course/speak redirects to it (server 301s it
            too, functions/[[path]].js). Old Academy routes redirect
            below — lesson routes to their matching Speak unit page.
            Explicit routes, slug/prop pattern. */}
        <Route path="english-course" element={<EnglishCourseHubPage />} />
        <Route path="english-course/grammar" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/certificate" element={<Navigate to="../english-course" replace />} />
        {/* Eduvelto Speak — Duolingo-style game course (1 Dec 2026).
            Explicit routes, slug/prop pattern. */}
        <Route path="english-course/speak" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/speak/unit/greetings" element={<SpeakUnitPage unit="greetings" />} />
        <Route path="english-course/speak/lesson/greetings-1" element={<SpeakLessonPage lesson="greetings-1" />} />
        <Route path="english-course/speak/lesson/greetings-2" element={<SpeakLessonPage lesson="greetings-2" />} />
        <Route path="english-course/speak/lesson/greetings-3" element={<SpeakLessonPage lesson="greetings-3" />} />
        <Route path="english-course/speak/guidebook/greetings" element={<SpeakGuidebookPage unit="greetings" />} />
        <Route path="english-course/speak/unit/introducing-yourself" element={<SpeakUnitPage unit="introducing-yourself" />} />
        <Route path="english-course/speak/lesson/introducing-yourself-1" element={<SpeakLessonPage lesson="introducing-yourself-1" />} />
        <Route path="english-course/speak/lesson/introducing-yourself-2" element={<SpeakLessonPage lesson="introducing-yourself-2" />} />
        <Route path="english-course/speak/lesson/introducing-yourself-3" element={<SpeakLessonPage lesson="introducing-yourself-3" />} />
        <Route path="english-course/speak/guidebook/introducing-yourself" element={<SpeakGuidebookPage unit="introducing-yourself" />} />
        {/* Speak Batch 2 (2 Dec 2026): Units 3–5 — Numbers, Time and
            Days; My Family, My Home; Daily Routine. */}
        <Route path="english-course/speak/unit/numbers-time-days" element={<SpeakUnitPage unit="numbers-time-days" />} />
        <Route path="english-course/speak/lesson/numbers-time-days-1" element={<SpeakLessonPage lesson="numbers-time-days-1" />} />
        <Route path="english-course/speak/lesson/numbers-time-days-2" element={<SpeakLessonPage lesson="numbers-time-days-2" />} />
        <Route path="english-course/speak/lesson/numbers-time-days-3" element={<SpeakLessonPage lesson="numbers-time-days-3" />} />
        <Route path="english-course/speak/guidebook/numbers-time-days" element={<SpeakGuidebookPage unit="numbers-time-days" />} />
        <Route path="english-course/speak/unit/my-family-my-home" element={<SpeakUnitPage unit="my-family-my-home" />} />
        <Route path="english-course/speak/lesson/my-family-my-home-1" element={<SpeakLessonPage lesson="my-family-my-home-1" />} />
        <Route path="english-course/speak/lesson/my-family-my-home-2" element={<SpeakLessonPage lesson="my-family-my-home-2" />} />
        <Route path="english-course/speak/lesson/my-family-my-home-3" element={<SpeakLessonPage lesson="my-family-my-home-3" />} />
        <Route path="english-course/speak/guidebook/my-family-my-home" element={<SpeakGuidebookPage unit="my-family-my-home" />} />
        <Route path="english-course/speak/unit/daily-routine" element={<SpeakUnitPage unit="daily-routine" />} />
        <Route path="english-course/speak/lesson/daily-routine-1" element={<SpeakLessonPage lesson="daily-routine-1" />} />
        <Route path="english-course/speak/lesson/daily-routine-2" element={<SpeakLessonPage lesson="daily-routine-2" />} />
        <Route path="english-course/speak/lesson/daily-routine-3" element={<SpeakLessonPage lesson="daily-routine-3" />} />
        <Route path="english-course/speak/guidebook/daily-routine" element={<SpeakGuidebookPage unit="daily-routine" />} />
        {/* Speak Batch 3 (3 Dec 2026): Units 6–8 — Simple Present;
            Simple Past; Asking Questions. */}
        <Route path="english-course/speak/unit/simple-present" element={<SpeakUnitPage unit="simple-present" />} />
        <Route path="english-course/speak/lesson/simple-present-1" element={<SpeakLessonPage lesson="simple-present-1" />} />
        <Route path="english-course/speak/lesson/simple-present-2" element={<SpeakLessonPage lesson="simple-present-2" />} />
        <Route path="english-course/speak/lesson/simple-present-3" element={<SpeakLessonPage lesson="simple-present-3" />} />
        <Route path="english-course/speak/guidebook/simple-present" element={<SpeakGuidebookPage unit="simple-present" />} />
        <Route path="english-course/speak/unit/simple-past" element={<SpeakUnitPage unit="simple-past" />} />
        <Route path="english-course/speak/lesson/simple-past-1" element={<SpeakLessonPage lesson="simple-past-1" />} />
        <Route path="english-course/speak/lesson/simple-past-2" element={<SpeakLessonPage lesson="simple-past-2" />} />
        <Route path="english-course/speak/lesson/simple-past-3" element={<SpeakLessonPage lesson="simple-past-3" />} />
        <Route path="english-course/speak/guidebook/simple-past" element={<SpeakGuidebookPage unit="simple-past" />} />
        <Route path="english-course/speak/unit/asking-questions" element={<SpeakUnitPage unit="asking-questions" />} />
        <Route path="english-course/speak/lesson/asking-questions-1" element={<SpeakLessonPage lesson="asking-questions-1" />} />
        <Route path="english-course/speak/lesson/asking-questions-2" element={<SpeakLessonPage lesson="asking-questions-2" />} />
        <Route path="english-course/speak/lesson/asking-questions-3" element={<SpeakLessonPage lesson="asking-questions-3" />} />
        <Route path="english-course/speak/guidebook/asking-questions" element={<SpeakGuidebookPage unit="asking-questions" />} />
        <Route path="english-course/speak/unit/shopping-market" element={<SpeakUnitPage unit="shopping-market" />} />
        <Route path="english-course/speak/lesson/shopping-market-1" element={<SpeakLessonPage lesson="shopping-market-1" />} />
        <Route path="english-course/speak/lesson/shopping-market-2" element={<SpeakLessonPage lesson="shopping-market-2" />} />
        <Route path="english-course/speak/lesson/shopping-market-3" element={<SpeakLessonPage lesson="shopping-market-3" />} />
        <Route path="english-course/speak/guidebook/shopping-market" element={<SpeakGuidebookPage unit="shopping-market" />} />
        <Route path="english-course/speak/unit/directions-places" element={<SpeakUnitPage unit="directions-places" />} />
        <Route path="english-course/speak/lesson/directions-places-1" element={<SpeakLessonPage lesson="directions-places-1" />} />
        <Route path="english-course/speak/lesson/directions-places-2" element={<SpeakLessonPage lesson="directions-places-2" />} />
        <Route path="english-course/speak/lesson/directions-places-3" element={<SpeakLessonPage lesson="directions-places-3" />} />
        <Route path="english-course/speak/guidebook/directions-places" element={<SpeakGuidebookPage unit="directions-places" />} />
        <Route path="english-course/speak/unit/picture-description-basics" element={<SpeakUnitPage unit="picture-description-basics" />} />
        <Route path="english-course/speak/lesson/picture-description-basics-1" element={<SpeakLessonPage lesson="picture-description-basics-1" />} />
        <Route path="english-course/speak/lesson/picture-description-basics-2" element={<SpeakLessonPage lesson="picture-description-basics-2" />} />
        <Route path="english-course/speak/lesson/picture-description-basics-3" element={<SpeakLessonPage lesson="picture-description-basics-3" />} />
        <Route path="english-course/speak/guidebook/picture-description-basics" element={<SpeakGuidebookPage unit="picture-description-basics" />} />
        <Route path="english-course/speak/unit/plans-and-future" element={<SpeakUnitPage unit="plans-and-future" />} />
        <Route path="english-course/speak/lesson/plans-and-future-1" element={<SpeakLessonPage lesson="plans-and-future-1" />} />
        <Route path="english-course/speak/lesson/plans-and-future-2" element={<SpeakLessonPage lesson="plans-and-future-2" />} />
        <Route path="english-course/speak/lesson/plans-and-future-3" element={<SpeakLessonPage lesson="plans-and-future-3" />} />
        <Route path="english-course/speak/guidebook/plans-and-future" element={<SpeakGuidebookPage unit="plans-and-future" />} />
        <Route path="english-course/speak/unit/polite-requests-opinions" element={<SpeakUnitPage unit="polite-requests-opinions" />} />
        <Route path="english-course/speak/lesson/polite-requests-opinions-1" element={<SpeakLessonPage lesson="polite-requests-opinions-1" />} />
        <Route path="english-course/speak/lesson/polite-requests-opinions-2" element={<SpeakLessonPage lesson="polite-requests-opinions-2" />} />
        <Route path="english-course/speak/lesson/polite-requests-opinions-3" element={<SpeakLessonPage lesson="polite-requests-opinions-3" />} />
        <Route path="english-course/speak/guidebook/polite-requests-opinions" element={<SpeakGuidebookPage unit="polite-requests-opinions" />} />
        <Route path="english-course/speak/unit/small-talk-conversations" element={<SpeakUnitPage unit="small-talk-conversations" />} />
        <Route path="english-course/speak/lesson/small-talk-conversations-1" element={<SpeakLessonPage lesson="small-talk-conversations-1" />} />
        <Route path="english-course/speak/lesson/small-talk-conversations-2" element={<SpeakLessonPage lesson="small-talk-conversations-2" />} />
        <Route path="english-course/speak/lesson/small-talk-conversations-3" element={<SpeakLessonPage lesson="small-talk-conversations-3" />} />
        <Route path="english-course/speak/guidebook/small-talk-conversations" element={<SpeakGuidebookPage unit="small-talk-conversations" />} />
        {/* Speak Batch 6 (3 Dec 2026): 11 new units — the Academy
            L1+L2 topics rebuilt Duolingo-style. Alphabet &
            Sounds first (order 1); the other ten append at
            the end of the path (orders 16–25). */}
        <Route path="english-course/speak/unit/alphabet-sounds" element={<SpeakUnitPage unit="alphabet-sounds" />} />
        <Route path="english-course/speak/lesson/alphabet-sounds-1" element={<SpeakLessonPage lesson="alphabet-sounds-1" />} />
        <Route path="english-course/speak/lesson/alphabet-sounds-2" element={<SpeakLessonPage lesson="alphabet-sounds-2" />} />
        <Route path="english-course/speak/lesson/alphabet-sounds-3" element={<SpeakLessonPage lesson="alphabet-sounds-3" />} />
        <Route path="english-course/speak/guidebook/alphabet-sounds" element={<SpeakGuidebookPage unit="alphabet-sounds" />} />
        <Route path="english-course/speak/unit/present-continuous" element={<SpeakUnitPage unit="present-continuous" />} />
        <Route path="english-course/speak/lesson/present-continuous-1" element={<SpeakLessonPage lesson="present-continuous-1" />} />
        <Route path="english-course/speak/lesson/present-continuous-2" element={<SpeakLessonPage lesson="present-continuous-2" />} />
        <Route path="english-course/speak/lesson/present-continuous-3" element={<SpeakLessonPage lesson="present-continuous-3" />} />
        <Route path="english-course/speak/guidebook/present-continuous" element={<SpeakGuidebookPage unit="present-continuous" />} />
        <Route path="english-course/speak/unit/making-comparisons" element={<SpeakUnitPage unit="making-comparisons" />} />
        <Route path="english-course/speak/lesson/making-comparisons-1" element={<SpeakLessonPage lesson="making-comparisons-1" />} />
        <Route path="english-course/speak/lesson/making-comparisons-2" element={<SpeakLessonPage lesson="making-comparisons-2" />} />
        <Route path="english-course/speak/lesson/making-comparisons-3" element={<SpeakLessonPage lesson="making-comparisons-3" />} />
        <Route path="english-course/speak/guidebook/making-comparisons" element={<SpeakGuidebookPage unit="making-comparisons" />} />
        <Route path="english-course/speak/unit/ordering-food" element={<SpeakUnitPage unit="ordering-food" />} />
        <Route path="english-course/speak/lesson/ordering-food-1" element={<SpeakLessonPage lesson="ordering-food-1" />} />
        <Route path="english-course/speak/lesson/ordering-food-2" element={<SpeakLessonPage lesson="ordering-food-2" />} />
        <Route path="english-course/speak/lesson/ordering-food-3" element={<SpeakLessonPage lesson="ordering-food-3" />} />
        <Route path="english-course/speak/guidebook/ordering-food" element={<SpeakGuidebookPage unit="ordering-food" />} />
        <Route path="english-course/speak/unit/talking-about-travel" element={<SpeakUnitPage unit="talking-about-travel" />} />
        <Route path="english-course/speak/lesson/talking-about-travel-1" element={<SpeakLessonPage lesson="talking-about-travel-1" />} />
        <Route path="english-course/speak/lesson/talking-about-travel-2" element={<SpeakLessonPage lesson="talking-about-travel-2" />} />
        <Route path="english-course/speak/lesson/talking-about-travel-3" element={<SpeakLessonPage lesson="talking-about-travel-3" />} />
        <Route path="english-course/speak/guidebook/talking-about-travel" element={<SpeakGuidebookPage unit="talking-about-travel" />} />
        <Route path="english-course/speak/unit/talking-about-weather" element={<SpeakUnitPage unit="talking-about-weather" />} />
        <Route path="english-course/speak/lesson/talking-about-weather-1" element={<SpeakLessonPage lesson="talking-about-weather-1" />} />
        <Route path="english-course/speak/lesson/talking-about-weather-2" element={<SpeakLessonPage lesson="talking-about-weather-2" />} />
        <Route path="english-course/speak/lesson/talking-about-weather-3" element={<SpeakLessonPage lesson="talking-about-weather-3" />} />
        <Route path="english-course/speak/guidebook/talking-about-weather" element={<SpeakGuidebookPage unit="talking-about-weather" />} />
        <Route path="english-course/speak/unit/everyday-problems" element={<SpeakUnitPage unit="everyday-problems" />} />
        <Route path="english-course/speak/lesson/everyday-problems-1" element={<SpeakLessonPage lesson="everyday-problems-1" />} />
        <Route path="english-course/speak/lesson/everyday-problems-2" element={<SpeakLessonPage lesson="everyday-problems-2" />} />
        <Route path="english-course/speak/lesson/everyday-problems-3" element={<SpeakLessonPage lesson="everyday-problems-3" />} />
        <Route path="english-course/speak/guidebook/everyday-problems" element={<SpeakGuidebookPage unit="everyday-problems" />} />
        <Route path="english-course/speak/unit/articles" element={<SpeakUnitPage unit="articles" />} />
        <Route path="english-course/speak/lesson/articles-1" element={<SpeakLessonPage lesson="articles-1" />} />
        <Route path="english-course/speak/lesson/articles-2" element={<SpeakLessonPage lesson="articles-2" />} />
        <Route path="english-course/speak/lesson/articles-3" element={<SpeakLessonPage lesson="articles-3" />} />
        <Route path="english-course/speak/guidebook/articles" element={<SpeakGuidebookPage unit="articles" />} />
        <Route path="english-course/speak/unit/prepositions" element={<SpeakUnitPage unit="prepositions" />} />
        <Route path="english-course/speak/lesson/prepositions-1" element={<SpeakLessonPage lesson="prepositions-1" />} />
        <Route path="english-course/speak/lesson/prepositions-2" element={<SpeakLessonPage lesson="prepositions-2" />} />
        <Route path="english-course/speak/lesson/prepositions-3" element={<SpeakLessonPage lesson="prepositions-3" />} />
        <Route path="english-course/speak/guidebook/prepositions" element={<SpeakGuidebookPage unit="prepositions" />} />
        <Route path="english-course/speak/unit/past-experiences" element={<SpeakUnitPage unit="past-experiences" />} />
        <Route path="english-course/speak/lesson/past-experiences-1" element={<SpeakLessonPage lesson="past-experiences-1" />} />
        <Route path="english-course/speak/lesson/past-experiences-2" element={<SpeakLessonPage lesson="past-experiences-2" />} />
        <Route path="english-course/speak/lesson/past-experiences-3" element={<SpeakLessonPage lesson="past-experiences-3" />} />
        <Route path="english-course/speak/guidebook/past-experiences" element={<SpeakGuidebookPage unit="past-experiences" />} />
        <Route path="english-course/speak/unit/short-story" element={<SpeakUnitPage unit="short-story" />} />
        <Route path="english-course/speak/lesson/short-story-1" element={<SpeakLessonPage lesson="short-story-1" />} />
        <Route path="english-course/speak/lesson/short-story-2" element={<SpeakLessonPage lesson="short-story-2" />} />
        <Route path="english-course/speak/lesson/short-story-3" element={<SpeakLessonPage lesson="short-story-3" />} />
        <Route path="english-course/speak/guidebook/short-story" element={<SpeakGuidebookPage unit="short-story" />} />
        <Route path="english-course/speak/review" element={<SpeakReviewPage />} />
        <Route path="english-course/speak/placement" element={<SpeakPlacementPage />} />
        <Route path="english-course/speak/exam/greetings" element={<SpeakExamPage unit="greetings" />} />
        <Route path="english-course/speak/exam/introducing-yourself" element={<SpeakExamPage unit="introducing-yourself" />} />
        <Route path="english-course/speak/exam/numbers-time-days" element={<SpeakExamPage unit="numbers-time-days" />} />
        <Route path="english-course/speak/exam/my-family-my-home" element={<SpeakExamPage unit="my-family-my-home" />} />
        <Route path="english-course/speak/exam/daily-routine" element={<SpeakExamPage unit="daily-routine" />} />
        <Route path="english-course/speak/exam/simple-present" element={<SpeakExamPage unit="simple-present" />} />
        <Route path="english-course/speak/exam/simple-past" element={<SpeakExamPage unit="simple-past" />} />
        <Route path="english-course/speak/exam/asking-questions" element={<SpeakExamPage unit="asking-questions" />} />
        <Route path="english-course/speak/exam/shopping-market" element={<SpeakExamPage unit="shopping-market" />} />
        <Route path="english-course/speak/exam/directions-places" element={<SpeakExamPage unit="directions-places" />} />
        <Route path="english-course/speak/exam/picture-description-basics" element={<SpeakExamPage unit="picture-description-basics" />} />
        <Route path="english-course/speak/exam/plans-and-future" element={<SpeakExamPage unit="plans-and-future" />} />
        <Route path="english-course/speak/exam/polite-requests-opinions" element={<SpeakExamPage unit="polite-requests-opinions" />} />
        <Route path="english-course/speak/exam/small-talk-conversations" element={<SpeakExamPage unit="small-talk-conversations" />} />
        <Route path="english-course/speak/exam/alphabet-sounds" element={<SpeakExamPage unit="alphabet-sounds" />} />
        <Route path="english-course/speak/exam/present-continuous" element={<SpeakExamPage unit="present-continuous" />} />
        <Route path="english-course/speak/exam/making-comparisons" element={<SpeakExamPage unit="making-comparisons" />} />
        <Route path="english-course/speak/exam/ordering-food" element={<SpeakExamPage unit="ordering-food" />} />
        <Route path="english-course/speak/exam/talking-about-travel" element={<SpeakExamPage unit="talking-about-travel" />} />
        <Route path="english-course/speak/exam/talking-about-weather" element={<SpeakExamPage unit="talking-about-weather" />} />
        <Route path="english-course/speak/exam/everyday-problems" element={<SpeakExamPage unit="everyday-problems" />} />
        <Route path="english-course/speak/exam/articles" element={<SpeakExamPage unit="articles" />} />
        <Route path="english-course/speak/exam/prepositions" element={<SpeakExamPage unit="prepositions" />} />
        <Route path="english-course/speak/exam/past-experiences" element={<SpeakExamPage unit="past-experiences" />} />
        <Route path="english-course/speak/exam/short-story" element={<SpeakExamPage unit="short-story" />} />
        <Route path="english-course/speak/certificate" element={<SpeakCertificatePage />} />
        <Route path="english-course/speak/daily" element={<SpeakDailyPage />} />
        <Route path="english-course/speak/roleplay" element={<SpeakRoleplayPage />} />
        <Route path="english-course/speak/shop" element={<SpeakShopPage />} />
        <Route path="english-course/speak/games" element={<SpeakGamesPage />} />
        <Route path="english-course/speak/games/word-matching" element={<WordMatchingGame />} />
        <Route path="english-course/speak/games/spelling" element={<SpellingGame />} />
        <Route path="english-course/speak/games/sentence-builder" element={<SentenceBuilderGame />} />
        <Route path="english-course/speak/games/listen-choose" element={<ListenChooseGame />} />
        <Route path="english-course/speak/games/knowledge-quest" element={<KnowledgeQuestGame />} />
        <Route path="english-course/speak/games/word-catch" element={<WordCatchGame />} />
        <Route path="english-course/speak/games/speed-quiz" element={<SpeedQuizGame />} />
        <Route path="english-course/speak/games/adventure-path" element={<AdventurePathGame />} />
        <Route path="english-course/level-1" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-2" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-3" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-4" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-5" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-1/picture-description" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-1/challenges" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-1/exam" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-2/exam" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-1/lesson" element={<Navigate to="../english-course" replace />} />
        <Route path="english-course/level-1/lesson/alphabet-sounds" element={<Navigate to="../english-course/speak/unit/alphabet-sounds" replace />} />
        <Route path="english-course/level-1/lesson/greetings" element={<Navigate to="../english-course/speak/unit/greetings" replace />} />
        <Route path="english-course/level-1/lesson/introducing-yourself" element={<Navigate to="../english-course/speak/unit/introducing-yourself" replace />} />
        <Route path="english-course/level-1/lesson/numbers-time-days" element={<Navigate to="../english-course/speak/unit/numbers-time-days" replace />} />
        <Route path="english-course/level-1/lesson/my-family-my-home" element={<Navigate to="../english-course/speak/unit/my-family-my-home" replace />} />
        <Route path="english-course/level-1/lesson/daily-routine" element={<Navigate to="../english-course/speak/unit/daily-routine" replace />} />
        <Route path="english-course/level-1/lesson/simple-present" element={<Navigate to="../english-course/speak/unit/simple-present" replace />} />
        <Route path="english-course/level-1/lesson/simple-past" element={<Navigate to="../english-course/speak/unit/simple-past" replace />} />
        <Route path="english-course/level-1/lesson/asking-questions" element={<Navigate to="../english-course/speak/unit/asking-questions" replace />} />
        <Route path="english-course/level-1/lesson/shopping-market" element={<Navigate to="../english-course/speak/unit/shopping-market" replace />} />
        <Route path="english-course/level-1/lesson/directions-places" element={<Navigate to="../english-course/speak/unit/directions-places" replace />} />
        <Route path="english-course/level-1/lesson/picture-description-basics" element={<Navigate to="../english-course/speak/unit/picture-description-basics" replace />} />
        <Route path="english-course/level-2/lesson/present-continuous" element={<Navigate to="../english-course/speak/unit/present-continuous" replace />} />
        <Route path="english-course/level-2/lesson/future-plans" element={<Navigate to="../english-course/speak/unit/plans-and-future" replace />} />
        <Route path="english-course/level-2/lesson/making-comparisons" element={<Navigate to="../english-course/speak/unit/making-comparisons" replace />} />
        <Route path="english-course/level-2/lesson/giving-opinions" element={<Navigate to="../english-course/speak/unit/polite-requests-opinions" replace />} />
        <Route path="english-course/level-2/lesson/talking-on-the-phone" element={<Navigate to="../english-course/speak/unit/small-talk-conversations" replace />} />
        <Route path="english-course/level-2/lesson/invitations-suggestions" element={<Navigate to="../english-course/speak/unit/small-talk-conversations" replace />} />
        <Route path="english-course/level-2/lesson/past-experiences" element={<Navigate to="../english-course/speak/unit/past-experiences" replace />} />
        <Route path="english-course/level-2/lesson/everyday-problems" element={<Navigate to="../english-course/speak/unit/everyday-problems" replace />} />
        <Route path="english-course/level-2/lesson/ordering-food" element={<Navigate to="../english-course/speak/unit/ordering-food" replace />} />
        <Route path="english-course/level-2/lesson/talking-about-travel" element={<Navigate to="../english-course/speak/unit/talking-about-travel" replace />} />
        <Route path="english-course/level-2/lesson/talking-about-weather" element={<Navigate to="../english-course/speak/unit/talking-about-weather" replace />} />
        <Route path="english-course/level-2/lesson/short-story" element={<Navigate to="../english-course/speak/unit/short-story" replace />} />
        {/* Verified Answers Hub (Day 4 + Batch 01, 1 Dec 2026): hub +
            one explicit route per answer (see src/lib/verifiedAnswers.ts). */}
        <Route path="answers" element={<VerifiedAnswersHubPage />} />
        <Route path="answers/bcs-preliminary-pattern" element={<VerifiedAnswerPage slug="bcs-preliminary-pattern" />} />
        <Route path="answers/bank-job-exam-pattern" element={<VerifiedAnswerPage slug="bank-job-exam-pattern" />} />
        <Route path="answers/primary-teacher-exam-pattern" element={<VerifiedAnswerPage slug="primary-teacher-exam-pattern" />} />
        <Route path="answers/ntrca-preliminary-pattern" element={<VerifiedAnswerPage slug="ntrca-preliminary-pattern" />} />
        <Route path="answers/du-ka-unit-pattern" element={<VerifiedAnswerPage slug="du-ka-unit-pattern" />} />
        <Route path="answers/medical-admission-pattern" element={<VerifiedAnswerPage slug="medical-admission-pattern" />} />
        <Route path="answers/nursing-admission-pattern" element={<VerifiedAnswerPage slug="nursing-admission-pattern" />} />
        <Route path="answers/govt-job-age-limit" element={<VerifiedAnswerPage slug="govt-job-age-limit" />} />
        <Route path="answers/ssc-gpa-calculation" element={<VerifiedAnswerPage slug="ssc-gpa-calculation" />} />
        <Route path="answers/hsc-gpa-calculation" element={<VerifiedAnswerPage slug="hsc-gpa-calculation" />} />
        <Route path="answers/ip-address" element={<VerifiedAnswerPage slug="ip-address" />} />
        <Route path="answers/take-screenshot-windows" element={<VerifiedAnswerPage slug="take-screenshot-windows" />} />
        <Route path="answers/take-screenshot-mac" element={<VerifiedAnswerPage slug="take-screenshot-mac" />} />
        <Route path="answers/delete-instagram-account" element={<VerifiedAnswerPage slug="delete-instagram-account" />} />
        <Route path="answers/recover-gmail-account-forgot-password" element={<VerifiedAnswerPage slug="recover-gmail-account-forgot-password" />} />
        <Route path="answers/free-up-storage-space-phone" element={<VerifiedAnswerPage slug="free-up-storage-space-phone" />} />
        <Route path="answers/phone-battery-draining-so-fast" element={<VerifiedAnswerPage slug="phone-battery-draining-so-fast" />} />
        <Route path="answers/fix-wi-fi-connected-but-has-no-internet" element={<VerifiedAnswerPage slug="fix-wi-fi-connected-but-has-no-internet" />} />
        <Route path="answers/transfer-photos-phone-computer" element={<VerifiedAnswerPage slug="transfer-photos-phone-computer" />} />
        <Route path="answers/update-phone-s-software" element={<VerifiedAnswerPage slug="update-phone-s-software" />} />
        <Route path="answers/check-sims-registered-nid-bangladesh" element={<VerifiedAnswerPage slug="check-sims-registered-nid-bangladesh" />} />
        <Route path="answers/phone-lost-stolen-bangladesh" element={<VerifiedAnswerPage slug="phone-lost-stolen-bangladesh" />} />
        <Route path="answers/check-bkash-balance-mini-statement" element={<VerifiedAnswerPage slug="check-bkash-balance-mini-statement" />} />
        <Route path="answers/set-up-new-wi-fi-router-home" element={<VerifiedAnswerPage slug="set-up-new-wi-fi-router-home" />} />
        <Route path="answers/speed-up-slow-computer" element={<VerifiedAnswerPage slug="speed-up-slow-computer" />} />
        <Route path="answers/remove-virus-phone-computer" element={<VerifiedAnswerPage slug="remove-virus-phone-computer" />} />
        <Route path="answers/back-up-photos-contacts" element={<VerifiedAnswerPage slug="back-up-photos-contacts" />} />
        <Route path="answers/connect-phone-screen-tv-cast-mirror" element={<VerifiedAnswerPage slug="connect-phone-screen-tv-cast-mirror" />} />
        <Route path="answers/change-phone-s-language-bangla" element={<VerifiedAnswerPage slug="change-phone-s-language-bangla" />} />
        <Route path="answers/ai" element={<VerifiedAnswerPage slug="ai" />} />
        <Route path="answers/chatgpt" element={<VerifiedAnswerPage slug="chatgpt" />} />
        <Route path="answers/use-chatgpt" element={<VerifiedAnswerPage slug="use-chatgpt" />} />
        <Route path="answers/write-good-prompt-chatgpt" element={<VerifiedAnswerPage slug="write-good-prompt-chatgpt" />} />
        <Route path="answers/use-chatgpt-write-cv-cover-letter" element={<VerifiedAnswerPage slug="use-chatgpt-write-cv-cover-letter" />} />
        <Route path="answers/use-ai-summarise-text-article" element={<VerifiedAnswerPage slug="use-ai-summarise-text-article" />} />
        <Route path="answers/difference-between-chatgpt-gemini" element={<VerifiedAnswerPage slug="difference-between-chatgpt-gemini" />} />
        <Route path="answers/use-google-gemini-google-docs-sheets" element={<VerifiedAnswerPage slug="use-google-gemini-google-docs-sheets" />} />
        <Route path="answers/chatgpt-free-free-plan-include" element={<VerifiedAnswerPage slug="chatgpt-free-free-plan-include" />} />
        <Route path="answers/use-ai-generated-content-commercially" element={<VerifiedAnswerPage slug="use-ai-generated-content-commercially" />} />
        <Route path="answers/apply-chevening-scholarship-bangladesh" element={<VerifiedAnswerPage slug="apply-chevening-scholarship-bangladesh" />} />
        <Route path="answers/requirements-commonwealth-scholarship" element={<VerifiedAnswerPage slug="requirements-commonwealth-scholarship" />} />
        <Route path="answers/prepare-japanese-mext-scholarship" element={<VerifiedAnswerPage slug="prepare-japanese-mext-scholarship" />} />
        <Route path="answers/stipendium-hungaricum-scholarship-apply" element={<VerifiedAnswerPage slug="stipendium-hungaricum-scholarship-apply" />} />
        <Route path="answers/daad-scholarship-germany" element={<VerifiedAnswerPage slug="daad-scholarship-germany" />} />
        <Route path="answers/bank-statement-need-show-uk-student-visa" element={<VerifiedAnswerPage slug="bank-statement-need-show-uk-student-visa" />} />
        <Route path="answers/sudden-large-deposit-bank-statement-cause-visa-refusal" element={<VerifiedAnswerPage slug="sudden-large-deposit-bank-statement-cause-visa-refusal" />} />
        <Route path="answers/uncle-aunt-sponsor-study-abroad-instead-parents" element={<VerifiedAnswerPage slug="uncle-aunt-sponsor-study-abroad-instead-parents" />} />
        <Route path="answers/bangladeshi-banks-give-education-loans-studying-abroad" element={<VerifiedAnswerPage slug="bangladeshi-banks-give-education-loans-studying-abroad" />} />
        <Route path="answers/australian-student-visa-refusal-rate-bangladeshi-students" element={<VerifiedAnswerPage slug="australian-student-visa-refusal-rate-bangladeshi-students" />} />
        <Route path="answers/write-genuine-student-requirement-australia" element={<VerifiedAnswerPage slug="write-genuine-student-requirement-australia" />} />
        <Route path="answers/difference-full-scholarship-partial-scholarship" element={<VerifiedAnswerPage slug="difference-full-scholarship-partial-scholarship" />} />
        <Route path="answers/combine-two-scholarships" element={<VerifiedAnswerPage slug="combine-two-scholarships" />} />
        <Route path="answers/apply-dutch-bangla-bank-scholarship" element={<VerifiedAnswerPage slug="apply-dutch-bangla-bank-scholarship" />} />
        <Route path="answers/apply-pm-education-assistance-trust-scholarship" element={<VerifiedAnswerPage slug="apply-pm-education-assistance-trust-scholarship" />} />
        <Route path="answers/documents-needed-student-visa" element={<VerifiedAnswerPage slug="documents-needed-student-visa" />} />
        <Route path="answers/check-ssc-hsc-result-online-bangladesh" element={<VerifiedAnswerPage slug="check-ssc-hsc-result-online-bangladesh" />} />
        <Route path="answers/when-gst-admission-circular-out" element={<VerifiedAnswerPage slug="when-gst-admission-circular-out" />} />
        <Route path="answers/ielts-band-needed-uk-university" element={<VerifiedAnswerPage slug="ielts-band-needed-uk-university" />} />
        <Route path="answers/write-statement-of-purpose-scholarship" element={<VerifiedAnswerPage slug="write-statement-of-purpose-scholarship" />} />
        <Route path="answers/answer-tell-me-about-yourself-interview" element={<VerifiedAnswerPage slug="answer-tell-me-about-yourself-interview" />} />
        <Route path="answers/interview-strengths" element={<VerifiedAnswerPage slug="interview-strengths" />} />
        <Route path="answers/interview-weaknesses" element={<VerifiedAnswerPage slug="interview-weaknesses" />} />
        <Route path="answers/why-should-we-hire-you" element={<VerifiedAnswerPage slug="why-should-we-hire-you" />} />
        <Route path="answers/salary-requirements-interview" element={<VerifiedAnswerPage slug="salary-requirements-interview" />} />
        <Route path="answers/where-see-yourself-5-years" element={<VerifiedAnswerPage slug="where-see-yourself-5-years" />} />
        <Route path="answers/write-cv-first-job" element={<VerifiedAnswerPage slug="write-cv-first-job" />} />
        <Route path="answers/how-to-write-cover-letter" element={<VerifiedAnswerPage slug="how-to-write-cover-letter" />} />
        <Route path="answers/how-to-make-money-online" element={<VerifiedAnswerPage slug="how-to-make-money-online" />} />
        <Route path="answers/start-freelancing-fiverr-bangladesh" element={<VerifiedAnswerPage slug="start-freelancing-fiverr-bangladesh" />} />
        <Route path="answers/explain-employment-gap" element={<VerifiedAnswerPage slug="explain-employment-gap" />} />
        <Route path="answers/questions-to-ask-interviewer" element={<VerifiedAnswerPage slug="questions-to-ask-interviewer" />} />
        <Route path="answers/negotiate-salary" element={<VerifiedAnswerPage slug="negotiate-salary" />} />
        <Route path="answers/resign-from-job-properly" element={<VerifiedAnswerPage slug="resign-from-job-properly" />} />
        <Route path="answers/difference-cv-resume" element={<VerifiedAnswerPage slug="difference-cv-resume" />} />
        <Route path="answers/find-job-bangladesh-fresher" element={<VerifiedAnswerPage slug="find-job-bangladesh-fresher" />} />
        <Route path="answers/prepare-government-job-exam-bangladesh" element={<VerifiedAnswerPage slug="prepare-government-job-exam-bangladesh" />} />
        <Route path="answers/handle-difficult-situation-work" element={<VerifiedAnswerPage slug="handle-difficult-situation-work" />} />
        <Route path="answers/why-leave-current-company" element={<VerifiedAnswerPage slug="why-leave-current-company" />} />
        <Route path="answers/what-to-wear-job-interview" element={<VerifiedAnswerPage slug="what-to-wear-job-interview" />} />
        <Route path="answers/apply-bangladeshi-e-passport-online" element={<VerifiedAnswerPage slug="apply-bangladeshi-e-passport-online" />} />
        <Route path="answers/documents-needed-bangladeshi-passport" element={<VerifiedAnswerPage slug="documents-needed-bangladeshi-passport" />} />
        <Route path="answers/e-passport-cost-bangladesh" element={<VerifiedAnswerPage slug="e-passport-cost-bangladesh" />} />
        <Route path="answers/passport-with-only-birth-certificate" element={<VerifiedAnswerPage slug="passport-with-only-birth-certificate" />} />
        <Route path="answers/check-passport-application-status" element={<VerifiedAnswerPage slug="check-passport-application-status" />} />
        <Route path="answers/renew-bangladeshi-passport" element={<VerifiedAnswerPage slug="renew-bangladeshi-passport" />} />
        <Route path="answers/correct-mistake-nid" element={<VerifiedAnswerPage slug="correct-mistake-nid" />} />
        <Route path="answers/get-birth-certificate-online-bangladesh" element={<VerifiedAnswerPage slug="get-birth-certificate-online-bangladesh" />} />
        <Route path="answers/verify-birth-certificate-online" element={<VerifiedAnswerPage slug="verify-birth-certificate-online" />} />
        <Route path="answers/nvr-seal" element={<VerifiedAnswerPage slug="nvr-seal" />} />
        <Route path="answers/apply-visa-visit-bangladesh" element={<VerifiedAnswerPage slug="apply-visa-visit-bangladesh" />} />
        <Route path="answers/how-long-e-passport-takes" element={<VerifiedAnswerPage slug="how-long-e-passport-takes" />} />
        <Route path="answers/get-police-clearance-certificate-bangladesh" element={<VerifiedAnswerPage slug="get-police-clearance-certificate-bangladesh" />} />
        <Route path="answers/what-is-tin-certificate" element={<VerifiedAnswerPage slug="what-is-tin-certificate" />} />
        <Route path="answers/get-trade-licence-online-bangladesh" element={<VerifiedAnswerPage slug="get-trade-licence-online-bangladesh" />} />
        <Route path="answers/apply-driving-licence-bangladesh" element={<VerifiedAnswerPage slug="apply-driving-licence-bangladesh" />} />
        <Route path="answers/lost-passport-abroad" element={<VerifiedAnswerPage slug="lost-passport-abroad" />} />
        <Route path="answers/apply-uk-student-visa-bangladesh" element={<VerifiedAnswerPage slug="apply-uk-student-visa-bangladesh" />} />
        <Route path="answers/apostille-document-bangladesh" element={<VerifiedAnswerPage slug="apostille-document-bangladesh" />} />
        <Route path="answers/difference-e-passport-mrp" element={<VerifiedAnswerPage slug="difference-e-passport-mrp" />} />
        <Route path="answers/file-income-tax-return-online-bangladesh" element={<VerifiedAnswerPage slug="file-income-tax-return-online-bangladesh" />} />
        <Route path="answers/get-e-tin-certificate-online" element={<VerifiedAnswerPage slug="get-e-tin-certificate-online" />} />
        <Route path="answers/tax-free-income-limit-bangladesh" element={<VerifiedAnswerPage slug="tax-free-income-limit-bangladesh" />} />
        <Route path="answers/pay-land-development-tax-online" element={<VerifiedAnswerPage slug="pay-land-development-tax-online" />} />
        <Route path="answers/check-land-record-khatian-online" element={<VerifiedAnswerPage slug="check-land-record-khatian-online" />} />
        <Route path="answers/apply-land-mutation-online" element={<VerifiedAnswerPage slug="apply-land-mutation-online" />} />
        <Route path="answers/register-mygov-bangladesh" element={<VerifiedAnswerPage slug="register-mygov-bangladesh" />} />
        <Route path="answers/pay-government-fees-bkash" element={<VerifiedAnswerPage slug="pay-government-fees-bkash" />} />
        <Route path="answers/open-nagad-account" element={<VerifiedAnswerPage slug="open-nagad-account" />} />
        <Route path="answers/open-bkash-account" element={<VerifiedAnswerPage slug="open-bkash-account" />} />
        <Route path="answers/recharge-prepaid-electricity-meter-online" element={<VerifiedAnswerPage slug="recharge-prepaid-electricity-meter-online" />} />
        <Route path="answers/check-electricity-bill-online-bangladesh" element={<VerifiedAnswerPage slug="check-electricity-bill-online-bangladesh" />} />
        <Route path="answers/get-bin-vat-registration-online" element={<VerifiedAnswerPage slug="get-bin-vat-registration-online" />} />
        <Route path="answers/find-government-job-circulars-bangladesh" element={<VerifiedAnswerPage slug="find-government-job-circulars-bangladesh" />} />
        <Route path="answers/check-nid-status-online" element={<VerifiedAnswerPage slug="check-nid-status-online" />} />
        <Route path="answers/get-duplicate-nid-lost" element={<VerifiedAnswerPage slug="get-duplicate-nid-lost" />} />
        <Route path="answers/book-bangladesh-railway-ticket-online" element={<VerifiedAnswerPage slug="book-bangladesh-railway-ticket-online" />} />
        <Route path="answers/last-date-income-tax-return-without-penalty" element={<VerifiedAnswerPage slug="last-date-income-tax-return-without-penalty" />} />
        <Route path="answers/send-money-bangladesh-from-abroad" element={<VerifiedAnswerPage slug="send-money-bangladesh-from-abroad" />} />
        <Route path="answers/open-bo-account-bangladesh-online" element={<VerifiedAnswerPage slug="open-bo-account-bangladesh-online" />} />
        <Route path="answers/tie-a-tie" element={<VerifiedAnswerPage slug="tie-a-tie" />} />
        <Route path="answers/boil-an-egg" element={<VerifiedAnswerPage slug="boil-an-egg" />} />
        <Route path="answers/lose-weight-fast" element={<VerifiedAnswerPage slug="lose-weight-fast" />} />
        <Route path="answers/make-pancakes" element={<VerifiedAnswerPage slug="make-pancakes" />} />
        <Route path="answers/make-french-toast" element={<VerifiedAnswerPage slug="make-french-toast" />} />
        <Route path="answers/remove-stains-clothes" element={<VerifiedAnswerPage slug="remove-stains-clothes" />} />
        <Route path="answers/unclog-drain-without-plumber" element={<VerifiedAnswerPage slug="unclog-drain-without-plumber" />} />
        <Route path="answers/clean-washing-machine-musty-smell" element={<VerifiedAnswerPage slug="clean-washing-machine-musty-smell" />} />
        <Route path="answers/pack-week-long-trip-carry-on" element={<VerifiedAnswerPage slug="pack-week-long-trip-carry-on" />} />
        <Route path="answers/get-rid-of-fruit-flies-fast" element={<VerifiedAnswerPage slug="get-rid-of-fruit-flies-fast" />} />
        <Route path="answers/remove-mould-bathroom" element={<VerifiedAnswerPage slug="remove-mould-bathroom" />} />
        <Route path="answers/remove-limescale-showerhead" element={<VerifiedAnswerPage slug="remove-limescale-showerhead" />} />
        <Route path="answers/open-stuck-jar" element={<VerifiedAnswerPage slug="open-stuck-jar" />} />
        <Route path="answers/peel-boiled-egg-easily" element={<VerifiedAnswerPage slug="peel-boiled-egg-easily" />} />
        <Route path="answers/store-eggs-last-longer" element={<VerifiedAnswerPage slug="store-eggs-last-longer" />} />
        <Route path="answers/check-if-egg-fresh" element={<VerifiedAnswerPage slug="check-if-egg-fresh" />} />
        <Route path="answers/make-family-budget" element={<VerifiedAnswerPage slug="make-family-budget" />} />
        <Route path="answers/sleep-better" element={<VerifiedAnswerPage slug="sleep-better" />} />
        <Route path="answers/stop-nosebleed" element={<VerifiedAnswerPage slug="stop-nosebleed" />} />
        <Route path="answers/save-money-everyday-expenses" element={<VerifiedAnswerPage slug="save-money-everyday-expenses" />} />
        <Route path="answers/why-is-sky-blue" element={<VerifiedAnswerPage slug="why-is-sky-blue" />} />
        <Route path="answers/what-causes-rain" element={<VerifiedAnswerPage slug="what-causes-rain" />} />
        <Route path="answers/how-are-rainbows-formed" element={<VerifiedAnswerPage slug="how-are-rainbows-formed" />} />
        <Route path="answers/what-causes-thunder-lightning" element={<VerifiedAnswerPage slug="what-causes-thunder-lightning" />} />
        <Route path="answers/why-is-sea-salty" element={<VerifiedAnswerPage slug="why-is-sea-salty" />} />
        <Route path="answers/why-does-moon-change-shape" element={<VerifiedAnswerPage slug="why-does-moon-change-shape" />} />
        <Route path="answers/why-do-we-dream" element={<VerifiedAnswerPage slug="why-do-we-dream" />} />
        <Route path="answers/why-does-ice-float-water" element={<VerifiedAnswerPage slug="why-does-ice-float-water" />} />
        <Route path="answers/why-is-ocean-blue" element={<VerifiedAnswerPage slug="why-is-ocean-blue" />} />
        <Route path="answers/what-causes-day-night" element={<VerifiedAnswerPage slug="what-causes-day-night" />} />
        <Route path="answers/what-causes-seasons" element={<VerifiedAnswerPage slug="what-causes-seasons" />} />
        <Route path="answers/why-is-there-leap-year" element={<VerifiedAnswerPage slug="why-is-there-leap-year" />} />
        <Route path="answers/how-is-honey-made" element={<VerifiedAnswerPage slug="how-is-honey-made" />} />
        <Route path="answers/how-is-glass-made" element={<VerifiedAnswerPage slug="how-is-glass-made" />} />
        <Route path="answers/how-is-pearl-formed" element={<VerifiedAnswerPage slug="how-is-pearl-formed" />} />
        <Route path="answers/how-is-star-born" element={<VerifiedAnswerPage slug="how-is-star-born" />} />
        <Route path="answers/why-do-we-yawn" element={<VerifiedAnswerPage slug="why-do-we-yawn" />} />
        <Route path="answers/why-do-cats-purr" element={<VerifiedAnswerPage slug="why-do-cats-purr" />} />
        <Route path="answers/how-many-weeks-in-year" element={<VerifiedAnswerPage slug="how-many-weeks-in-year" />} />
        <Route path="answers/factorial-of-100" element={<VerifiedAnswerPage slug="factorial-of-100" />} />
        <Route path="answers/spot-phishing-email" element={<VerifiedAnswerPage slug="spot-phishing-email" />} />
        <Route path="answers/clicked-phishing-link" element={<VerifiedAnswerPage slug="clicked-phishing-link" />} />
        <Route path="answers/create-strong-password" element={<VerifiedAnswerPage slug="create-strong-password" />} />
        <Route path="answers/what-is-two-factor-authentication" element={<VerifiedAnswerPage slug="what-is-two-factor-authentication" />} />
        <Route path="answers/how-to-know-website-safe" element={<VerifiedAnswerPage slug="how-to-know-website-safe" />} />
        <Route path="answers/recover-hacked-facebook-account" element={<VerifiedAnswerPage slug="recover-hacked-facebook-account" />} />
        <Route path="answers/recover-hacked-gmail-account" element={<VerifiedAnswerPage slug="recover-hacked-gmail-account" />} />
        <Route path="answers/spot-fake-job-offer-freelancing-scam" element={<VerifiedAnswerPage slug="spot-fake-job-offer-freelancing-scam" />} />
        <Route path="answers/stop-spam-calls-messages" element={<VerifiedAnswerPage slug="stop-spam-calls-messages" />} />
        <Route path="answers/what-is-otp-fraud" element={<VerifiedAnswerPage slug="what-is-otp-fraud" />} />
        <Route path="answers/safe-use-public-wi-fi-banking" element={<VerifiedAnswerPage slug="safe-use-public-wi-fi-banking" />} />
        <Route path="answers/check-password-has-leaked" element={<VerifiedAnswerPage slug="check-password-has-leaked" />} />
        <Route path="answers/report-cybercrime-bangladesh" element={<VerifiedAnswerPage slug="report-cybercrime-bangladesh" />} />
        <Route path="answers/ransomware-protect-myself" element={<VerifiedAnswerPage slug="ransomware-protect-myself" />} />
        <Route path="answers/protect-children-online" element={<VerifiedAnswerPage slug="protect-children-online" />} />
        <Route path="answers/spot-fake-bkash-nagad-agent-scam" element={<VerifiedAnswerPage slug="spot-fake-bkash-nagad-agent-scam" />} />
        <Route path="answers/money-stolen-bkash-nagad" element={<VerifiedAnswerPage slug="money-stolen-bkash-nagad" />} />
        <Route path="answers/turn-login-alerts-facebook-google" element={<VerifiedAnswerPage slug="turn-login-alerts-facebook-google" />} />
        <Route path="answers/vpn-should-i-use-one" element={<VerifiedAnswerPage slug="vpn-should-i-use-one" />} />
        <Route path="answers/delete-personal-data-website-app" element={<VerifiedAnswerPage slug="delete-personal-data-website-app" />} />
        <Route path="answers/write-job-application-bangla" element={<VerifiedAnswerPage slug="write-job-application-bangla" />} />
        <Route path="answers/calculate-percentage" element={<VerifiedAnswerPage slug="calculate-percentage" />} />
        <Route path="answers/change-car-tyre" element={<VerifiedAnswerPage slug="change-car-tyre" />} />
        <Route path="answers/convert-pdf-word" element={<VerifiedAnswerPage slug="convert-pdf-word" />} />
        <Route path="answers/plan-trip-budget" element={<VerifiedAnswerPage slug="plan-trip-budget" />} />
        <Route path="answers/learn-spoken-english-home" element={<VerifiedAnswerPage slug="learn-spoken-english-home" />} />
        <Route path="answers/write-leave-application-school-office" element={<VerifiedAnswerPage slug="write-leave-application-school-office" />} />
        <Route path="answers/check-time-another-country" element={<VerifiedAnswerPage slug="check-time-another-country" />} />
        <Route path="answers/calculate-number-days-between-two-dates" element={<VerifiedAnswerPage slug="calculate-number-days-between-two-dates" />} />
        <Route path="answers/convert-units-kg-pounds-km-miles" element={<VerifiedAnswerPage slug="convert-units-kg-pounds-km-miles" />} />
        <Route path="answers/make-study-timetable" element={<VerifiedAnswerPage slug="make-study-timetable" />} />
        <Route path="answers/start-small-business-bangladesh" element={<VerifiedAnswerPage slug="start-small-business-bangladesh" />} />
        <Route path="answers/open-bank-account-bangladesh" element={<VerifiedAnswerPage slug="open-bank-account-bangladesh" />} />
        <Route path="answers/receive-remittance-bangladesh" element={<VerifiedAnswerPage slug="receive-remittance-bangladesh" />} />
        <Route path="answers/check-weather" element={<VerifiedAnswerPage slug="check-weather" />} />
        <Route path="answers/find-qibla-direction" element={<VerifiedAnswerPage slug="find-qibla-direction" />} />
        <Route path="answers/convert-bangla-date-english-date" element={<VerifiedAnswerPage slug="convert-bangla-date-english-date" />} />
        <Route path="answers/write-cover-letter-scholarship-application" element={<VerifiedAnswerPage slug="write-cover-letter-scholarship-application" />} />
        <Route path="answers/improve-handwriting" element={<VerifiedAnswerPage slug="improve-handwriting" />} />
        <Route path="answers/send-money-abroad-bangladesh" element={<VerifiedAnswerPage slug="send-money-abroad-bangladesh" />} />
        <Route path="answers/check-whether-ai-answer-correct" element={<VerifiedAnswerPage slug="check-whether-ai-answer-correct" />} />
        <Route path="answers/use-ai-learn-english" element={<VerifiedAnswerPage slug="use-ai-learn-english" />} />
        <Route path="answers/make-videos-ai" element={<VerifiedAnswerPage slug="make-videos-ai" />} />
        <Route path="answers/write-excel-formulas-ai" element={<VerifiedAnswerPage slug="write-excel-formulas-ai" />} />
        <Route path="answers/write-professional-email-ai" element={<VerifiedAnswerPage slug="write-professional-email-ai" />} />
        <Route path="answers/translate-ai" element={<VerifiedAnswerPage slug="translate-ai" />} />
        <Route path="answers/protect-personal-data-using-ai" element={<VerifiedAnswerPage slug="protect-personal-data-using-ai" />} />
        <Route path="answers/claude-different-chatgpt" element={<VerifiedAnswerPage slug="claude-different-chatgpt" />} />
        <Route path="answers/use-ai-studying-exam-preparation" element={<VerifiedAnswerPage slug="use-ai-studying-exam-preparation" />} />
        <Route path="answers/perplexity-use-research" element={<VerifiedAnswerPage slug="perplexity-use-research" />} />
        {/* Eduvelto News (2 Dec 2026): hub + one explicit route per
            story (see src/lib/news.ts). */}
        <Route path="news" element={<NewsHubPage />} />
        {/* Eduvelto Sports (2 Dec 2026): live cricket + football
            scores hub + match scorecard view (see src/lib/sports.ts).
            Match ids are TheSportsDB event ids — dynamic, so only
            the hub is prerendered. */}
        <Route path="sports" element={<SportsHubPage />} />
        <Route path="sports/match/:sport/:id" element={<SportsMatchPage />} />
        {/* Eduvelto Games (2 Dec 2026): Brain Games hub — Wordle +
            Draw a Perfect Circle + "আমার জীবন" visual idle-tycoon
            life simulator (rebuilt from the AI Mode code) + 2048 +
            Sudoku + Reaction Time + Math Duel + Perfect Circle (AI
            variance scoring) + Infinite Alchemy + Human Benchmark
            4-in-1 + Spend $100 Billion (see src/lib/games.ts).
            The old text-story /games/life 301s to /games/amar-jibon
            (server + client, 2 Dec 2026). The duplicate old
            least-squares /games/circle 301s to /games/perfect-circle
            (server + client, 7 Dec 2026, coordinator #8) — the old
            page was removed. */}
        <Route path="games" element={<GamesHubPage />} />
        <Route path="games/wordle" element={<WordleGamePage />} />
        <Route path="games/circle" element={<Navigate to="../games/perfect-circle" replace />} />
        <Route path="games/amar-jibon" element={<AmarJibonGamePage />} />
        <Route path="games/amar-jibon-3d" element={<AmarJibon3DGamePage />} />
        <Route path="games/life" element={<Navigate to="../games/amar-jibon" replace />} />
        <Route path="games/2048" element={<Game2048Page />} />
        <Route path="games/sudoku" element={<SudokuGamePage />} />
        <Route path="games/reaction" element={<ReactionGamePage />} />
        <Route path="games/math-duel" element={<MathDuelGamePage />} />
        <Route path="games/perfect-circle" element={<PerfectCircleGamePage />} />
        <Route path="games/infinite-alchemy" element={<InfiniteAlchemyGamePage />} />
        <Route path="games/human-benchmark" element={<HumanBenchmarkGamePage />} />
        <Route path="games/spend-billionaire-money" element={<SpendBillionGamePage />} />
        <Route path="games/suika" element={<SuikaGamePage />} />
        <Route path="games/password-game" element={<PasswordGamePage />} />
        <Route path="games/higher-or-lower" element={<HigherLowerGamePage />} />
        <Route path="games/map-pin" element={<MapPinGamePage />} />
        <Route path="games/runner" element={<RunnerGamePage />} />
        <Route path="games/color-blind" element={<ColorBlindGamePage />} />
        <Route path="games/drive-3d" element={<Drive3DGamePage />} />
        <Route path="games/number-memory" element={<NumberMemoryGamePage />} />
        <Route path="games/word-scramble" element={<WordScrambleGamePage />} />
        <Route path="creator" element={<CreatorHubPage />} />
        <Route path="news/hsc-supplementary-exams-begin-2026" element={<NewsArticlePage slug="hsc-supplementary-exams-begin-2026" />} />
        <Route path="news/hsc-reassessment-results-2026" element={<NewsArticlePage slug="hsc-reassessment-results-2026" />} />
        <Route path="news/medical-admission-test-18-december-2026" element={<NewsArticlePage slug="medical-admission-test-18-december-2026" />} />
        <Route path="news/buet-admission-circular-2026-27" element={<NewsArticlePage slug="buet-admission-circular-2026-27" />} />
        <Route path="news/dhaka-university-admission-tests-december-2026" element={<NewsArticlePage slug="dhaka-university-admission-tests-december-2026" />} />
        <Route path="news/government-school-admission-2027" element={<NewsArticlePage slug="government-school-admission-2027" />} />
        <Route path="news/stipend-programme-nearly-one-crore-students" element={<NewsArticlePage slug="stipend-programme-nearly-one-crore-students" />} />
        <Route path="news/pisa-2025-east-asia-leads-global-scores-fall" element={<NewsArticlePage slug="pisa-2025-east-asia-leads-global-scores-fall" />} />
        <Route path="news/medical-admission-no-deadline-extension" element={<NewsArticlePage slug="medical-admission-no-deadline-extension" />} />
        <Route path="news/university-applications-open-december-2026" element={<NewsArticlePage slug="university-applications-open-december-2026" />} />
        <Route path="news/hsc-girls-lead-pass-rate-trail-gpa5" element={<NewsArticlePage slug="hsc-girls-lead-pass-rate-trail-gpa5" />} />
        <Route path="news/ntrca-ninth-teacher-recruitment-exam-december" element={<NewsArticlePage slug="ntrca-ninth-teacher-recruitment-exam-december" />} />
        <Route path="news/junior-scholarship-exams-8-december-2026" element={<NewsArticlePage slug="junior-scholarship-exams-8-december-2026" />} />
        <Route path="news/non-government-school-admissions-december-2026" element={<NewsArticlePage slug="non-government-school-admissions-december-2026" />} />
        <Route path="news/commonwealth-shared-scholarships-deadline-8-december" element={<NewsArticlePage slug="commonwealth-shared-scholarships-deadline-8-december" />} />
        <Route path="news/ssc-2027-routine-14-march" element={<NewsArticlePage slug="ssc-2027-routine-14-march" />} />
        <Route path="news/du-science-unit-test-12-december-2026" element={<NewsArticlePage slug="du-science-unit-test-12-december-2026" />} />
        <Route path="news/gst-cluster-application-dates-changed-2026" element={<NewsArticlePage slug="gst-cluster-application-dates-changed-2026" />} />
        <Route path="news/ntrca-teacher-circular-target-31-december-2026" element={<NewsArticlePage slug="ntrca-teacher-circular-target-31-december-2026" />} />
        <Route path="news/primary-teacher-vacancies-promotions-2026" element={<NewsArticlePage slug="primary-teacher-vacancies-promotions-2026" />} />
        <Route path="news/biam-foundation-teacher-recruitment-2026" element={<NewsArticlePage slug="biam-foundation-teacher-recruitment-2026" />} />
        <Route path="news/bangladesh-police-si-recruitment-2026" element={<NewsArticlePage slug="bangladesh-police-si-recruitment-2026" />} />
        <Route path="news/acc-constable-office-support-recruitment-2026" element={<NewsArticlePage slug="acc-constable-office-support-recruitment-2026" />} />
        <Route path="news/brri-scientific-officer-recruitment-2026" element={<NewsArticlePage slug="brri-scientific-officer-recruitment-2026" />} />
        <Route path="news/brri-recruitment-circular-02-2026" element={<NewsArticlePage slug="brri-recruitment-circular-02-2026" />} />
        <Route path="news/sadharan-bima-corporation-recruitment-2026" element={<NewsArticlePage slug="sadharan-bima-corporation-recruitment-2026" />} />
        <Route path="news/lged-recruitment-263-posts-2026" element={<NewsArticlePage slug="lged-recruitment-263-posts-2026" />} />
        <Route path="news/land-ministry-surveyor-recruitment-2026" element={<NewsArticlePage slug="land-ministry-surveyor-recruitment-2026" />} />
        <Route path="news/pmo-directorate-recruitment-746-posts-2026" element={<NewsArticlePage slug="pmo-directorate-recruitment-746-posts-2026" />} />
        <Route path="news/bangladesh-bank-assistant-director-recruitment-2026" element={<NewsArticlePage slug="bangladesh-bank-assistant-director-recruitment-2026" />} />
        <Route path="news/bwdb-recruitment-879-posts-2026" element={<NewsArticlePage slug="bwdb-recruitment-879-posts-2026" />} />
        <Route path="news/bbs-recruitment-196-posts-2026" element={<NewsArticlePage slug="bbs-recruitment-196-posts-2026" />} />
        <Route path="news/acc-recruitment-159-posts-2026" element={<NewsArticlePage slug="acc-recruitment-159-posts-2026" />} />
        <Route path="news/bepza-recruitment-332-posts-2026" element={<NewsArticlePage slug="bepza-recruitment-332-posts-2026" />} />
        <Route path="news/postal-central-circle-recruitment-490-posts-2026" element={<NewsArticlePage slug="postal-central-circle-recruitment-490-posts-2026" />} />
        <Route path="news/chattogram-port-recruitment-closed-2026" element={<NewsArticlePage slug="chattogram-port-recruitment-closed-2026" />} />
        <Route path="news/current-government-circulars-december-2026" element={<NewsArticlePage slug="current-government-circulars-december-2026" />} />
        <Route path="news/epfl-excellence-fellowship-deadline-15-december-2026" element={<NewsArticlePage slug="epfl-excellence-fellowship-deadline-15-december-2026" />} />
        <Route path="news/ens-paris-international-selection-deadline-15-december-2026" element={<NewsArticlePage slug="ens-paris-international-selection-deadline-15-december-2026" />} />
        <Route path="news/national-taiwan-university-admissions-september-2027" element={<NewsArticlePage slug="national-taiwan-university-admissions-september-2027" />} />
        <Route path="news/erasmus-mundus-joint-masters-applications-2027" element={<NewsArticlePage slug="erasmus-mundus-joint-masters-applications-2027" />} />
        <Route path="news/eiffel-excellence-scholarship-france-2027" element={<NewsArticlePage slug="eiffel-excellence-scholarship-france-2027" />} />
        <Route path="news/swedish-institute-scholarships-2027-bangladesh" element={<NewsArticlePage slug="swedish-institute-scholarships-2027-bangladesh" />} />
        <Route path="news/gates-cambridge-scholarship-january-2027" element={<NewsArticlePage slug="gates-cambridge-scholarship-january-2027" />} />
        <Route path="news/kaist-fall-2027-graduate-admission-scholarship" element={<NewsArticlePage slug="kaist-fall-2027-graduate-admission-scholarship" />} />
        <Route path="news/medical-admit-card-download-14-december-2026" element={<NewsArticlePage slug="medical-admit-card-download-14-december-2026" />} />
        <Route path="news/du-iba-bba-first-phase-result-communication-assessment-2026" element={<NewsArticlePage slug="du-iba-bba-first-phase-result-communication-assessment-2026" />} />
        <Route path="news/stipendium-hungaricum-scholarship-2027-bangladesh" element={<NewsArticlePage slug="stipendium-hungaricum-scholarship-2027-bangladesh" />} />
        <Route path="news/queen-elizabeth-commonwealth-scholarships-2027" element={<NewsArticlePage slug="queen-elizabeth-commonwealth-scholarships-2027" />} />
        <Route path="news/american-university-emerging-global-leader-scholarship-2027" element={<NewsArticlePage slug="american-university-emerging-global-leader-scholarship-2027" />} />
        <Route path="news/mopga-fellowship-france-deadline-15-december-2026" element={<NewsArticlePage slug="mopga-fellowship-france-deadline-15-december-2026" />} />
        <Route path="news/university-of-sydney-rtp-scholarships-deadline-18-december-2026" element={<NewsArticlePage slug="university-of-sydney-rtp-scholarships-deadline-18-december-2026" />} />
        <Route path="news/kth-scholarship-sweden-2027" element={<NewsArticlePage slug="kth-scholarship-sweden-2027" />} />
        <Route path="news/ku-leuven-inspiring-outstanding-scholarship-2027" element={<NewsArticlePage slug="ku-leuven-inspiring-outstanding-scholarship-2027" />} />
        <Route path="news/unsw-international-scholarships-term-2-2027" element={<NewsArticlePage slug="unsw-international-scholarships-term-2-2027" />} />
        <Route path="news/bitac-recruitment-69-posts-2026" element={<NewsArticlePage slug="bitac-recruitment-69-posts-2026" />} />
        <Route path="news/dc-office-shariatpur-recruitment-26-posts-2026" element={<NewsArticlePage slug="dc-office-shariatpur-recruitment-26-posts-2026" />} />
        <Route path="news/bangladesh-admission-deadlines-15-december-2026" element={<NewsArticlePage slug="bangladesh-admission-deadlines-15-december-2026" />} />
        <Route path="news/queens-university-belfast-qs-ranking-174-2026" element={<NewsArticlePage slug="queens-university-belfast-qs-ranking-174-2026" />} />
        <Route path="news/macquarie-medibank-scholarship-deadline-18-december-2026" element={<NewsArticlePage slug="macquarie-medibank-scholarship-deadline-18-december-2026" />} />
        <Route path="news/astar-graduate-scholarship-singapore-2027" element={<NewsArticlePage slug="astar-graduate-scholarship-singapore-2027" />} />
        <Route path="news/chinese-government-scholarship-2027-bangladesh" element={<NewsArticlePage slug="chinese-government-scholarship-2027-bangladesh" />} />
        <Route path="news/global-ugrad-exchange-2027-bangladesh" element={<NewsArticlePage slug="global-ugrad-exchange-2027-bangladesh" />} />
        <Route path="news/biwta-recruitment-138-posts-2026" element={<NewsArticlePage slug="biwta-recruitment-138-posts-2026" />} />
        <Route path="news/50th-bcs-final-result-2026" element={<NewsArticlePage slug="50th-bcs-final-result-2026" />} />
        <Route path="news/medical-du-admission-tests-17-19-december-2026" element={<NewsArticlePage slug="medical-du-admission-tests-17-19-december-2026" />} />
        <Route path="news/tampere-university-masters-applications-2027" element={<NewsArticlePage slug="tampere-university-masters-applications-2027" />} />
        <Route path="news/finland-joint-application-january-2027" element={<NewsArticlePage slug="finland-joint-application-january-2027" />} />
        <Route path="news/ucas-equal-consideration-deadline-13-january-2027" element={<NewsArticlePage slug="ucas-equal-consideration-deadline-13-january-2027" />} />
        <Route path="news/turkiye-scholarships-2027-window" element={<NewsArticlePage slug="turkiye-scholarships-2027-window" />} />
        <Route path="news/joint-japan-world-bank-scholarship-2027" element={<NewsArticlePage slug="joint-japan-world-bank-scholarship-2027" />} />
        <Route path="news/manchester-presidents-doctoral-scholar-deadline-18-december-2026" element={<NewsArticlePage slug="manchester-presidents-doctoral-scholar-deadline-18-december-2026" />} />
        <Route path="news/sfu-entrance-scholarships-deadline-20-december-2026" element={<NewsArticlePage slug="sfu-entrance-scholarships-deadline-20-december-2026" />} />
        <Route path="news/jahangirnagar-admission-deadline-extended-18-december-2026" element={<NewsArticlePage slug="jahangirnagar-admission-deadline-extended-18-december-2026" />} />
        <Route path="news/comilla-university-admission-2026-27" element={<NewsArticlePage slug="comilla-university-admission-2026-27" />} />
        <Route path="news/civil-surgeon-jashore-recruitment-199-posts-2026" element={<NewsArticlePage slug="civil-surgeon-jashore-recruitment-199-posts-2026" />} />
        <Route path="news/government-circulars-mid-december-2026-roundup" element={<NewsArticlePage slug="government-circulars-mid-december-2026-roundup" />} />
        <Route path="news/sciences-po-emile-boutmy-scholarship-2027" element={<NewsArticlePage slug="sciences-po-emile-boutmy-scholarship-2027" />} />
        <Route path="news/university-of-amsterdam-llams-scholarship-2027" element={<NewsArticlePage slug="university-of-amsterdam-llams-scholarship-2027" />} />
        <Route path="news/uppsala-university-global-scholarship-2027" element={<NewsArticlePage slug="uppsala-university-global-scholarship-2027" />} />
        <Route path="news/university-of-gothenburg-axel-adler-scholarship-2027" element={<NewsArticlePage slug="university-of-gothenburg-axel-adler-scholarship-2027" />} />
        <Route path="news/chittagong-university-admission-2026-27" element={<NewsArticlePage slug="chittagong-university-admission-2026-27" />} />
        <Route path="news/bangladesh-education-holiday-list-academic-calendar-2027" element={<NewsArticlePage slug="bangladesh-education-holiday-list-academic-calendar-2027" />} />
        <Route path="news/ideal-school-motijheel-admission-result-2027-classes-4-5-6" element={<NewsArticlePage slug="ideal-school-motijheel-admission-result-2027-classes-4-5-6" />} />
        <Route path="news/diploma-engineering-3rd-4th-semester-final-list-2026" element={<NewsArticlePage slug="diploma-engineering-3rd-4th-semester-final-list-2026" />} />
        <Route path="news/50th-bcs-non-cadre-result-2026" element={<NewsArticlePage slug="50th-bcs-non-cadre-result-2026" />} />
        <Route path="news/bangladesh-free-textbook-distribution-festival-2027" element={<NewsArticlePage slug="bangladesh-free-textbook-distribution-festival-2027" />} />
        <Route path="news/erasmus-mundus-floodrisk-scholarship-2027" element={<NewsArticlePage slug="erasmus-mundus-floodrisk-scholarship-2027" />} />
        <Route path="news/erasmus-mundus-groundwatch-scholarship-2027" element={<NewsArticlePage slug="erasmus-mundus-groundwatch-scholarship-2027" />} />
        <Route path="news/erasmus-mundus-each-analytical-chemistry-2027" element={<NewsArticlePage slug="erasmus-mundus-each-analytical-chemistry-2027" />} />
        <Route path="news/forest-department-recruitment-345-posts-2026" element={<NewsArticlePage slug="forest-department-recruitment-345-posts-2026" />} />
        <Route path="news/government-textile-engineering-colleges-admission-2026-27" element={<NewsArticlePage slug="government-textile-engineering-colleges-admission-2026-27" />} />
        <Route path="news/dls-recruitment-221-posts-deadline-23-december-2026" element={<NewsArticlePage slug="dls-recruitment-221-posts-deadline-23-december-2026" />} />
        <Route path="news/chittagong-university-ward-quota-permanently-cancelled-2026" element={<NewsArticlePage slug="chittagong-university-ward-quota-permanently-cancelled-2026" />} />
        <Route path="news/nu-degree-pass-first-release-slip-2025-26" element={<NewsArticlePage slug="nu-degree-pass-first-release-slip-2025-26" />} />
        <Route path="news/waseda-gsaps-mext-scholarship-september-2027" element={<NewsArticlePage slug="waseda-gsaps-mext-scholarship-september-2027" />} />
        <Route path="news/iit-delhi-queensland-joint-phd-july-2027" element={<NewsArticlePage slug="iit-delhi-queensland-joint-phd-july-2027" />} />
        <Route path="news/waseda-ips-mext-scholarship-deadline-24-december-2026" element={<NewsArticlePage slug="waseda-ips-mext-scholarship-deadline-24-december-2026" />} />
        <Route path="news/ntu-nanyang-presidents-graduate-scholarship-2027" element={<NewsArticlePage slug="ntu-nanyang-presidents-graduate-scholarship-2027" />} />
        <Route path="news/mist-admission-applications-2026-27" element={<NewsArticlePage slug="mist-admission-applications-2026-27" />} />
        <Route path="news/islamic-foundation-project-recruitment-53-posts-2026" element={<NewsArticlePage slug="islamic-foundation-project-recruitment-53-posts-2026" />} />
        <Route path="news/mpo-teachers-ninth-pay-scale-finance-approval-2026" element={<NewsArticlePage slug="mpo-teachers-ninth-pay-scale-finance-approval-2026" />} />
        <Route path="news/national-vitamin-a-plus-campaign-29-december-2026" element={<NewsArticlePage slug="national-vitamin-a-plus-campaign-29-december-2026" />} />
        <Route path="news/cuet-admission-test-23-january-2027" element={<NewsArticlePage slug="cuet-admission-test-23-january-2027" />} />
        <Route path="news/nu-masters-professional-merit-list-22-december-2026" element={<NewsArticlePage slug="nu-masters-professional-merit-list-22-december-2026" />} />
        <Route path="news/hstu-admission-applications-open-23-december-2026" element={<NewsArticlePage slug="hstu-admission-applications-open-23-december-2026" />} />
        <Route path="news/kaust-fall-2027-application-deadline-3-january" element={<NewsArticlePage slug="kaust-fall-2027-application-deadline-3-january" />} />
        <Route path="news/qut-new-colombo-plan-scholarships-2027-record-400" element={<NewsArticlePage slug="qut-new-colombo-plan-scholarships-2027-record-400" />} />
        <Route path="news/marshall-scholarships-2027-cohort-56-announced" element={<NewsArticlePage slug="marshall-scholarships-2027-cohort-56-announced" />} />
        <Route path="news/bpsc-non-cadre-circulars-97-156-2026" element={<NewsArticlePage slug="bpsc-non-cadre-circulars-97-156-2026" />} />
        <Route path="news/university-admission-test-dates-2026-27" element={<NewsArticlePage slug="university-admission-test-dates-2026-27" />} />
        <Route path="news/mora-recruitment-10-posts-2026" element={<NewsArticlePage slug="mora-recruitment-10-posts-2026" />} />
        <Route path="news/mbbs-bds-result-within-two-days-2026" element={<NewsArticlePage slug="mbbs-bds-result-within-two-days-2026" />} />
        <Route path="news/ciid-recruitment-108-posts-2026" element={<NewsArticlePage slug="ciid-recruitment-108-posts-2026" />} />
        <Route path="news/nl-scholarship-netherlands-2027" element={<NewsArticlePage slug="nl-scholarship-netherlands-2027" />} />
        <Route path="news/aalto-university-excellence-scholarship-2027" element={<NewsArticlePage slug="aalto-university-excellence-scholarship-2027" />} />
        <Route path="news/university-of-helsinki-masters-scholarship-2027" element={<NewsArticlePage slug="university-of-helsinki-masters-scholarship-2027" />} />
        <Route path="news/bristol-think-big-scholarship-2027" element={<NewsArticlePage slug="bristol-think-big-scholarship-2027" />} />
        <Route path="news/sust-admission-2026-27" element={<NewsArticlePage slug="sust-admission-2026-27" />} />
        <Route path="news/minnesota-global-excellence-scholarship-2027" element={<NewsArticlePage slug="minnesota-global-excellence-scholarship-2027" />} />
        <Route path="news/paris-cite-smarts-up-scholarship-2027" element={<NewsArticlePage slug="paris-cite-smarts-up-scholarship-2027" />} />
        <Route path="news/ubc-international-entrance-scholarships-2027" element={<NewsArticlePage slug="ubc-international-entrance-scholarships-2027" />} />
        <Route path="news/unesco-education-internship-pool-2026" element={<NewsArticlePage slug="unesco-education-internship-pool-2026" />} />
        <Route path="news/bangladesh-bank-assistant-director-research-2026" element={<NewsArticlePage slug="bangladesh-bank-assistant-director-research-2026" />} />
        <Route path="news/bank-cyber-threat-online-services-limited-december-2026" element={<NewsArticlePage slug="bank-cyber-threat-online-services-limited-december-2026" />} />
        <Route path="news/unesco-273-million-out-of-school-2024" element={<NewsArticlePage slug="unesco-273-million-out-of-school-2024" />} />
        <Route path="news/mbbs-first-taskia-nusrat-ishra-2026" element={<NewsArticlePage slug="mbbs-first-taskia-nusrat-ishra-2026" />} />
        <Route path="news/police-clearance-certificate-fee-1725-vat-december-2026" element={<NewsArticlePage slug="police-clearance-certificate-fee-1725-vat-december-2026" />} />
        <Route path="news/imperial-presidents-phd-scholarships-2027" element={<NewsArticlePage slug="imperial-presidents-phd-scholarships-2027" />} />
        <Route path="news/oxford-clarendon-scholarships-2027-entry" element={<NewsArticlePage slug="oxford-clarendon-scholarships-2027-entry" />} />
        <Route path="news/sweden-university-admissions-autumn-2027" element={<NewsArticlePage slug="sweden-university-admissions-autumn-2027" />} />
        <Route path="news/leicester-great-scholarship-bangladesh-2027" element={<NewsArticlePage slug="leicester-great-scholarship-bangladesh-2027" />} />
        <Route path="news/mbbs-bds-admission-schedule-rescrutiny-2026-27" element={<NewsArticlePage slug="mbbs-bds-admission-schedule-rescrutiny-2026-27" />} />
        <Route path="news/anso-cas-twas-unesco-phd-scholarship-2027" element={<NewsArticlePage slug="anso-cas-twas-unesco-phd-scholarship-2027" />} />
        {/* Bangladesh Services hub ("সেবা", 3 Dec 2026): /services hub +
            one explicit route per guide (see src/lib/services.ts). */}
        <Route path="services" element={<ServicesHubPage />} />
        <Route path="services/khatian-namjari" element={<ServicesDetailPage slug="khatian-namjari" />} />
        <Route path="services/nid-correction" element={<ServicesDetailPage slug="nid-correction" />} />
        <Route path="services/e-passport-guide" element={<ServicesDetailPage slug="e-passport-guide" />} />
        <Route path="services/government-school-admission-2027" element={<ServicesDetailPage slug="government-school-admission-2027" />} />
        <Route path="services/birth-registration" element={<ServicesDetailPage slug="birth-registration" />} />
        <Route path="services/train-ticket" element={<ServicesDetailPage slug="train-ticket" />} />
        <Route path="services/driving-licence-guide" element={<ServicesDetailPage slug="driving-licence-guide" />} />
        <Route path="services/land-tax-guide" element={<ServicesDetailPage slug="land-tax-guide" />} />
        <Route path="services/police-clearance" element={<ServicesDetailPage slug="police-clearance" />} />
        <Route path="services/trade-licence" element={<ServicesDetailPage slug="trade-licence" />} />
        <Route path="services/mygov-guide" element={<ServicesDetailPage slug="mygov-guide" />} />
        <Route path="services/germany-student-visa" element={<ServicesDetailPage slug="germany-student-visa" />} />
        <Route path="services/flight-ticket" element={<ServicesDetailPage slug="flight-ticket" />} />
        <Route path="services/online-shopping" element={<ServicesDetailPage slug="online-shopping" />} />
        <Route path="services/utility-bills" element={<ServicesDetailPage slug="utility-bills" />} />
        <Route path="services/doctor-hospital" element={<ServicesDetailPage slug="doctor-hospital" />} />
        <Route path="services/bhata-allowance" element={<ServicesDetailPage slug="bhata-allowance" />} />
        <Route path="services/visa-check" element={<ServicesDetailPage slug="visa-check" />} />
        <Route path="services/mouza-map-deed" element={<ServicesDetailPage slug="mouza-map-deed" />} />
        {/* Phase 2 (25 Nov 2026): Study Guides blog — /guides hub +
            15 long-form bilingual guides, one explicit route per
            slug (see PublicGuidePage). Same data file, same detail
            component as the /learn guides; NOT a parallel system. */}
        <Route path="guides" element={<GuidesHubPage />} />
        <Route path="guides/bcs-bangla-preparation" element={<PublicGuidePage guide="bcs-bangla-preparation" />} />
        <Route path="guides/bcs-english-preparation" element={<PublicGuidePage guide="bcs-english-preparation" />} />
        <Route path="guides/bcs-math-mental-ability" element={<PublicGuidePage guide="bcs-math-mental-ability" />} />
        <Route path="guides/bcs-science-ict-preparation" element={<PublicGuidePage guide="bcs-science-ict-preparation" />} />
        <Route path="guides/primary-bangla-english-preparation" element={<PublicGuidePage guide="primary-bangla-english-preparation" />} />
        <Route path="guides/primary-math-gk-preparation" element={<PublicGuidePage guide="primary-math-gk-preparation" />} />
        <Route path="guides/primary-viva-preparation" element={<PublicGuidePage guide="primary-viva-preparation" />} />
        <Route path="guides/bank-math-preparation" element={<PublicGuidePage guide="bank-math-preparation" />} />
        <Route path="guides/bank-english-gk-preparation" element={<PublicGuidePage guide="bank-english-gk-preparation" />} />
        <Route path="guides/ntrca-written-exam-preparation" element={<PublicGuidePage guide="ntrca-written-exam-preparation" />} />
        <Route path="guides/ntrca-viva-subject-preparation" element={<PublicGuidePage guide="ntrca-viva-subject-preparation" />} />
        <Route path="guides/gst-admission-preparation" element={<PublicGuidePage guide="gst-admission-preparation" />} />
        <Route path="guides/du-admission-preparation" element={<PublicGuidePage guide="du-admission-preparation" />} />
        <Route path="guides/nctb-books-study-method" element={<PublicGuidePage guide="nctb-books-study-method" />} />
        <Route path="guides/nctb-revision-before-exams" element={<PublicGuidePage guide="nctb-revision-before-exams" />} />
        {/* Trust/content batch (owner order 28 Nov 2026): 10 new
            tool-tied Study Guides, 800+ words in Bangla AND English
            each, grounded in the tools' own formulas — same pattern
            as the 15 Phase 2 guides above. */}
        <Route path="guides/ssc-hsc-gpa-calculation-guide" element={<PublicGuidePage guide="ssc-hsc-gpa-calculation-guide" />} />
        <Route path="guides/nu-cgpa-calculation-guide" element={<PublicGuidePage guide="nu-cgpa-calculation-guide" />} />
        <Route path="guides/land-measurement-bangladesh-guide" element={<PublicGuidePage guide="land-measurement-bangladesh-guide" />} />
        <Route path="guides/govt-job-age-calculation-guide" element={<PublicGuidePage guide="govt-job-age-calculation-guide" />} />
        <Route path="guides/bcs-exam-pattern-strategy-guide" element={<PublicGuidePage guide="bcs-exam-pattern-strategy-guide" />} />
        {/* Lane E (22 Dec 2026): BCS written marks distribution —
            subject-wise split from BPSC's 50th BCS written schedule
            notices; same explicit-route pattern as the guides above. */}
        <Route path="guides/bcs-written-marks-distribution-guide" element={<PublicGuidePage guide="bcs-written-marks-distribution-guide" />} />
        <Route path="guides/safe-pdf-usage-guide" element={<PublicGuidePage guide="safe-pdf-usage-guide" />} />
        <Route path="guides/loan-emi-calculation-guide" element={<PublicGuidePage guide="loan-emi-calculation-guide" />} />
        <Route path="guides/bmi-healthy-weight-guide" element={<PublicGuidePage guide="bmi-healthy-weight-guide" />} />
        <Route path="guides/age-calculation-guide" element={<PublicGuidePage guide="age-calculation-guide" />} />
        <Route path="guides/qr-code-image-tools-guide" element={<PublicGuidePage guide="qr-code-image-tools-guide" />} />
        {/* Eleventh guide (owner order 28 Nov 2026, 11:44): Negative
            Sentences — Class 3, general version, no personal name. */}
        <Route path="guides/negative-sentences-class-3" element={<PublicGuidePage guide="negative-sentences-class-3" />} />
        {/* FINISH BATCH 28 NOV — GUIDES A (1–5): 5 new tool-tied
            Study Guides — PDF compress, CV for freshers, cover
            letter, typing speed, compound interest. */}
        <Route path="guides/pdf-compress-guide" element={<PublicGuidePage guide="pdf-compress-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF merge guide — merged
            behaviour from PdfMergerTool. */}
        <Route path="guides/pdf-merge-guide" element={<PublicGuidePage guide="pdf-merge-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF split guide — split
            behaviour from PdfSplitterTool. */}
        <Route path="guides/pdf-split-guide" element={<PublicGuidePage guide="pdf-split-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF to Word guide — text
            extraction from PdfToWordTool. */}
        <Route path="guides/pdf-to-word-guide" element={<PublicGuidePage guide="pdf-to-word-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): Image to PDF guide —
            image behaviour from ImageToPdfTool + buildImagesPdf. */}
        <Route path="guides/image-to-pdf-guide" element={<PublicGuidePage guide="image-to-pdf-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF to JPG guide — page
            rendering from PdfToJpgTool. */}
        <Route path="guides/pdf-to-jpg-guide" element={<PublicGuidePage guide="pdf-to-jpg-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF rotate guide — page
            rotation from PdfRotateTool + rotatePdfPages. */}
        <Route path="guides/pdf-rotate-guide" element={<PublicGuidePage guide="pdf-rotate-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF remove-pages guide —
            page removal from PdfPageRemoverTool + removePdfPages. */}
        <Route path="guides/pdf-remove-pages-guide" element={<PublicGuidePage guide="pdf-remove-pages-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF watermark guide —
            stamping from PdfWatermarkTool + stampPdfWatermark. */}
        <Route path="guides/pdf-watermark-guide" element={<PublicGuidePage guide="pdf-watermark-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF protect guide —
            AES-256 protection from PdfPasswordProtectorTool (QPDF). */}
        <Route path="guides/pdf-protect-guide" element={<PublicGuidePage guide="pdf-protect-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): Scan to PDF guide —
            camera capture + cleanup from ScanToPdfTool. */}
        <Route path="guides/scan-to-pdf-guide" element={<PublicGuidePage guide="scan-to-pdf-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF sign guide —
            visible signatures from PdfSignerTool + signPdf. */}
        <Route path="guides/pdf-sign-guide" element={<PublicGuidePage guide="pdf-sign-guide" />} />
        {/* PDF guides (owner order 6 Dec 2026): PDF OCR guide —
            text extraction from PdfOcrTool + ocrPdf. */}
        <Route path="guides/pdf-ocr-guide" element={<PublicGuidePage guide="pdf-ocr-guide" />} />
        <Route path="guides/vwb-application-guide" element={<PublicGuidePage guide="vwb-application-guide" />} />
        <Route path="guides/cv-writing-freshers-guide" element={<PublicGuidePage guide="cv-writing-freshers-guide" />} />
        <Route path="guides/cover-letter-writing-guide" element={<PublicGuidePage guide="cover-letter-writing-guide" />} />
        <Route path="guides/typing-speed-improve-guide" element={<PublicGuidePage guide="typing-speed-improve-guide" />} />
        <Route path="guides/compound-interest-calculation-guide" element={<PublicGuidePage guide="compound-interest-calculation-guide" />} />
        {/* FINISH BATCH 28 NOV — GUIDES B (6–10): 5 new tool-tied
            Study Guides — discount/VAT, image compress+resize,
            percentage, BMR/TDEE, digital signature. */}
        <Route path="guides/discount-vat-profit-calculation-guide" element={<PublicGuidePage guide="discount-vat-profit-calculation-guide" />} />
        <Route path="guides/image-compress-resize-guide" element={<PublicGuidePage guide="image-compress-resize-guide" />} />
        <Route path="guides/percentage-calculation-guide" element={<PublicGuidePage guide="percentage-calculation-guide" />} />
        <Route path="guides/bmr-tdee-calorie-guide" element={<PublicGuidePage guide="bmr-tdee-calorie-guide" />} />
        <Route path="guides/digital-signature-maker-guide" element={<PublicGuidePage guide="digital-signature-maker-guide" />} />
        {/* Global Opportunity Hub (directive §3B): static guide
            routes MUST come before /opportunities/:oppId —
            otherwise the legacy '/opportunities/cv-builder' redirect matches
            :oppId='cv-builder'. */}
        <Route path="opportunities" element={<OpportunityHubPage />} />
        <Route path="opportunities/cv-builder" element={<Navigate to="../tools/cv-builder" replace />} />
        <Route path="opportunities/interview-prep" element={<OpportunityGuidePage kind="interview-prep" />} />
        <Route path="opportunities/career-guidance" element={<OpportunityGuidePage kind="career-guidance" />} />
        <Route path="opportunities/entrepreneurship" element={<OpportunityGuidePage kind="entrepreneurship" />} />
        <Route path="opportunities/income" element={<OpportunityGuidePage kind="income" />} />
        <Route path="opportunities/:oppId" element={<OpportunityDetailPage />} />
        <Route path="jobs/:exam/:tab" element={<JobHubPage />} />
        <Route path="jobs/:exam" element={<JobHubPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="library/:bookId" element={<BookPage />} />
        <Route path="books" element={<LibraryPage />} />
        <Route path="books/:bookId" element={<BookPage />} />
        <Route path="books/:bookId/chapters/:chapterId" element={<ChapterPage />} />
        <Route path="library/:bookId/chapters/:chapterId" element={<ChapterPage />} />
        <Route path="lessons/:lessonId" element={<LessonPage />} />
        <Route path="install" element={<InstallPage />} />
        <Route path="ai-teacher" element={<AiTeacherPage />} />
        <Route path="ai-assistant" element={<AiAssistantPage />} />
        <Route path="health" element={<HealthPage />} />
        <Route path="health/medicines" element={<HealthMedicinesPage />} />
        <Route path="health/diseases" element={<HealthDiseasesPage />} />
        <Route path="health/doctors" element={<HealthDoctorsPage />} />
        <Route path="health/hospitals" element={<HealthHospitalsPage />} />
        <Route path="health/report" element={<HealthReportPage />} />
        <Route path="life" element={<LifeHubPage />} />
        <Route path="life/budget" element={<LifeBudgetPage />} />
        <Route path="life/calculators" element={<LifeCalculatorsPage />} />
        <Route path="life/converters" element={<LifeConvertersPage />} />
        <Route path="life/planner" element={<LifePlannerPage />} />
        <Route path="life/pdf-tools" element={<LifePdfToolsPage />} />
        <Route path="life/health" element={<LifeHealthPage />} />
        <Route path="life/government" element={<LifeGovernmentPage />} />
        <Route path="life/travel" element={<LifeTravelPage />} />
        <Route path="life/services" element={<LifeServicesPage />} />
        {/* 100-Tools Project, Phase 1 (26 Nov 2026): /:lang/tools hub
            + slug-driven detail page (one component, all 105 tools). */}
        <Route path="tools" element={<ToolsHubPage />} />
        <Route path="tools/math-calculators" element={<MathCalculatorsPage />} />
        {/* Category hubs (17 Dec 2026): one landing page per tool
            category, registered before tools/:slug so a hub slug
            never resolves as a tool. */}
        {TOOL_CATEGORY_HUB_SLUGS.map((hubSlug) => (
          <Route
            key={hubSlug}
            path={`tools/${hubSlug}`}
            element={<ToolCategoryHubPage hubSlug={hubSlug} />}
          />
        ))}
        <Route path="tools/:slug" element={<ToolsDetailPage />} />
        {/* Growth batch, item 3 (28 Nov 2026): one rankable page per
            ordered unit pair — /{lang}/convert/kg-to-lb etc. The pair
            slug is `<from>-to-<to>` from the lifeConverters registry;
            colloquial spellings (kg-to-lbs) redirect to the canonical
            slug inside the page. */}
        <Route path="convert/:pair" element={<ConvertPairPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="why-eduvelto" element={<WhyEduveltoPage />} />
        <Route path="founder" element={<FounderPage />} />
        <Route path="contact" element={<ContactPage />} />
        {/* Phase 3 (25 Nov 2026): real /:lang/support page — the
            old /support 301 to /bn/contact is replaced. */}
        <Route path="support" element={<SupportPage />} />
        {/* 7-day sprint, Day 6 (26 Nov 2026): Suggestion PDF Store —
            honest coming-soon page (no verified PDF yet); same
            /:lang duplicate-routes pattern as /support. */}
        <Route path="suggestions" element={<SuggestionsPage />} />
        {/* Digital Store (owner order 29 Nov 2026, 06:32): the 4
            Gumroad products sold in BDT — bKash/Nagad TrxID verify +
            download. /digital-products 301-redirects here. */}
        <Route path="store" element={<StorePage />} />
        <Route path="store/medical-last-minute-note" element={<MedicalNotePage />} />
        <Route path="store/:slug" element={<StoreProductPage />} />
        <Route path="privacy-policy" element={<PrivacyPage />} />
        <Route path="tools-app-privacy" element={<ToolsAppPrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
        {/* Brand-SEO wave 1 (24 Nov 2026, F-08): trust/policy pages
            Google expects — editorial policy, content accuracy,
            certificate policy (quiz + Academy + Speak certificates;
            none is a government/academic credential) and
            disclaimer. All linked from the footer. */}
        <Route path="editorial-policy" element={<EditorialPolicyPage />} />
        <Route path="content-accuracy" element={<ContentAccuracyPage />} />
        <Route path="certificate-policy" element={<CertificatePolicyPage />} />
        <Route path="disclaimer" element={<DisclaimerPage />} />
        <Route path="copyright-policy" element={<CopyrightPolicyPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="holidays" element={<HolidaysPage />} />
        <Route path="accessibility" element={<AccessibilityPage />} />
        {/* Locale-prefixed exam/progress/routine/social (25 Nov 2026):
            these four pages were top-level routes only (/exam, /progress,
            /routine, /social), so /bn/exam etc. fell through to the
            :lang catch-all NotFound page. Same components, same
            login-gated behaviour — now reachable under both /{lang}/ and
            the legacy unprefixed paths. NOT prerendered, NOT in the
            sitemap (login-gated, robots-disallowed — unchanged). */}
        <Route path="exam" element={<ExamPage />} />
        {/* General Mock Exam hub + runner (7-day sprint, Day 5):
            same locale-prefixed duplicate-routes pattern as /exam
            — renders under /:lang/mock-exam AND bare /mock-exam
            (NOT a redirect). Login-gated, not prerendered, not in
            the sitemap. Runner bundle via ?bundle=<docId>&v=<n>. */}
        <Route path="mock-exam" element={<MockExamPage />} />
        {/* National Live Exam hub (7-day sprint, Day 5):
            same locale-prefixed duplicate-routes pattern as /exam
            and /mock-exam — renders under /:lang/live-exam AND
            bare /live-exam (NOT a redirect). Public to view
            (schedule + countdown); entry itself requires login
            (the page gates it). Not prerendered, not in the
            sitemap (schedule is dynamic). */}
        <Route path="live-exam" element={<LiveExamPage />} />
        {/* Free Quiz + certificate verification (owner order 28 Nov
            2026): public, no login, no Firestore — same
            locale-prefixed duplicate-routes pattern as /exam. The
            verify route always renders its page (valid payload or
            on-page "could not be verified"), never a 404. */}
        <Route path="free-quiz" element={<FreeQuizPage />} />
        <Route path="verify/:id" element={<VerifyCertificatePage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="routine" element={<RoutinePage />} />
        <Route path="social" element={<SocialPage />} />
        {/* D-05 (QA 27 Nov 2026): lang-prefixed auth/admission URLs
            redirect to the real top-level routes (see
            PrefixedAuthRedirect above) instead of hitting the
            catch-all 404. Query strings (?next=) are preserved. */}
        <Route path="login" element={<PrefixedAuthRedirect to="/login" />} />
        <Route path="register" element={<PrefixedAuthRedirect to="/register" />} />
        <Route path="register/role" element={<PrefixedAuthRedirect to="/register/role" />} />
        <Route path="teacher/register" element={<PrefixedAuthRedirect to="/teacher/register" />} />
        <Route path="admission" element={<PrefixedAdmissionRedirect />} />
        <Route path="*" element={<NotFoundPage />} />
        </Route>
        {/* Legacy public URLs (Phase 1): client-side equivalent of the
            firebase.json 301s — old links and bookmarks land on
            /bn/... . Direct loads get the real 301 from Hosting. */}
        <Route path="/bcs" element={<LegacyRedirect />} />
        <Route path="/bank" element={<LegacyRedirect />} />
        <Route path="/primary" element={<LegacyRedirect />} />
        <Route path="/ntrca" element={<LegacyRedirect />} />
        <Route path="/admission" element={<LegacyRedirect />} />
        <Route path="/guides" element={<LegacyRedirect />} />
        <Route path="/support" element={<LegacyRedirect />} />
        <Route path="/suggestions" element={<LegacyRedirect />} />
        <Route path="/class" element={<LegacyRedirect />} />
        <Route path="/class/*" element={<LegacyRedirect />} />
        <Route path="/skills" element={<LegacyRedirect />} />
        <Route path="/admissions" element={<LegacyRedirect />} />
        <Route path="/admissions/*" element={<LegacyRedirect />} />
        <Route path="/jobs" element={<LegacyRedirect />} />
        <Route path="/jobs/*" element={<LegacyRedirect />} />
        <Route path="/learn" element={<LegacyRedirect />} />
        <Route path="/study" element={<LegacyRedirect />} />
        <Route path="/learn/*" element={<LegacyRedirect />} />
        <Route path="/opportunities" element={<LegacyRedirect />} />
        <Route path="/opportunities/*" element={<LegacyRedirect />} />
        <Route path="/library" element={<LegacyRedirect />} />
        <Route path="/library/*" element={<LegacyRedirect />} />
        <Route path="/books" element={<LegacyRedirect />} />
        <Route path="/books/*" element={<LegacyRedirect />} />
        <Route path="/lessons/*" element={<LegacyRedirect />} />
        <Route path="/health" element={<LegacyRedirect />} />
        <Route path="/health/*" element={<LegacyRedirect />} />
        <Route path="/life" element={<LegacyRedirect />} />
        <Route path="/life/*" element={<LegacyRedirect />} />
        <Route path="/tools" element={<LegacyRedirect />} />
        <Route path="/tools/*" element={<LegacyRedirect />} />
        <Route path="/search" element={<LegacyRedirect />} />
        <Route path="/about" element={<LegacyRedirect />} />
        <Route path="/why-eduvelto" element={<LegacyRedirect />} />
        <Route path="/founder" element={<LegacyRedirect />} />
        <Route path="/contact" element={<LegacyRedirect />} />
        <Route path="/privacy" element={<LegacyRedirect />} />
        <Route path="/privacy-policy" element={<LegacyRedirect />} />
        <Route path="/terms" element={<LegacyRedirect />} />
        <Route path="/editorial-policy" element={<LegacyRedirect />} />
        <Route path="/content-accuracy" element={<LegacyRedirect />} />
        <Route path="/certificate-policy" element={<LegacyRedirect />} />
        <Route path="/disclaimer" element={<LegacyRedirect />} />
        <Route path="/install" element={<LegacyRedirect />} />
        <Route path="/ai-teacher" element={<LegacyRedirect />} />
        <Route path="/ai-assistant" element={<LegacyRedirect />} />
        <Route path="/dictionary" element={<LegacyRedirect />} />
        <Route path="/dictionary/*" element={<LegacyRedirect />} />
        <Route path="/english-course" element={<LegacyRedirect />} />
        <Route path="/english-course/*" element={<LegacyRedirect />} />
        <Route path="/answers" element={<LegacyRedirect />} />
        <Route path="/answers/*" element={<LegacyRedirect />} />
        <Route path="/store" element={<LegacyRedirect />} />
        <Route path="/store/*" element={<LegacyRedirect />} />
        <Route path="/news" element={<LegacyRedirect />} />
        <Route path="/news/*" element={<LegacyRedirect />} />
        <Route path="/games" element={<LegacyRedirect />} />
        <Route path="/games/*" element={<LegacyRedirect />} />
        <Route path="/convert" element={<LegacyRedirect />} />
        <Route path="/convert/*" element={<LegacyRedirect />} />
        <Route path="/services" element={<LegacyRedirect />} />
        <Route path="/services/*" element={<LegacyRedirect />} />
        <Route path="/sports" element={<LegacyRedirect />} />
        <Route path="/sports/*" element={<LegacyRedirect />} />
        <Route path="/smartboard" element={<LegacyRedirect />} />
        <Route path="/smartboard/*" element={<LegacyRedirect />} />
        <Route path="/faq" element={<LegacyRedirect />} />
        <Route path="/holidays" element={<LegacyRedirect />} />
        <Route path="/creator" element={<LegacyRedirect />} />
        <Route path="/accessibility" element={<LegacyRedirect />} />
        <Route path="/copyright-policy" element={<LegacyRedirect />} />
        <Route path="/sheet-builder" element={<LegacyRedirect />} />
        <Route path="/contribute" element={<LegacyRedirect />} />
        <Route path="/my-orders" element={<LegacyRedirect />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register/role" element={<RoleSetupPage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* D-04 (QA 27 Nov 2026): cleanUrls 308s /offline.html to
            /offline — this route is the target, rendering the same
            branded offline content the worker serves from precache. */}
        <Route path="/offline" element={<OfflinePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/guardian-links" element={<GuardianLinksPage />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/student" element={<StudentDashboardPage />} />
        <Route path="/teacher" element={<TeacherDashboardPage />} />
        <Route path="/guardian" element={<GuardianDashboardPage />} />
        <Route path="/teacher/register" element={<TeacherRegisterPage />} />
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/subjects/:subjectId" element={<SubjectPage />} />
        <Route path="/quiz/:quizId" element={<QuizPage />} />
        <Route path="/quiz/:quizId/result/:attemptId" element={<QuizResultPage />} />
        <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
          <Route index element={<AdminPage />} />
          <Route path="ads" element={<AdminAds />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users/:uid" element={<AdminUserDetailPage />} />
          <Route path="teachers" element={<AdminTeachersPage />} />
          <Route path="guardians" element={<AdminGuardiansPage />} />
          <Route path="features" element={<AdminFeaturesPage />} />
          <Route path="backup" element={<AdminBackupPage />} />
          <Route path="audit" element={<OwnerOnlyGuard><AdminAuditPage /></OwnerOnlyGuard>} />
          <Route path="app-version" element={<AdminAppVersionPage />} />
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="jobs/circulars" element={<AdminJobCircularsPage />} />
          <Route path="jobs/circulars/new" element={<AdminJobCircularEditPage />} />
          <Route path="jobs/circulars/:circularId" element={<AdminJobCircularEditPage />} />
          <Route path="jobs/reports" element={<AdminJobReportsPage />} />
          <Route path="question-reports" element={<AdminQuestionReportsPage />} />
          <Route path="jobs/corrections" element={<AdminJobCorrectionsPage />} />
          <Route path="jobs/domains" element={<AdminJobDomainsPage />} />
          {/* Job Preparation System (24 Nov 2026): MCQ + written +
              previous-question + approval + schedule + results +
              subjects + exams admin (§5). */}
          <Route path="jobs/questions" element={<AdminJobQuestionsPage />} />
          <Route path="library/review" element={<AdminLibraryReviewPage />} />
          <Route path="jobs/written" element={<AdminJobWrittenPage />} />
          <Route path="jobs/previous" element={<AdminJobPreviousPage />} />
          <Route path="jobs/approvals" element={<AdminJobApprovalsPage />} />
          <Route path="jobs/schedule" element={<AdminJobSchedulePage />} />
          <Route path="jobs/results" element={<AdminJobResultsPage />} />
          <Route path="jobs/subjects" element={<AdminJobSubjectsPage />} />
          <Route path="jobs/exams" element={<AdminJobExamsPage />} />
          {/* Question Paper Generator Phase 2 (25 Nov 2026): TrxID /
              custom-order review + contribution review queues. */}
          <Route path="qpg-orders" element={<AdminQpgOrdersPage />} />
          <Route path="qpg-contributions" element={<AdminQpgContributionsPage />} />
          <Route path="admissions" element={<AdminAdmissionsPage />} />
          <Route path="admissions/structure" element={<AdminNuStructurePage />} />
          <Route path="admissions/syllabus" element={<AdminNuSyllabusPage />} />
          <Route path="admissions/questions" element={<NuQuestionWorkbenchGuard><AdminNuQuestionsPage /></NuQuestionWorkbenchGuard>} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          {/* World Dictionary admin (30 Nov 2026): missing-word review,
              custom entries, verification tracking. Owner + admin via the
              same AdminGuard as /admin. */}
          <Route path="dictionary" element={<AdminDictionaryPage />} />
          <Route path="referrals" element={<AdminReferralsPage />} />
          {/* Digital Store admin (29 Nov 2026): order log + CSV,
              complaint list with picture preview. */}
          <Route path="store" element={<AdminStorePage />} />
          {/* WhatsApp admin (29 Nov 2026): business-number inbox +
              broadcast (template-only outside the 24h window). */}
          <Route path="whatsapp" element={<AdminWhatsappPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="security" element={<OwnerOnlyGuard><OwnerSecurityPage /></OwnerOnlyGuard>} />
          <Route path="content" element={<AdminContentPage />} />
          <Route path="exams" element={<AdminExamsPage />} />
        </Route>
        {/* CEO Panel (owner + admin, 21 Nov 2026; admin admitted 4 Dec
            2026): the 8-screen mobile design from the owner's mockup.
            Same AdminGuard as /admin — owner and admin roles; the layout
            renders the CEO bottom nav. */}
        <Route path="/ceo" element={<AdminGuard><CeoLayout titleBn="সিইও প্যানেল" titleEn="CEO Panel" /></AdminGuard>}>
          <Route index element={<CeoHomePage />} />
          <Route path="dashboard" element={<CeoDashboardPage />} />
          <Route path="strategy" element={<CeoStrategyPage />} />
          <Route path="revenue" element={<CeoRevenuePage />} />
          <Route path="team" element={<CeoTeamPage />} />
          <Route path="content" element={<CeoContentPage />} />
          <Route path="growth" element={<CeoGrowthPage />} />
          <Route path="settings" element={<CeoSettingsPage />} />
          <Route path="approvals" element={<OwnerOnlyGuard><CeoApprovalsPage /></OwnerOnlyGuard>} />
          <Route path="guide-review" element={<OwnerOnlyGuard><CeoGuideReviewPage /></OwnerOnlyGuard>} />
          {/* Users & Roles (1 Dec 2026, owner order): the existing
              admin users pages, mounted inside the CEO panel too —
              same role grant/revoke + audit, owner + admin via
              AdminGuard (the owner document itself stays owner-only
              in the rules and in setUserRole). */}
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users/:uid" element={<AdminUserDetailPage />} />
        </Route>
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/free-quiz" element={<FreeQuizPage />} />
        <Route path="/verify/:id" element={<VerifyCertificatePage />} />
        <Route path="/mock-exam" element={<MockExamPage />} />
        <Route path="/live-exam" element={<LiveExamPage />} />
        <Route path="/routine" element={<RoutinePage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/social" element={<SocialPage />} />
        {/* Growth batch, item 4 (28 Nov 2026): chrome-free embed pages
            — /embed/:slug renders only the tool + a "Powered by
            Eduvelto.com" link, for iframing on other sites. Bare
            top-level route (no :lang prefix): a static `embed` segment
            outranks the dynamic :lang route, and LangLayout's ?lang=
            stripping never applies here, so ?lang=en survives. */}
        <Route path="/embed/:slug" element={<EmbedToolPage />} />
        {/* Eduvelto app (10 Dec 2026, owner-sent mockups): the Android
            app's own screens — Home / Edu Scanner / Dictionary / Tools /
            Edu Studio / My Files / AI Art. No website chrome (see
            isAppShell above); no Job/Admission/News here. */}
        <Route path="/app" element={<AppShell />}>
          <Route index element={<AppHomePage />} />
          <Route path="scanner" element={<AppScannerPage />} />
          {/* v0.2.6 (owner 10 Dec 16:58): the camera opens on its own
              page, like the native camera — never embedded in the
              scanner page. */}
          <Route path="scan/camera" element={<AppScanCameraPage />} />
          <Route path="dictionary" element={<AppDictionaryPage />} />
          <Route path="tools" element={<AppToolsPage />} />
          <Route path="tools/:slug" element={<AppToolPage />} />
          <Route path="files" element={<AppFilesPage />} />
          <Route path="studio" element={<AppStudioPage />} />
          <Route path="study" element={<AppStudyPage />} />
          <Route path="ai-art" element={<AppAiArtPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
        {isAdminShell ? null : <Footer />}
        {/* Mobile bottom navigation (homepage redesign, 21 Nov 2026):
            হোম / আমার কোর্স / প্রগ্রেস / বেশি কিছু / মেনু, ≤768px. Sits
            above the bottom ad banner when one is live. Hidden on /admin* and /ceo* routes — the Admin Panel and CEO Panel render their own bottom nav. */}
        {isAdminShell ? null : (
          <BottomNav bottomOffsetPx={effectiveBannerReservePx} />
        )}
        {bannerPlacement && !isAdminShell ? (
          <Suspense fallback={null}>
            <AdSlot placement={bannerPlacement} onUnfilled={handleBottomBannerUnfilled} onFilled={handleBottomBannerFilled} />
          </Suspense>
        ) : null}
        {/* Cookie consent banner (owner order 28 Nov 2026): first
            visit only, LocalStorage-gated inside the component.
            Hidden on /admin* and /ceo* like the Footer/BottomNav. */}
        {isAdminShell ? null : (
          <CookieConsentBanner onHeightChange={setCookieBannerHeightPx} />
        )}
        </>
      )}
    </div>
  );
}
