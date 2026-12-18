// Phase2 pending-137 slice C (18 Dec 2026): SSR render evidence for every
// pending handwritten tool component (default state, bn + en). renderToString
// in plain node proves the component mounts/renders its form without crashing
// and shows no NaN/Infinity/undefined in the default UI. Engine math is
// covered by phase2PendingEngines*.test.ts; real-browser canvas/audio/upload
// remains worker B's slice and is NOT claimed here.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));
vi.mock('../../../lib/rewardedAd', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/rewardedAd')>();
  return { ...actual, useRewardedAd: () => ({ available: false, show: vi.fn(() => Promise.resolve(false)) }) };
});

const TOOLS: Array<[string, () => Promise<Record<string, unknown>>, string]> = [
  ['academic-calendar-maker', () => import('../AcademicCalendarTool') as Promise<Record<string, unknown>>, 'AcademicCalendarTool'],
  ['ai-pdf-summarizer', () => import('../AiPdfSummarizerTool') as Promise<Record<string, unknown>>, 'AiPdfSummarizerTool'],
  ['ai-prompt-builder', () => import('../AiPromptBuilderTool') as Promise<Record<string, unknown>>, 'AiPromptBuilderTool'],
  ['ai-text-humanizer', () => import('../AiTextHumanizerTool') as Promise<Record<string, unknown>>, 'AiTextHumanizerTool'],
  ['angle-converter', () => import('../AngleConverterTool') as Promise<Record<string, unknown>>, 'AngleConverterTool'],
  ['application-deadline-tracker', () => import('../DeadlineTrackerTool') as Promise<Record<string, unknown>>, 'DeadlineTrackerTool'],
  ['area-unit-converter', () => import('../AreaUnitConverterTool') as Promise<Record<string, unknown>>, 'AreaUnitConverterTool'],
  ['aspect-ratio-calculator', () => import('../AspectRatioCalculatorTool') as Promise<Record<string, unknown>>, 'AspectRatioCalculatorTool'],
  ['assignment-cover-generator', () => import('../AssignmentCoverTool') as Promise<Record<string, unknown>>, 'AssignmentCoverTool'],
  ['barcode-generator', () => import('../BarcodeGeneratorTool') as Promise<Record<string, unknown>>, 'BarcodeGeneratorTool'],
  ['bcs-marks-calculator', () => import('../BcsMarksTool') as Promise<Record<string, unknown>>, 'BcsMarksTool'],
  ['binary-hex-octal-calculator', () => import('../BinaryHexOctalCalculatorTool') as Promise<Record<string, unknown>>, 'BinaryHexOctalCalculatorTool'],
  ['bio-username-generator', () => import('../BioUsernameGeneratorTool') as Promise<Record<string, unknown>>, 'BioUsernameGeneratorTool'],
  ['border-radius-generator', () => import('../BorderRadiusTool') as Promise<Record<string, unknown>>, 'BorderRadiusTool'],
  ['box-shadow-generator', () => import('../BoxShadowTool') as Promise<Record<string, unknown>>, 'BoxShadowTool'],
  ['calendar-3-in-1', () => import('../Calendar3In1Tool') as Promise<Record<string, unknown>>, 'Calendar3In1Tool'],
  ['cat-age-calculator', () => import('../CatAgeCalculatorTool') as Promise<Record<string, unknown>>, 'CatAgeCalculatorTool'],
  ['cgpa-to-percentage-converter', () => import('../CgpaToPercentageTool') as Promise<Record<string, unknown>>, 'CgpaToPercentageTool'],
  ['citation-generator', () => import('../CitationGeneratorTool') as Promise<Record<string, unknown>>, 'CitationGeneratorTool'],
  ['clothing-size-converter', () => import('../ClothingSizeConverterTool') as Promise<Record<string, unknown>>, 'ClothingSizeConverterTool'],
  ['coin-flip-dice-roller', () => import('../CoinFlipDiceRollerTool') as Promise<Record<string, unknown>>, 'CoinFlipDiceRollerTool'],
  ['color-blindness-simulator', () => import('../ColorBlindnessTool') as Promise<Record<string, unknown>>, 'ColorBlindnessTool'],
  ['color-shades-generator', () => import('../ColorShadesTool') as Promise<Record<string, unknown>>, 'ColorShadesTool'],
  ['cooking-measurement-converter', () => import('../CookingMeasurementConverterTool') as Promise<Record<string, unknown>>, 'CookingMeasurementConverterTool'],
  ['country-calling-codes', () => import('../CountryCallingCodesTool') as Promise<Record<string, unknown>>, 'CountryCallingCodesTool'],
  ['csv-to-excel', () => import('../CsvToExcelTool') as Promise<Record<string, unknown>>, 'CsvToExcelTool'],
  ['daily-quotes-wishes', () => import('../DailyQuotesTool') as Promise<Record<string, unknown>>, 'DailyQuotesTool'],
  ['daily-quran-verse', () => import('../DailyQuranVerseTool') as Promise<Record<string, unknown>>, 'DailyQuranVerseTool'],
  ['data-storage-converter', () => import('../DataStorageConverterTool') as Promise<Record<string, unknown>>, 'DataStorageConverterTool'],
  ['data-transfer-speed-converter', () => import('../DataTransferSpeedConverterTool') as Promise<Record<string, unknown>>, 'DataTransferSpeedConverterTool'],
  ['decrypt-text', () => import('../DecryptTextTool') as Promise<Record<string, unknown>>, 'DecryptTextTool'],
  ['discount-vat-profit-calculator', () => import('../DiscountVatProfitTool') as Promise<Record<string, unknown>>, 'DiscountVatProfitTool'],
  ['dog-age-calculator', () => import('../DogAgeCalculatorTool') as Promise<Record<string, unknown>>, 'DogAgeCalculatorTool'],
  ['down-payment-calculator', () => import('../DownPaymentCalculatorTool') as Promise<Record<string, unknown>>, 'DownPaymentCalculatorTool'],
  ['dpi-ppi-calculator', () => import('../DpiPpiCalculatorTool') as Promise<Record<string, unknown>>, 'DpiPpiCalculatorTool'],
  ['e-passport-fee-calculator', () => import('../EPassportFeeCalculatorTool') as Promise<Record<string, unknown>>, 'EPassportFeeCalculatorTool'],
  ['electricity-bill-calculator', () => import('../ElectricityBillCalculatorTool') as Promise<Record<string, unknown>>, 'ElectricityBillCalculatorTool'],
  ['encrypt-text', () => import('../EncryptTextTool') as Promise<Record<string, unknown>>, 'EncryptTextTool'],
  ['energy-converter', () => import('../EnergyConverterTool') as Promise<Record<string, unknown>>, 'EnergyConverterTool'],
  ['essay-thesis-generator', () => import('../EssayThesisGeneratorTool') as Promise<Record<string, unknown>>, 'EssayThesisGeneratorTool'],
  ['exam-countdown-timer', () => import('../ExamCountdownTool') as Promise<Record<string, unknown>>, 'ExamCountdownTool'],
  ['exam-seat-plan-generator', () => import('../ExamSeatPlanTool') as Promise<Record<string, unknown>>, 'ExamSeatPlanTool'],
  ['excel-to-csv', () => import('../ExcelToCsvTool') as Promise<Record<string, unknown>>, 'ExcelToCsvTool'],
  ['exponent-power-calculator', () => import('../ExponentPowerCalculatorTool') as Promise<Record<string, unknown>>, 'ExponentPowerCalculatorTool'],
  ['extract-zip', () => import('../ExtractZipTool') as Promise<Record<string, unknown>>, 'ExtractZipTool'],
  ['factor-calculator', () => import('../FactorCalculatorTool') as Promise<Record<string, unknown>>, 'FactorCalculatorTool'],
  ['favicon-generator', () => import('../FaviconGeneratorTool') as Promise<Record<string, unknown>>, 'FaviconGeneratorTool'],
  ['freelancer-hourly-rate-calculator', () => import('../FreelancerHourlyRateTool') as Promise<Record<string, unknown>>, 'FreelancerHourlyRateTool'],
  ['frequency-converter', () => import('../FrequencyConverterTool') as Promise<Record<string, unknown>>, 'FrequencyConverterTool'],
  ['fuel-economy-converter', () => import('../FuelEconomyConverterTool') as Promise<Record<string, unknown>>, 'FuelEconomyConverterTool'],
  ['full-forms-abbreviations', () => import('../FullFormsTool') as Promise<Record<string, unknown>>, 'FullFormsTool'],
  ['glassmorphism-generator', () => import('../GlassmorphismTool') as Promise<Record<string, unknown>>, 'GlassmorphismTool'],
  ['govt-job-age-calculator', () => import('../GovtJobAgeTool') as Promise<Record<string, unknown>>, 'GovtJobAgeTool'],
  ['graphing-calculator', () => import('../GraphingCalculatorTool') as Promise<Record<string, unknown>>, 'GraphingCalculatorTool'],
  ['gst-calculator', () => import('../GstCalculatorTool') as Promise<Record<string, unknown>>, 'GstCalculatorTool'],
  ['heic-to-webp', () => import('../HeicToWebpTool') as Promise<Record<string, unknown>>, 'HeicToWebpTool'],
  ['hook-title-generator', () => import('../HookTitleGeneratorTool') as Promise<Record<string, unknown>>, 'HookTitleGeneratorTool'],
  ['ideal-weight-calculator', () => import('../IdealWeightTool') as Promise<Record<string, unknown>>, 'IdealWeightTool'],
  ['ielts-pte-toefl-score-converter', () => import('../EnglishTestScoreTool') as Promise<Record<string, unknown>>, 'EnglishTestScoreTool'],
  ['image-to-text-ocr', () => import('../ImageToTextOcrTool') as Promise<Record<string, unknown>>, 'ImageToTextOcrTool'],
  ['image-watermark-maker', () => import('../ImageWatermarkMakerTool') as Promise<Record<string, unknown>>, 'ImageWatermarkMakerTool'],
  ['income-tax-calculator', () => import('../IncomeTaxTool') as Promise<Record<string, unknown>>, 'IncomeTaxTool'],
  ['increase-image-size-kb', () => import('../IncreaseImageSizeTool') as Promise<Record<string, unknown>>, 'IncreaseImageSizeTool'],
  ['internet-speed-test', () => import('../InternetSpeedTestTool') as Promise<Record<string, unknown>>, 'InternetSpeedTestTool'],
  ['invisible-character-generator', () => import('../InvisibleCharacterGeneratorTool') as Promise<Record<string, unknown>>, 'InvisibleCharacterGeneratorTool'],
  ['join-files', () => import('../JoinFilesTool') as Promise<Record<string, unknown>>, 'JoinFilesTool'],
  ['join-multiple-images', () => import('../JoinImagesTool') as Promise<Record<string, unknown>>, 'JoinImagesTool'],
  ['julian-date-converter', () => import('../JulianDateConverterTool') as Promise<Record<string, unknown>>, 'JulianDateConverterTool'],
  ['lab-test-result-checker', () => import('../LabTestResultCheckerTool') as Promise<Record<string, unknown>>, 'LabTestResultCheckerTool'],
  ['length-converter', () => import('../LengthConverterTool') as Promise<Record<string, unknown>>, 'LengthConverterTool'],
  ['lesson-plan-maker', () => import('../LessonPlanMakerTool') as Promise<Record<string, unknown>>, 'LessonPlanMakerTool'],
  ['line-number-adder', () => import('../LineNumberAdderTool') as Promise<Record<string, unknown>>, 'LineNumberAdderTool'],
  ['linear-equation-solver', () => import('../LinearEquationSolverTool') as Promise<Record<string, unknown>>, 'LinearEquationSolverTool'],
  ['list-to-csv-converter', () => import('../ListToCsvConverterTool') as Promise<Record<string, unknown>>, 'ListToCsvConverterTool'],
  ['loan-emi-comparison-calculator', () => import('../LoanEmiComparisonTool') as Promise<Record<string, unknown>>, 'LoanEmiComparisonTool'],
  ['logarithm-calculator', () => import('../LogarithmCalculatorTool') as Promise<Record<string, unknown>>, 'LogarithmCalculatorTool'],
  ['love-compatibility-calculator', () => import('../LoveCompatibilityCalculatorTool') as Promise<Record<string, unknown>>, 'LoveCompatibilityCalculatorTool'],
  ['macro-nutrient-calculator', () => import('../MacroNutrientTool') as Promise<Record<string, unknown>>, 'MacroNutrientTool'],
  ['math-physics-formulas', () => import('../MathPhysicsFormulasTool') as Promise<Record<string, unknown>>, 'MathPhysicsFormulasTool'],
  ['matrix-calculator', () => import('../MatrixCalculatorTool') as Promise<Record<string, unknown>>, 'MatrixCalculatorTool'],
  ['name-dob-on-photo', () => import('../NameDobPhotoTool') as Promise<Record<string, unknown>>, 'NameDobPhotoTool'],
  ['number-to-words-converter', () => import('../NumberToWordsConverterTool') as Promise<Record<string, unknown>>, 'NumberToWordsConverterTool'],
  ['ocr-pdf', () => import('../PdfOcrTool') as Promise<Record<string, unknown>>, 'PdfOcrTool'],
  ['online-alarm-clock', () => import('../OnlineAlarmClockTool') as Promise<Record<string, unknown>>, 'OnlineAlarmClockTool'],
  ['password-strength-checker', () => import('../PasswordStrengthTool') as Promise<Record<string, unknown>>, 'PasswordStrengthTool'],
  ['pdf-grayscale-converter', () => import('../PdfGrayscaleConverterTool') as Promise<Record<string, unknown>>, 'PdfGrayscaleConverterTool'],
  ['pdf-header-footer', () => import('../PdfHeaderFooterTool') as Promise<Record<string, unknown>>, 'PdfHeaderFooterTool'],
  ['pdf-reader', () => import('../PdfReaderTool') as Promise<Record<string, unknown>>, 'PdfReaderTool'],
  ['pdf-to-ppt', () => import('../PdfToPptTool') as Promise<Record<string, unknown>>, 'PdfToPptTool'],
  ['percentage-change-calculator', () => import('../PercentageChangeCalculatorTool') as Promise<Record<string, unknown>>, 'PercentageChangeCalculatorTool'],
  ['periodic-table', () => import('../PeriodicTableTool') as Promise<Record<string, unknown>>, 'PeriodicTableTool'],
  ['photo-collage-maker', () => import('../PhotoCollageTool') as Promise<Record<string, unknown>>, 'PhotoCollageTool'],
  ['power-converter', () => import('../PowerConverterTool') as Promise<Record<string, unknown>>, 'PowerConverterTool'],
  ['pregnancy-due-date-calculator', () => import('../PregnancyDueDateTool') as Promise<Record<string, unknown>>, 'PregnancyDueDateTool'],
  ['pressure-converter', () => import('../PressureConverterTool') as Promise<Record<string, unknown>>, 'PressureConverterTool'],
  ['printable-paper-generator', () => import('../PrintablePaperTool') as Promise<Record<string, unknown>>, 'PrintablePaperTool'],
  ['profit-margin-calculator', () => import('../ProfitMarginTool') as Promise<Record<string, unknown>>, 'ProfitMarginTool'],
  ['qibla-direction', () => import('../QiblaDirectionTool') as Promise<Record<string, unknown>>, 'QiblaDirectionTool'],
  ['quiz-stopwatch-timer', () => import('../QuizStopwatchTool') as Promise<Record<string, unknown>>, 'QuizStopwatchTool'],
  ['random-name-picker', () => import('../RandomNamePickerTool') as Promise<Record<string, unknown>>, 'RandomNamePickerTool'],
  ['random-number-generator', () => import('../RandomNumberTool') as Promise<Record<string, unknown>>, 'RandomNumberTool'],
  ['random-student-group-maker', () => import('../RandomStudentGroupTool') as Promise<Record<string, unknown>>, 'RandomStudentGroupTool'],
  ['random-word-generator', () => import('../RandomWordGeneratorTool') as Promise<Record<string, unknown>>, 'RandomWordGeneratorTool'],
  ['remove-ai-metadata', () => import('../RemoveAiMetadataTool') as Promise<Record<string, unknown>>, 'RemoveAiMetadataTool'],
  ['robots-sitemap-generator', () => import('../RobotsSitemapGeneratorTool') as Promise<Record<string, unknown>>, 'RobotsSitemapGeneratorTool'],
  ['round-corners', () => import('../RoundCornersTool') as Promise<Record<string, unknown>>, 'RoundCornersTool'],
  ['scan-to-pdf', () => import('../ScanToPdfTool') as Promise<Record<string, unknown>>, 'ScanToPdfTool'],
  ['screen-recorder', () => import('../ScreenRecorderTool') as Promise<Record<string, unknown>>, 'ScreenRecorderTool'],
  ['sehri-iftar-time', () => import('../SehriIftarTool') as Promise<Record<string, unknown>>, 'SehriIftarTool'],
  ['shoe-size-converter', () => import('../ShoeSizeConverterTool') as Promise<Record<string, unknown>>, 'ShoeSizeConverterTool'],
  ['signature-maker', () => import('../SignatureMakerTool') as Promise<Record<string, unknown>>, 'SignatureMakerTool'],
  ['simple-interest-calculator', () => import('../SimpleInterestTool') as Promise<Record<string, unknown>>, 'SimpleInterestTool'],
  ['sleep-cycle-calculator', () => import('../SleepCycleTool') as Promise<Record<string, unknown>>, 'SleepCycleTool'],
  ['speed-converter', () => import('../SpeedConverterTool') as Promise<Record<string, unknown>>, 'SpeedConverterTool'],
  ['spell-checker', () => import('../SpellCheckerTool') as Promise<Record<string, unknown>>, 'SpellCheckerTool'],
  ['split-file', () => import('../SplitFileTool') as Promise<Record<string, unknown>>, 'SplitFileTool'],
  ['square-root-cube-root-calculator', () => import('../SquareRootCubeRootCalculatorTool') as Promise<Record<string, unknown>>, 'SquareRootCubeRootCalculatorTool'],
  ['ssc-hsc-gpa-calculator', () => import('../SscHscGpaTool') as Promise<Record<string, unknown>>, 'SscHscGpaTool'],
  ['temperature-converter', () => import('../TemperatureConverterTool') as Promise<Record<string, unknown>>, 'TemperatureConverterTool'],
  ['testimonial-certificate-maker', () => import('../TestimonialCertificateTool') as Promise<Record<string, unknown>>, 'TestimonialCertificateTool'],
  ['text-shadow-generator', () => import('../TextShadowTool') as Promise<Record<string, unknown>>, 'TextShadowTool'],
  ['text-to-binary-converter', () => import('../TextToBinaryConverterTool') as Promise<Record<string, unknown>>, 'TextToBinaryConverterTool'],
  ['time-converter', () => import('../TimeConverterTool') as Promise<Record<string, unknown>>, 'TimeConverterTool'],
  ['time-use-calculator', () => import('../TimeUseCalculatorTool') as Promise<Record<string, unknown>>, 'TimeUseCalculatorTool'],
  ['time-zone-converter', () => import('../WorldDateConverterTool') as Promise<Record<string, unknown>>, 'WorldDateConverterTool'],
  ['volume-converter', () => import('../VolumeConverterTool') as Promise<Record<string, unknown>>, 'VolumeConverterTool'],
  ['weather', () => import('../WeatherTool') as Promise<Record<string, unknown>>, 'WeatherTool'],
  ['wedding-budget-planner', () => import('../WeddingBudgetPlannerTool') as Promise<Record<string, unknown>>, 'WeddingBudgetPlannerTool'],
  ['week-number-calculator', () => import('../WeekNumberCalculatorTool') as Promise<Record<string, unknown>>, 'WeekNumberCalculatorTool'],
  ['weight-converter', () => import('../WeightConverterTool') as Promise<Record<string, unknown>>, 'WeightConverterTool'],
  ['wheel-spinner', () => import('../WheelSpinnerTool') as Promise<Record<string, unknown>>, 'WheelSpinnerTool'],
  ['working-days-calculator', () => import('../WorkingDaysCalculatorTool') as Promise<Record<string, unknown>>, 'WorkingDaysCalculatorTool'],
  ['world-clock', () => import('../WorldClockTool') as Promise<Record<string, unknown>>, 'WorldClockTool'],
  ['youtube-money-calculator', () => import('../YoutubeMoneyCalculatorTool') as Promise<Record<string, unknown>>, 'YoutubeMoneyCalculatorTool'],
  ['youtube-title-description-checker', () => import('../YoutubeTitleDescriptionCheckerTool') as Promise<Record<string, unknown>>, 'YoutubeTitleDescriptionCheckerTool'],
  ['zakat-calculator', () => import('../ZakatTool') as Promise<Record<string, unknown>>, 'ZakatTool'],
];

async function renderTool(load: () => Promise<Record<string, unknown>>, exportName: string, lang: string): Promise<string> {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.com', search: '', href: 'https://eduvelto.com/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
    },
    history: { replaceState: () => {} },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    addEventListener: () => {}, removeEventListener: () => {},
    innerWidth: 390, innerHeight: 844,
    navigator: { userAgent: 'node', language: 'en', onLine: true },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '', style: {}, classList: { add: () => {}, remove: () => {} } },
    body: { style: {} },
    createElement: () => ({ style: {}, getContext: () => null }),
    querySelector: () => null, querySelectorAll: () => [],
    addEventListener: () => {}, removeEventListener: () => {},
  };
  (globalThis as unknown as { localStorage: unknown }).localStorage = (globalThis as unknown as { window: { localStorage: unknown } }).window.localStorage;
  try {
    const [mod, ctx] = await Promise.all([load(), import('../../../i18n/LanguageContext')]);
    const Comp = mod[exportName] as React.ComponentType;
    expect(typeof Comp, exportName).toBe('function');
    return renderToString(React.createElement(ctx.LanguageProvider, null, React.createElement(Comp)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
    delete (globalThis as unknown as { localStorage?: unknown }).localStorage;
  }
}

describe('phase2 pending tools SSR render (default state)', () => {
  for (const [slug, load, exportName] of TOOLS) {
    it(`${slug} renders bn+en without NaN/Infinity/undefined`, async () => {
      for (const lang of ['bn', 'en']) {
        const html = await renderTool(load, exportName, lang);
        expect(html.length, `${slug} ${lang} empty`).toBeGreaterThan(200);
        expect(html, `${slug} ${lang}`).not.toMatch(/>\s*(NaN|Infinity|-Infinity|undefined)\s*</);
        expect(html, `${slug} ${lang}`).not.toContain('[object Object]');
      }
    });
  }
});
