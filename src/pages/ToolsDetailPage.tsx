// Eduvelto — Tools detail page (26 Nov 2026, 100-Tools Project, Phase 1).
//
// /:lang/tools/:slug — ONE slug-driven component for all 105 tools
// (NOT 100 page files). The slug is looked up in the single source
// of truth (toolBySlug in src/lib/toolsMeta.ts):
//
// - Unknown slug: soft 404 — PageShell + EmptyState + a link back
//   to /tools (HTTP 200 + noindex from the SEO fallback, same as
//   PublicGuidePage's not-found branch).
// - Aliased slug (meta.aliasPage is set): the existing page is
//   returned DIRECTLY with no wrapping PageShell — it has its own
//   shell, title and breadcrumb (no nested h1/breadcrumb).
// - Any other slug: description + an honest coming-soon box for the
//   interactive tool + (Finance/Health only) the 300-400 word guide
//   + Related Tools. The guide bodies live in toolsGuides.ts and
//   are imported ONLY here — this page is lazy, so the prose
//   downloads only when a tool page is visited, never on first
//   paint (same split as publicGuideMeta / publicGuideBodies).
//
// Phase-2 plug-in point: when a tool's interactive UI is built,
// register it in TOOL_COMPONENTS below (slug -> component) and the
// detail page renders it in place of the coming-soon box. Do NOT
// build Phase-2 tool UIs here; they come in a later step.

import { Link, Navigate, useParams } from 'react-router-dom';
import type { ComponentType, CSSProperties } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, LinkButton } from '../components/ui';
import { resolveToolSlug, toolBySlug } from '../lib/toolsMeta';
import { toolMetaForLang } from '../lib/toolsMetaI18n';
import { toolGuideBySlug, toolGuideSectionsBySlug } from '../lib/toolsGuides';
import { faqPageJsonLd, relatedToolsFor } from '../lib/toolSeo';
import { langUrl, SITE_URL } from '../lib/langRouting';
import { ToolIcon } from '../components/ToolIcon';
import EditorialBadge from '../components/EditorialBadge';
import AdSlot from '../components/AdSlot';
import ShareButton from '../components/ShareButton';
import { EmbedWidget, isEmbeddableTool } from '../components/EmbedWidget';
import LifePdfToolsPage from './LifePdfToolsPage';
import LifeCalculatorsPage from './LifeCalculatorsPage';
import LifeConvertersPage from './LifeConvertersPage';
import JobTypingPage from './JobTypingPage';
import OpportunityCvBuilderPage from './OpportunityCvBuilderPage';
// Phase-2 tool UIs (Wave 3, 26 Nov 2026): one component per tool, all
// zero-prop, rendered inside this page's PageShell. The logic lives in
// src/lib/tools/; these files are only the interactive UI.
import { SscHscGpaTool } from './tools/SscHscGpaTool';
import { NuCgpaTool } from './tools/NuCgpaTool';
import { BijoyToUnicodeTool, UnicodeToBijoyTool } from './tools/BijoyTool';
import { ZakatTool } from './tools/ZakatTool';
import { LandMeasurementTool } from './tools/LandMeasurementTool';
import { PrayerTimesTool } from './tools/PrayerTimesTool';
import { PdfSplitterTool } from './tools/PdfSplitterTool';
import { PdfCompressorTool } from './tools/PdfCompressorTool';
import { ImageCompressorTool } from './tools/ImageCompressorTool';
import { ImageResizerTool } from './tools/ImageResizerTool';
// Phase-2 batch 2 (27 Nov 2026): Worker B (calculators + text),
// Worker C (directories + certificate + background remover),
// Worker D (video + music). Registry wiring by the coordinator.
import { BkashNagadTool } from './tools/BkashNagadTool';
import { TipCalculatorTool } from './tools/TipCalculatorTool';
import { DictionaryTool } from './tools/DictionaryTool';
import { TextToSpeechTool } from './tools/TextToSpeechTool';
import { InvoiceGeneratorTool } from './tools/InvoiceGeneratorTool';
import { BudgetPlannerTool } from './tools/BudgetPlannerTool';
import { EmergencyNumbersTool } from './tools/EmergencyNumbersTool';
import { CertificateMakerTool } from './tools/CertificateMakerTool';
import { BackgroundRemoverTool } from './tools/BackgroundRemoverTool';
import { VideoCompressorTool } from './tools/VideoCompressorTool';
import { VideoTrimmerTool } from './tools/VideoTrimmerTool';
import { VideoFormatConverterTool } from './tools/VideoFormatConverterTool';
import { VideoToAudioTool } from './tools/VideoToAudioTool';
import { MusicPlayerTool } from './tools/MusicPlayerTool';
import { AudioTrimmerTool } from './tools/AudioTrimmerTool';
import { AudioVolumeBoosterTool } from './tools/AudioVolumeBoosterTool';
import { AudioSpeedChangerTool } from './tools/AudioSpeedChangerTool';
import { NoiseGeneratorTool } from './tools/NoiseGeneratorTool';
import { VideoToGifTool } from './tools/VideoToGifTool';
import { LabTestResultCheckerTool } from './tools/LabTestResultCheckerTool';
import { PdfToJpgTool } from './tools/PdfToJpgTool';
import { PdfToWordTool } from './tools/PdfToWordTool';
import { PdfPageReorderTool } from './tools/PdfPageReorderTool';
import { PdfWatermarkTool } from './tools/PdfWatermarkTool';
import { ImageToPdfTool } from './tools/ImageToPdfTool';
import { TextToPdfTool } from './tools/TextToPdfTool';
import { ImageCropperTool } from './tools/ImageCropperTool';
import { JpgToPngTool } from './tools/JpgToPngTool';
import { PngToJpgTool } from './tools/PngToJpgTool';
import { WebpConverterTool } from './tools/WebpConverterTool';
import { HeicToJpgTool } from './tools/HeicToJpgTool';
import { ImageWatermarkMakerTool } from './tools/ImageWatermarkMakerTool';
import { ImageColorPickerTool } from './tools/ImageColorPickerTool';
import { FaviconGeneratorTool } from './tools/FaviconGeneratorTool';
import { RemoveAiMetadataTool } from './tools/RemoveAiMetadataTool';
import { RoundCornersTool } from './tools/RoundCornersTool';
import { Base64ToImageTool } from './tools/Base64ToImageTool';
import { ImageToAsciiTool } from './tools/ImageToAsciiTool';
import { PhotoToSketchTool } from './tools/PhotoToSketchTool';
import { HeicToPngTool } from './tools/HeicToPngTool';
import { HeicToWebpTool } from './tools/HeicToWebpTool';
import { SvgToJpgTool } from './tools/SvgToJpgTool';
import { ImageRotateFlipTool } from './tools/ImageRotateFlipTool';
import { ImageToBase64Tool } from './tools/ImageToBase64Tool';
import { ImageFilterTool } from './tools/ImageFilterTool';
// pi7 image tools (5 Dec 2026): 18 new tools, wired by the coordinator.
import { TextToHandwritingTool } from './tools/TextToHandwritingTool';
import { PhotoCollageTool } from './tools/PhotoCollageTool';
import { LatexToImageTool } from './tools/LatexToImageTool';
import { IncreaseImageSizeTool } from './tools/IncreaseImageSizeTool';
import { ResizeSignatureTool } from './tools/ResizeSignatureTool';
import { ResizeImageUnitsTool } from './tools/ResizeImageUnitsTool';
import { NameDobPhotoTool } from './tools/NameDobPhotoTool';
import { MergePhotoSignatureTool } from './tools/MergePhotoSignatureTool';
import { JoinImagesTool } from './tools/JoinImagesTool';
import { BlurBackgroundTool } from './tools/BlurBackgroundTool';
import { ImageDpiTool } from './tools/ImageDpiTool';
import { ImageFormatConverterTool } from './tools/ImageFormatConverterTool';
import { ImageToWordTool } from './tools/ImageToWordTool';
import { VideoToJpgTool } from './tools/VideoToJpgTool';
import { PhotosToVideoTool } from './tools/PhotosToVideoTool';
import { ImageCircleCropTool } from './tools/ImageCircleCropTool';
import { ImagePadNoCropTool } from './tools/ImagePadNoCropTool';
import { CensorPhotoTool } from './tools/CensorPhotoTool';
import { PdfPasswordProtectorTool } from './tools/PdfPasswordProtectorTool';
import { PdfPageRemoverTool } from './tools/PdfPageRemoverTool';
import { MemeGeneratorTool } from './tools/MemeGeneratorTool';
import { ExifViewerRemoverTool } from './tools/ExifViewerRemoverTool';
import { MortgageTool } from './tools/MortgageTool';
import { CompoundInterestTool } from './tools/CompoundInterestTool';
import { CreditCardPayoffTool } from './tools/CreditCardPayoffTool';
import { SalaryToHourlyTool } from './tools/SalaryToHourlyTool';
import { RetirementSavingsTool } from './tools/RetirementSavingsTool';
import { IncomeTaxTool } from './tools/IncomeTaxTool';
import { BankEmiDpsFdrTool } from './tools/BankEmiDpsFdrTool';
import { DiscountVatProfitTool } from './tools/DiscountVatProfitTool';
import { ExpenseSplitterTool } from './tools/ExpenseSplitterTool';
import { BreakEvenTool } from './tools/BreakEvenTool';
import { BmiTool } from './tools/BmiTool';
import { BmrTool } from './tools/BmrTool';
import { CalorieTdeeTool } from './tools/CalorieTdeeTool';
import { MacroNutrientTool } from './tools/MacroNutrientTool';
import { PregnancyDueDateTool } from './tools/PregnancyDueDateTool';
import { WaterIntakeTool } from './tools/WaterIntakeTool';
import { SleepCycleTool } from './tools/SleepCycleTool';
import { BodyFatTool } from './tools/BodyFatTool';
import { HeartRateZoneTool } from './tools/HeartRateZoneTool';
import { PaceSpeedTool } from './tools/PaceSpeedTool';
import { OvulationTool } from './tools/OvulationTool';
import { InternationalGpaTool } from './tools/InternationalGpaTool';
import { CgpaToPercentageTool } from './tools/CgpaToPercentageTool';
import { ExamCountdownTool } from './tools/ExamCountdownTool';
import { PomodoroTool } from './tools/PomodoroTool';
import { StudyRoutineTool } from './tools/StudyRoutineTool';
import { GradeAnalyzerTool } from './tools/GradeAnalyzerTool';
import { AttendanceTool } from './tools/AttendanceTool';
import { ScientificCalculatorTool } from './tools/ScientificCalculatorTool';
import { GovtJobAgeTool } from './tools/GovtJobAgeTool';
import { BcsMarksTool } from './tools/BcsMarksTool';
import { NegativeMarkingTool } from './tools/NegativeMarkingTool';
import { GkFlashcardTool } from './tools/GkFlashcardTool';
import { VocabularyTrainerTool } from './tools/VocabularyTrainerTool';
import { ApplicationFeeTool } from './tools/ApplicationFeeTool';
import { AdmitCardChecklistTool } from './tools/AdmitCardChecklistTool';
import { ExamSeatPlanTool } from './tools/ExamSeatPlanTool';
import { MeritRankTool } from './tools/MeritRankTool';
import { PassFailTool } from './tools/PassFailTool';
import { PrintablePaperTool } from './tools/PrintablePaperTool';
import { AcademicCalendarTool } from './tools/AcademicCalendarTool';
import { CalendarMakerTool } from './tools/CalendarMakerTool';
import { QuizStopwatchTool } from './tools/QuizStopwatchTool';
import { RandomStudentGroupTool } from './tools/RandomStudentGroupTool';
import { AssignmentCoverTool } from './tools/AssignmentCoverTool';
import { WordCounterTool } from './tools/WordCounterTool';
import { TextCaseConverterTool } from './tools/TextCaseConverterTool';
import { DuplicateLineRemoverTool } from './tools/DuplicateLineRemoverTool';
import { TextDiffCheckerTool } from './tools/TextDiffCheckerTool';
import { FindAndReplaceTool } from './tools/FindAndReplaceTool';
import { NumberToWordsConverterTool } from './tools/NumberToWordsConverterTool';
import { LoremIpsumGeneratorTool } from './tools/LoremIpsumGeneratorTool';
import { CitationGeneratorTool } from './tools/CitationGeneratorTool';
import { JsonFormatterTool } from './tools/JsonFormatterTool';
import { CodeMinifierBeautifierTool } from './tools/CodeMinifierBeautifierTool';
import { Base64EncoderDecoderTool } from './tools/Base64EncoderDecoderTool';
import { UrlEncoderDecoderTool } from './tools/UrlEncoderDecoderTool';
import { RegexTesterTool } from './tools/RegexTesterTool';
import { UuidHashGeneratorTool } from './tools/UuidHashGeneratorTool';
import { ColorConverterTool } from './tools/ColorConverterTool';
import { CssGradientGeneratorTool } from './tools/CssGradientGeneratorTool';
import { MetaTagGeneratorTool } from './tools/MetaTagGeneratorTool';
import { RobotsSitemapGeneratorTool } from './tools/RobotsSitemapGeneratorTool';
import { RemoveExtraSpacesTool } from './tools/RemoveExtraSpacesTool';
import { FancyTextGeneratorTool } from './tools/FancyTextGeneratorTool';
import { ReverseTextGeneratorTool } from './tools/ReverseTextGeneratorTool';
import { CreditCardValidatorTool } from './tools/CreditCardValidatorTool';
import { RomanNumeralConverterTool } from './tools/RomanNumeralConverterTool';
import { JwtTokenDecoderTool } from './tools/JwtTokenDecoderTool';
import { HtmlTableGeneratorTool } from './tools/HtmlTableGeneratorTool';
import { YoutubeThumbnailDownloaderTool } from './tools/YoutubeThumbnailDownloaderTool';
import { WhatsappLinkGeneratorTool } from './tools/WhatsappLinkGeneratorTool';
import { ScreenResolutionCheckerTool } from './tools/ScreenResolutionCheckerTool';
import { SpeechToTextTool } from './tools/SpeechToTextTool';
import { HijriDateConverterTool } from './tools/HijriDateConverterTool';
import { DailyQuranVerseTool } from './tools/DailyQuranVerseTool';
import { DailyHadithTool } from './tools/DailyHadithTool';
import { QiblaDirectionTool } from './tools/QiblaDirectionTool';
import { SehriIftarTool } from './tools/SehriIftarTool';
import { ElectricityBillCalculatorTool } from './tools/ElectricityBillCalculatorTool';
import { MeetingTimePlannerTool } from './tools/MeetingTimePlannerTool';
import { WorldDateConverterTool } from './tools/WorldDateConverterTool';
import { GovtServiceLinksTool } from './tools/GovtServiceLinksTool';
import { ResultsHubTool } from './tools/ResultsHubTool';
import { NotesTodoTool } from './tools/NotesTodoTool';
import { TasbihCounterTool } from './tools/TasbihCounterTool';
import { CharacterCounterTool } from './tools/CharacterCounterTool';
import { ReadingTimeTool } from './tools/ReadingTimeTool';
import { StopwatchTool } from './tools/StopwatchTool';
import { WorldClockTool } from './tools/WorldClockTool';
import { IdealWeightTool } from './tools/IdealWeightTool';
import { ProfitMarginTool } from './tools/ProfitMarginTool';
import { SimpleInterestTool } from './tools/SimpleInterestTool';
import { SavingsGoalTool } from './tools/SavingsGoalTool';
import { FuelCostTool } from './tools/FuelCostTool';
import { UnixTimestampTool } from './tools/UnixTimestampTool';
import { DateDifferenceTool } from './tools/DateDifferenceTool';
import { TimeDurationTool } from './tools/TimeDurationTool';
import { TextSorterTool } from './tools/TextSorterTool';
import { CsvToExcelTool } from './tools/CsvToExcelTool';
import { ExcelToCsvTool } from './tools/ExcelToCsvTool';
import { JsonToCsvTool } from './tools/JsonToCsvTool';
import { XmlFormatterTool } from './tools/XmlFormatterTool';
import { MarkdownToHtmlTool } from './tools/MarkdownToHtmlTool';
import { HtmlToMarkdownTool } from './tools/HtmlToMarkdownTool';
import { QrCodeGeneratorTool } from './tools/QrCodeGeneratorTool';
import { QrCodeReaderTool } from './tools/QrCodeReaderTool';
import { BarcodeGeneratorTool } from './tools/BarcodeGeneratorTool';
import { PasswordGeneratorTool } from './tools/PasswordGeneratorTool';
import { PasswordStrengthTool } from './tools/PasswordStrengthTool';
import { RandomNumberTool } from './tools/RandomNumberTool';
import { RandomNamePickerTool } from './tools/RandomNamePickerTool';
import { PdfMergerTool } from './tools/PdfMergerTool';
import { PdfReverserTool } from './tools/PdfReverserTool';
import { PdfOddEvenSplitterTool } from './tools/PdfOddEvenSplitterTool';
import { PdfInterleaverTool } from './tools/PdfInterleaverTool';
import { PdfBlankPageInserterTool } from './tools/PdfBlankPageInserterTool';
import { PdfMetadataEditorTool } from './tools/PdfMetadataEditorTool';
import { PdfMetadataRemoverTool } from './tools/PdfMetadataRemoverTool';
import { PdfFlattenerTool } from './tools/PdfFlattenerTool';
import { PdfWordCounterTool } from './tools/PdfWordCounterTool';
import { PdfPageCounterTool } from './tools/PdfPageCounterTool';
import { PdfInspectorTool } from './tools/PdfInspectorTool';
import { PdfNUpTool } from './tools/PdfNUpTool';
import { PdfBookletMakerTool } from './tools/PdfBookletMakerTool';
import { PdfPageResizerTool } from './tools/PdfPageResizerTool';
import { PdfMarginAdderTool } from './tools/PdfMarginAdderTool';
import { PdfBlankPageRemoverTool } from './tools/PdfBlankPageRemoverTool';
import { PdfGrayscaleConverterTool } from './tools/PdfGrayscaleConverterTool';
import { PdfImageExtractorTool } from './tools/PdfImageExtractorTool';
import { PdfToMarkdownTool } from './tools/PdfToMarkdownTool';
import { PdfUnlockerTool } from './tools/PdfUnlockerTool';
import { PdfRepairerTool } from './tools/PdfRepairerTool';
import { PdfComparerTool } from './tools/PdfComparerTool';
import { PdfOcrTool } from './tools/PdfOcrTool';
import { PdfReaderTool } from './tools/PdfReaderTool';
import { PdfEditorTool } from './tools/PdfEditorTool';
import { PdfAnnotatorTool } from './tools/PdfAnnotatorTool';
import { PdfSignerTool } from './tools/PdfSignerTool';
import { PdfRedactorTool } from './tools/PdfRedactorTool';
import { HtmlToPdfTool } from './tools/HtmlToPdfTool';
import { ScanToPdfTool } from './tools/ScanToPdfTool';
import { MarkdownToPdfTool } from './tools/MarkdownToPdfTool';
import { PdfCropperTool } from './tools/PdfCropperTool';
import { PdfFormFillerTool } from './tools/PdfFormFillerTool';
import { PdfHeaderFooterTool } from './tools/PdfHeaderFooterTool';
import { PdfBatesNumberingTool } from './tools/PdfBatesNumberingTool';
import { PdfImageStamperTool } from './tools/PdfImageStamperTool';
import { PdfRotateTool } from './tools/PdfRotateTool';
import { PdfPageNumberTool } from './tools/PdfPageNumberTool';
import { FlashcardMakerTool } from './tools/FlashcardMakerTool';
import { AgeCalculatorTool } from './tools/AgeCalculatorTool';
import { PercentageConverterTool } from './tools/PercentageConverterTool';
import { LoanEmiCalculatorTool } from './tools/LoanEmiCalculatorTool';
import { FractionCalculatorTool } from './tools/FractionCalculatorTool';
import { AverageCalculatorTool } from './tools/AverageCalculatorTool';
import { MedianModeCalculatorTool } from './tools/MedianModeCalculatorTool';
import { StandardDeviationCalculatorTool } from './tools/StandardDeviationCalculatorTool';
import { RatioCalculatorTool } from './tools/RatioCalculatorTool';
import { ProportionCalculatorTool } from './tools/ProportionCalculatorTool';
import { PercentageChangeCalculatorTool } from './tools/PercentageChangeCalculatorTool';
import { SquareRootCubeRootCalculatorTool } from './tools/SquareRootCubeRootCalculatorTool';
import { ExponentPowerCalculatorTool } from './tools/ExponentPowerCalculatorTool';
import { LogarithmCalculatorTool } from './tools/LogarithmCalculatorTool';
import { QuadraticEquationSolverTool } from './tools/QuadraticEquationSolverTool';
import { LinearEquationSolverTool } from './tools/LinearEquationSolverTool';
import { AreaCalculatorTool } from './tools/AreaCalculatorTool';
import { VolumeCalculatorTool } from './tools/VolumeCalculatorTool';
import { PythagoreanTheoremCalculatorTool } from './tools/PythagoreanTheoremCalculatorTool';
import { TriangleCalculatorTool } from './tools/TriangleCalculatorTool';
import { CircleCalculatorTool } from './tools/CircleCalculatorTool';
import { PrimeNumberCheckerTool } from './tools/PrimeNumberCheckerTool';
import { FactorCalculatorTool } from './tools/FactorCalculatorTool';
import { LcmHcfCalculatorTool } from './tools/LcmHcfCalculatorTool';
import { FactorialCalculatorTool } from './tools/FactorialCalculatorTool';
import { PermutationCombinationCalculatorTool } from './tools/PermutationCombinationCalculatorTool';
import { ProbabilityCalculatorTool } from './tools/ProbabilityCalculatorTool';
import { BinaryHexOctalCalculatorTool } from './tools/BinaryHexOctalCalculatorTool';
import { MatrixCalculatorTool } from './tools/MatrixCalculatorTool';
import { RandomWordGeneratorTool } from './tools/RandomWordGeneratorTool';
import { ZalgoTextGeneratorTool } from './tools/ZalgoTextGeneratorTool';
import { SmallTextGeneratorTool } from './tools/SmallTextGeneratorTool';
import { PrefixSuffixAdderTool } from './tools/PrefixSuffixAdderTool';
import { ListToCsvConverterTool } from './tools/ListToCsvConverterTool';
import { TextToBinaryConverterTool } from './tools/TextToBinaryConverterTool';
import { BinaryToTextConverterTool } from './tools/BinaryToTextConverterTool';
import { MorseCodeConverterTool } from './tools/MorseCodeConverterTool';
import { AsciiArtGeneratorTool } from './tools/AsciiArtGeneratorTool';
import { EmojiPickerTool } from './tools/EmojiPickerTool';
import { InvisibleCharacterGeneratorTool } from './tools/InvisibleCharacterGeneratorTool';
import { PalindromeCheckerTool } from './tools/PalindromeCheckerTool';
import { AnagramSolverTool } from './tools/AnagramSolverTool';
import { EssayThesisGeneratorTool } from './tools/EssayThesisGeneratorTool';
import { KeywordDensityCheckerTool } from './tools/KeywordDensityCheckerTool';
import { SlugGeneratorTool } from './tools/SlugGeneratorTool';
import { ReadabilityScoreCheckerTool } from './tools/ReadabilityScoreCheckerTool';
import { BioUsernameGeneratorTool } from './tools/BioUsernameGeneratorTool';
import { HashtagGeneratorTool } from './tools/HashtagGeneratorTool';
import { YoutubeTitleDescriptionCheckerTool } from './tools/YoutubeTitleDescriptionCheckerTool';
import { LineNumberAdderTool } from './tools/LineNumberAdderTool';
import { WheelSpinnerTool } from './tools/WheelSpinnerTool';
import { CoinFlipDiceRollerTool } from './tools/CoinFlipDiceRollerTool';
import { WordsToNumberConverterTool } from './tools/WordsToNumberConverterTool';
import { VolumeConverterTool } from './tools/VolumeConverterTool';
import { DataStorageConverterTool } from './tools/DataStorageConverterTool';
import { DataTransferSpeedConverterTool } from './tools/DataTransferSpeedConverterTool';
import { PressureConverterTool } from './tools/PressureConverterTool';
import { EnergyConverterTool } from './tools/EnergyConverterTool';
import { PowerConverterTool } from './tools/PowerConverterTool';
import { AngleConverterTool } from './tools/AngleConverterTool';
import { TimeConverterTool } from './tools/TimeConverterTool';
import { FrequencyConverterTool } from './tools/FrequencyConverterTool';
import { FuelEconomyConverterTool } from './tools/FuelEconomyConverterTool';
import { CookingMeasurementConverterTool } from './tools/CookingMeasurementConverterTool';
import { ShoeSizeConverterTool } from './tools/ShoeSizeConverterTool';
import { ClothingSizeConverterTool } from './tools/ClothingSizeConverterTool';
import { DpiPpiCalculatorTool } from './tools/DpiPpiCalculatorTool';
import { AspectRatioCalculatorTool } from './tools/AspectRatioCalculatorTool';
import { PxToRemConverterTool } from './tools/PxToRemConverterTool';
import { OnlineAlarmClockTool } from './tools/OnlineAlarmClockTool';
import { WeekNumberCalculatorTool } from './tools/WeekNumberCalculatorTool';
import { LeapYearCheckerTool } from './tools/LeapYearCheckerTool';
import { JulianDateConverterTool } from './tools/JulianDateConverterTool';
import { BanglaDateConverterTool } from './tools/BanglaDateConverterTool';
import { RoiCalculatorTool } from './tools/RoiCalculatorTool';
import { GstCalculatorTool } from './tools/GstCalculatorTool';
import { StepsToCaloriesCalculatorTool } from './tools/StepsToCaloriesCalculatorTool';
import { WorkingDaysCalculatorTool } from './tools/WorkingDaysCalculatorTool';
import { DogAgeCalculatorTool } from './tools/DogAgeCalculatorTool';
import { CatAgeCalculatorTool } from './tools/CatAgeCalculatorTool';
import { LoveCompatibilityCalculatorTool } from './tools/LoveCompatibilityCalculatorTool';
import { DownPaymentCalculatorTool } from './tools/DownPaymentCalculatorTool';
import { AutoLoanCalculatorTool } from './tools/AutoLoanCalculatorTool';
import { InflationCalculatorTool } from './tools/InflationCalculatorTool';
import { CpmCalculatorTool } from './tools/CpmCalculatorTool';
import { CtrCalculatorTool } from './tools/CtrCalculatorTool';
import { EngagementRateCalculatorTool } from './tools/EngagementRateCalculatorTool';
import { YoutubeMoneyCalculatorTool } from './tools/YoutubeMoneyCalculatorTool';
import { AdsenseRevenueCalculatorTool } from './tools/AdsenseRevenueCalculatorTool';
import { WeatherTool } from './tools/WeatherTool';
import { TranslateTool } from './tools/TranslateTool';
import { FullFormsTool } from './tools/FullFormsTool';
import { MathPhysicsFormulasTool } from './tools/MathPhysicsFormulasTool';
import { PeriodicTableTool } from './tools/PeriodicTableTool';
import { CountryCallingCodesTool } from './tools/CountryCallingCodesTool';
import { DailyQuotesTool } from './tools/DailyQuotesTool';
import { HtmlEntityTool } from './tools/HtmlEntityTool';
import { CsvToJsonTool } from './tools/CsvToJsonTool';
import { SqlFormatterTool } from './tools/SqlFormatterTool';
// Global batch (28 Nov 2026, owner order): 6 browser-side tools.
import { CurrencyConverterTool } from './tools/CurrencyConverterTool';
import { ScreenRecorderTool } from './tools/ScreenRecorderTool';
import { InternetSpeedTestTool } from './tools/InternetSpeedTestTool';
import { SignatureMakerTool } from './tools/SignatureMakerTool';
import { ImageToTextOcrTool } from './tools/ImageToTextOcrTool';
import { FocusWorkspaceTool } from './tools/FocusWorkspaceTool';
// AI tools batch (4, 28 Nov 2026, global batch item 2).
import { AiPdfSummarizerTool } from './tools/AiPdfSummarizerTool';
import { AiGrammarCheckerTool } from './tools/AiGrammarCheckerTool';
import { AiMathSolverTool } from './tools/AiMathSolverTool';
import { AiResumeTailorTool } from './tools/AiResumeTailorTool';
// Extra tools batch (28 Nov 2026, owner delegated decision): 7 tools.
import { AdmissionScoreTool } from './tools/AdmissionScoreTool';
import { DailyWalkingGoalTool } from './tools/DailyWalkingGoalTool';
import { CurrencyRemittanceTool } from './tools/CurrencyRemittanceTool';
import { JobCircularLinksTool } from './tools/JobCircularLinksTool';
import { InterviewQuestionsTool } from './tools/InterviewQuestionsTool';
import { ApplicationLetterWriterTool } from './tools/ApplicationLetterWriterTool';
import { Calendar3In1Tool } from './tools/Calendar3In1Tool';
// Six tools batch (2 Dec 2026, owner order): the 6 missing tools from
// his 20-tool ranking list.
import { PassportVisaPhotoTool } from './tools/PassportVisaPhotoTool';
import { AiPromptBuilderTool } from './tools/AiPromptBuilderTool';
import { HookTitleGeneratorTool } from './tools/HookTitleGeneratorTool';
import { AiTextHumanizerTool } from './tools/AiTextHumanizerTool';
import { FreelancerHourlyRateTool } from './tools/FreelancerHourlyRateTool';
import { LoanEmiComparisonTool } from './tools/LoanEmiComparisonTool';
// Tools batch 24 (2 Dec 2026, owner order — 288 -> 312).
import { LengthConverterTool } from './tools/LengthConverterTool';
import { WeightConverterTool } from './tools/WeightConverterTool';
import { TemperatureConverterTool } from './tools/TemperatureConverterTool';
import { SpeedConverterTool } from './tools/SpeedConverterTool';
import { AreaUnitConverterTool } from './tools/AreaUnitConverterTool';
import { PdfToTextConverterTool } from './tools/PdfToTextConverterTool';
import { IeltsBandCalculatorTool } from './tools/IeltsBandCalculatorTool';
import { BloodPressureCheckerTool } from './tools/BloodPressureCheckerTool';
import { BloodSugarCheckerTool } from './tools/BloodSugarCheckerTool';
import { GasBillCalculatorTool } from './tools/GasBillCalculatorTool';
import { EPassportFeeCalculatorTool } from './tools/EPassportFeeCalculatorTool';
import { GoldValueCalculatorTool } from './tools/GoldValueCalculatorTool';
import { TextSummarizerTool } from './tools/TextSummarizerTool';
import { SpellCheckerTool } from './tools/SpellCheckerTool';
import { LessonPlanMakerTool } from './tools/LessonPlanMakerTool';
import { CronExpressionExplainerTool } from './tools/CronExpressionExplainerTool';
import { SvgToPngConverterTool } from './tools/SvgToPngConverterTool';
import { ImageGridSplitterTool } from './tools/ImageGridSplitterTool';
import { OvertimePayCalculatorTool } from './tools/OvertimePayCalculatorTool';
import { CgpaTargetPlannerTool } from './tools/CgpaTargetPlannerTool';
import { StudyAbroadCostEstimatorTool } from './tools/StudyAbroadCostEstimatorTool';
import { WeddingBudgetPlannerTool } from './tools/WeddingBudgetPlannerTool';
import { SloganGeneratorTool } from './tools/SloganGeneratorTool';
import { BusinessNameGeneratorTool } from './tools/BusinessNameGeneratorTool';
// Missing world-top tools batch 1 (3 Dec 2026, worker 1): 4 tools.
import { GraphingCalculatorTool } from './tools/GraphingCalculatorTool';
import { CryptoConverterTool } from './tools/CryptoConverterTool';
import { IpCheckerTool } from './tools/IpCheckerTool';
import { VoiceRecorderTool } from './tools/VoiceRecorderTool';
// Missing world-top tools batch 2 (3 Dec 2026, worker 2): 3 tools.
import { ZipMakerTool } from './tools/ZipMakerTool';
import { ExtractZipTool } from './tools/ExtractZipTool';
import { FileTypeDetectorTool } from './tools/FileTypeDetectorTool';
import { HexViewerTool } from './tools/HexViewerTool';
import { BatchRenameTool } from './tools/BatchRenameTool';
import { FileToBase64Tool } from './tools/FileToBase64Tool';
import { Base64ToFileTool } from './tools/Base64ToFileTool';
import { DuplicateFileFinderTool } from './tools/DuplicateFileFinderTool';
import { SplitFileTool } from './tools/SplitFileTool';
import { JoinFilesTool } from './tools/JoinFilesTool';
import { AudioConverterTool } from './tools/AudioConverterTool';
import { DailyHoroscopeTool } from './tools/DailyHoroscopeTool';
// PrintxPDF text batch (6 Dec 2026, overnight build): 6 tools.
import { ReverseTextTool } from './tools/ReverseTextTool';
import { ExtractEmailsTool } from './tools/ExtractEmailsTool';
import { ExtractUrlsTool } from './tools/ExtractUrlsTool';
import { ExtractNumbersTool } from './tools/ExtractNumbersTool';
import { StripHtmlTagsTool } from './tools/StripHtmlTagsTool';
import { TextRepeaterTool } from './tools/TextRepeaterTool';
// PrintxPDF developer batch (6 Dec 2026, overnight build): 7 tools.
import { HttpStatusCodesTool } from './tools/HttpStatusCodesTool';
import { ChmodCalculatorTool } from './tools/ChmodCalculatorTool';
import { UserAgentParserTool } from './tools/UserAgentParserTool';
import { UrlParserTool } from './tools/UrlParserTool';
import { CurlToFetchTool } from './tools/CurlToFetchTool';
import { GitignoreGeneratorTool } from './tools/GitignoreGeneratorTool';
import { UnicodeInspectorTool } from './tools/UnicodeInspectorTool';
// PrintxPDF data batch (6 Dec 2026, overnight build): 14 tools.
import { CsvViewerTool } from './tools/CsvViewerTool';
import { ExcelToJsonTool } from './tools/ExcelToJsonTool';
import { JsonToYamlTool } from './tools/JsonToYamlTool';
import { YamlToJsonTool } from './tools/YamlToJsonTool';
import { JsonToXmlTool } from './tools/JsonToXmlTool';
import { XmlToJsonTool } from './tools/XmlToJsonTool';
import { CsvRemoveDuplicatesTool } from './tools/CsvRemoveDuplicatesTool';
import { CsvColumnExtractorTool } from './tools/CsvColumnExtractorTool';
import { CsvToSqlTool } from './tools/CsvToSqlTool';
import { CsvToMarkdownTableTool } from './tools/CsvToMarkdownTableTool';
import { JsonToTypescriptTool } from './tools/JsonToTypescriptTool';
import { MockDataGeneratorTool } from './tools/MockDataGeneratorTool';
import { JsonDiffTool } from './tools/JsonDiffTool';
import { CsvToPdfTool } from './tools/CsvToPdfTool';
import { PlaceholderImageTool } from './tools/PlaceholderImageTool';
// PrintxPDF business/privacy/social/calc batch (6 Dec 2026, overnight build): 16 tools.
import { QuoteGeneratorTool } from './tools/QuoteGeneratorTool';
import { PurchaseOrderGeneratorTool } from './tools/PurchaseOrderGeneratorTool';
import { PackingSlipGeneratorTool } from './tools/PackingSlipGeneratorTool';
import { CreditNoteGeneratorTool } from './tools/CreditNoteGeneratorTool';
import { TimesheetInvoiceTool } from './tools/TimesheetInvoiceTool';
import { AddDaysToDateTool } from './tools/AddDaysToDateTool';
import { PassphraseGeneratorTool } from './tools/PassphraseGeneratorTool';
import { EncryptTextTool } from './tools/EncryptTextTool';
import { DecryptTextTool } from './tools/DecryptTextTool';
import { TextRedactorTool } from './tools/TextRedactorTool';
import { TotpGeneratorTool } from './tools/TotpGeneratorTool';
import { InstagramLineBreaksTool } from './tools/InstagramLineBreaksTool';
import { ThreadSplitterTool } from './tools/ThreadSplitterTool';
import { UrlCleanerTool } from './tools/UrlCleanerTool';
import { UtmBuilderTool } from './tools/UtmBuilderTool';
import { OgImageMakerTool } from './tools/OgImageMakerTool';
// Generated tools (tools-generator, 2 Dec 2026): spec-driven tools render
// through ONE shared component — no per-tool import or registry entry.
// The dispatch below falls back to it for any spec slug.
import { GeneratedToolPage } from './tools/GeneratedToolPage';
import { generatedToolBySlug } from '../lib/tools/specs/index';
import { ToolPageHeader, ToolPageSections, ToolGuideCards, toolDisplayName, toolStepsKind } from './tools/toolPageShell';
import ToolGuide from './tools/ToolGuide';

// ---------------------------------------------------------------------------
// Phase-2 plug-in point (TOOL_COMPONENTS registry).
//
// Each entry maps a tool slug to its interactive UI component. The
// detail page renders the registered component in place of the
// coming-soon AlertBox; slugs with no entry keep showing the honest
// "still being built" box. Phase-2 workers add entries here (and
// only here) as each tool UI lands — no new routes, no new page
// files, no changes to the dispatch below.
// ---------------------------------------------------------------------------
export const TOOL_COMPONENTS: Record<string, ComponentType> = {
  // Phase-2 tools, wired 26 Nov 2026 (Wave 3). The other 87 slugs keep
  // showing the honest "still being built" box until their UI lands.
  'ssc-hsc-gpa-calculator': SscHscGpaTool,
  'nu-cgpa-calculator': NuCgpaTool,
  'bijoy-to-unicode-converter': BijoyToUnicodeTool,
  'unicode-to-bijoy-converter': UnicodeToBijoyTool,
  'zakat-calculator': ZakatTool,
  'land-measurement': LandMeasurementTool,
  'prayer-times': PrayerTimesTool,
  'pdf-splitter': PdfSplitterTool,
  'pdf-compressor': PdfCompressorTool,
  'image-compressor': ImageCompressorTool,
  'image-resizer': ImageResizerTool,
  // Batch 2, wired 27 Nov 2026 (coordinator). The remaining slugs keep
  // showing the honest "still being built" box until their UI lands.
  'bkash-nagad-calculator': BkashNagadTool,
  'tip-calculator': TipCalculatorTool,
  'dictionary': DictionaryTool,
  'text-to-speech': TextToSpeechTool,
  'invoice-generator': InvoiceGeneratorTool,
  'budget-planner': BudgetPlannerTool,
  'emergency-numbers': EmergencyNumbersTool,
  'certificate-maker': CertificateMakerTool,
  'background-remover': BackgroundRemoverTool,
  'video-compressor': VideoCompressorTool,
  'video-trimmer': VideoTrimmerTool,
  'video-format-converter': VideoFormatConverterTool,
  'video-to-audio-converter': VideoToAudioTool,
  'music-player': MusicPlayerTool,
  // Media batch, wired 6 Dec 2026 (coordinator).
  'audio-trimmer': AudioTrimmerTool,
  'audio-volume-booster': AudioVolumeBoosterTool,
  'audio-speed-changer': AudioSpeedChangerTool,
  'noise-generator': NoiseGeneratorTool,
  'video-to-gif': VideoToGifTool,
  // Lab Test Result Checker, wired 27 Nov 2026 (141st tool).
  'lab-test-result-checker': LabTestResultCheckerTool,
  'pdf-to-jpg': PdfToJpgTool,
  'pdf-to-word': PdfToWordTool,
  'pdf-page-reorder': PdfPageReorderTool,
  'pdf-watermark': PdfWatermarkTool,
  'image-to-pdf': ImageToPdfTool,
  'text-to-pdf': TextToPdfTool,
  'image-cropper': ImageCropperTool,
  'jpg-to-png': JpgToPngTool,
  'png-to-jpg': PngToJpgTool,
  'webp-converter': WebpConverterTool,
  'heic-to-jpg': HeicToJpgTool,
  'image-watermark-maker': ImageWatermarkMakerTool,
  'image-color-picker': ImageColorPickerTool,
  'favicon-generator': FaviconGeneratorTool,
  'remove-ai-metadata': RemoveAiMetadataTool,
  'round-corners': RoundCornersTool,
  'base64-to-image': Base64ToImageTool,
  'image-to-ascii': ImageToAsciiTool,
  'photo-to-sketch': PhotoToSketchTool,
  'heic-to-png': HeicToPngTool,
  'heic-to-webp': HeicToWebpTool,
  'svg-to-jpg': SvgToJpgTool,
  'image-rotate-flip': ImageRotateFlipTool,
  'image-to-base64': ImageToBase64Tool,
  'image-filter': ImageFilterTool,
  // pi7 image tools (5 Dec 2026).
  'text-to-handwriting': TextToHandwritingTool,
  'photo-collage-maker': PhotoCollageTool,
  'latex-to-image': LatexToImageTool,
  'increase-image-size-kb': IncreaseImageSizeTool,
  'resize-signature': ResizeSignatureTool,
  'resize-image-units': ResizeImageUnitsTool,
  'name-dob-on-photo': NameDobPhotoTool,
  'merge-photo-signature': MergePhotoSignatureTool,
  'join-multiple-images': JoinImagesTool,
  'blur-background': BlurBackgroundTool,
  'image-dpi-checker': ImageDpiTool,
  'image-format-converter': ImageFormatConverterTool,
  'image-to-word': ImageToWordTool,
  'video-to-jpg': VideoToJpgTool,
  'photos-to-video': PhotosToVideoTool,
  'image-circle-crop': ImageCircleCropTool,
  'image-pad-no-crop': ImagePadNoCropTool,
  'censor-photo': CensorPhotoTool,
  'pdf-password-protector': PdfPasswordProtectorTool,
  'pdf-page-remover': PdfPageRemoverTool,
  'meme-generator': MemeGeneratorTool,
  'exif-viewer-remover': ExifViewerRemoverTool,
  'mortgage-calculator': MortgageTool,
  'compound-interest-calculator': CompoundInterestTool,
  'credit-card-payoff-calculator': CreditCardPayoffTool,
  'salary-to-hourly-converter': SalaryToHourlyTool,
  'retirement-savings-planner': RetirementSavingsTool,
  'income-tax-calculator': IncomeTaxTool,
  'bank-emi-dps-fdr-calculator': BankEmiDpsFdrTool,
  'discount-vat-profit-calculator': DiscountVatProfitTool,
  'expense-splitter': ExpenseSplitterTool,
  'break-even-calculator': BreakEvenTool,
  'bmi-calculator': BmiTool,
  'bmr-calculator': BmrTool,
  'calorie-tdee-calculator': CalorieTdeeTool,
  'macro-nutrient-calculator': MacroNutrientTool,
  'pregnancy-due-date-calculator': PregnancyDueDateTool,
  'water-intake-calculator': WaterIntakeTool,
  'sleep-cycle-calculator': SleepCycleTool,
  'body-fat-calculator': BodyFatTool,
  'heart-rate-zone-calculator': HeartRateZoneTool,
  'pace-speed-calculator': PaceSpeedTool,
  'ovulation-calculator': OvulationTool,
  'international-gpa-calculator': InternationalGpaTool,
  'cgpa-to-percentage-converter': CgpaToPercentageTool,
  'exam-countdown-timer': ExamCountdownTool,
  'pomodoro-timer': PomodoroTool,
  'study-routine-maker': StudyRoutineTool,
  'grade-analyzer': GradeAnalyzerTool,
  'attendance-calculator': AttendanceTool,
  'scientific-calculator': ScientificCalculatorTool,
  'govt-job-age-calculator': GovtJobAgeTool,
  'bcs-marks-calculator': BcsMarksTool,
  'negative-marking-calculator': NegativeMarkingTool,
  'gk-flashcard': GkFlashcardTool,
  'vocabulary-trainer': VocabularyTrainerTool,
  'application-fee-calculator': ApplicationFeeTool,
  'admit-card-checklist': AdmitCardChecklistTool,
  'exam-seat-plan-generator': ExamSeatPlanTool,
  'merit-rank-result-sheet': MeritRankTool,
  'pass-fail-analyzer': PassFailTool,
  'printable-paper-generator': PrintablePaperTool,
  'academic-calendar-maker': AcademicCalendarTool,
  'calendar-maker': CalendarMakerTool,
  'quiz-stopwatch-timer': QuizStopwatchTool,
  'random-student-group-maker': RandomStudentGroupTool,
  'assignment-cover-generator': AssignmentCoverTool,
  'word-counter': WordCounterTool,
  'text-case-converter': TextCaseConverterTool,
  'duplicate-line-remover': DuplicateLineRemoverTool,
  'text-diff-checker': TextDiffCheckerTool,
  'find-and-replace': FindAndReplaceTool,
  'number-to-words-converter': NumberToWordsConverterTool,
  'lorem-ipsum-generator': LoremIpsumGeneratorTool,
  'citation-generator': CitationGeneratorTool,
  'json-formatter': JsonFormatterTool,
  'code-minifier-beautifier': CodeMinifierBeautifierTool,
  'base64-encoder-decoder': Base64EncoderDecoderTool,
  'url-encoder-decoder': UrlEncoderDecoderTool,
  'regex-tester': RegexTesterTool,
  'uuid-hash-generator': UuidHashGeneratorTool,
  'color-converter': ColorConverterTool,
  'css-gradient-generator': CssGradientGeneratorTool,
  'meta-tag-generator': MetaTagGeneratorTool,
  'robots-sitemap-generator': RobotsSitemapGeneratorTool,
  'remove-extra-spaces': RemoveExtraSpacesTool,
  'fancy-text-generator': FancyTextGeneratorTool,
  'reverse-text-generator': ReverseTextGeneratorTool,
  'credit-card-validator': CreditCardValidatorTool,
  'roman-numeral-converter': RomanNumeralConverterTool,
  'jwt-token-decoder': JwtTokenDecoderTool,
  'html-table-generator': HtmlTableGeneratorTool,
  'youtube-thumbnail-downloader': YoutubeThumbnailDownloaderTool,
  'whatsapp-link-generator': WhatsappLinkGeneratorTool,
  'screen-resolution-checker': ScreenResolutionCheckerTool,
  'speech-to-text': SpeechToTextTool,
  'hijri-date-converter': HijriDateConverterTool,
  'daily-quran-verse': DailyQuranVerseTool,
  'daily-hadith': DailyHadithTool,
  'qibla-direction': QiblaDirectionTool,
  'sehri-iftar-time': SehriIftarTool,
  'electricity-bill-calculator': ElectricityBillCalculatorTool,
  'meeting-time-planner': MeetingTimePlannerTool,
  'world-date-converter': WorldDateConverterTool,
  'govt-service-links': GovtServiceLinksTool,
  'results-hub': ResultsHubTool,
  'notes-todo': NotesTodoTool,
  'tasbih-counter': TasbihCounterTool,
  // A-tools batch, wired 27 Nov 2026 (landing/tools). The 4 remaining
  // alias slugs (typing-speed-test, cv-builder, cover-letter-builder,
  // unit-converter) still render their hub pages.
  'character-counter': CharacterCounterTool,
  'reading-time-calculator': ReadingTimeTool,
  'text-sorter': TextSorterTool,
  'stopwatch': StopwatchTool,
  'world-clock': WorldClockTool,
  'time-zone-converter': WorldDateConverterTool,
  'date-difference-calculator': DateDifferenceTool,
  'time-duration-calculator': TimeDurationTool,
  'unix-timestamp-converter': UnixTimestampTool,
  'ideal-weight-calculator': IdealWeightTool,
  'flashcard-maker': FlashcardMakerTool,
  'random-name-picker': RandomNamePickerTool,
  'profit-margin-calculator': ProfitMarginTool,
  'simple-interest-calculator': SimpleInterestTool,
  'savings-goal-calculator': SavingsGoalTool,
  'fuel-cost-calculator': FuelCostTool,
  'pdf-rotate': PdfRotateTool,
  'pdf-page-number-adder': PdfPageNumberTool,
  'csv-to-excel': CsvToExcelTool,
  'excel-to-csv': ExcelToCsvTool,
  'json-to-csv': JsonToCsvTool,
  'xml-formatter': XmlFormatterTool,
  'markdown-to-html': MarkdownToHtmlTool,
  'html-to-markdown': HtmlToMarkdownTool,
  'qr-code-generator': QrCodeGeneratorTool,
  'qr-code-reader': QrCodeReaderTool,
  'barcode-generator': BarcodeGeneratorTool,
  'password-generator': PasswordGeneratorTool,
  'password-strength-checker': PasswordStrengthTool,
  'random-number-generator': RandomNumberTool,
  'pdf-merger': PdfMergerTool,
  'pdf-reverser': PdfReverserTool,
  'pdf-odd-even-splitter': PdfOddEvenSplitterTool,
  'pdf-interleaver': PdfInterleaverTool,
  'pdf-blank-page-inserter': PdfBlankPageInserterTool,
  'pdf-metadata-editor': PdfMetadataEditorTool,
  'pdf-metadata-remover': PdfMetadataRemoverTool,
  'pdf-flattener': PdfFlattenerTool,
  'pdf-word-counter': PdfWordCounterTool,
  'pdf-page-counter': PdfPageCounterTool,
  'pdf-inspector': PdfInspectorTool,
  'pdf-n-up': PdfNUpTool,
  'pdf-booklet-maker': PdfBookletMakerTool,
  'pdf-page-resizer': PdfPageResizerTool,
  'pdf-margin-adder': PdfMarginAdderTool,
  'pdf-blank-page-remover': PdfBlankPageRemoverTool,
  'pdf-grayscale-converter': PdfGrayscaleConverterTool,
  'pdf-image-extractor': PdfImageExtractorTool,
  'pdf-to-markdown': PdfToMarkdownTool,
  'pdf-unlocker': PdfUnlockerTool,
  'pdf-repairer': PdfRepairerTool,
  'pdf-comparer': PdfComparerTool,
  'ocr-pdf': PdfOcrTool,
  'pdf-reader': PdfReaderTool,
  'pdf-editor': PdfEditorTool,
  'pdf-annotator': PdfAnnotatorTool,
  'pdf-signer': PdfSignerTool,
  'pdf-redactor': PdfRedactorTool,
  'html-to-pdf': HtmlToPdfTool,
  'scan-to-pdf': ScanToPdfTool,
  'markdown-to-pdf': MarkdownToPdfTool,
  'pdf-cropper': PdfCropperTool,
  'pdf-form-filler': PdfFormFillerTool,
  'pdf-header-footer': PdfHeaderFooterTool,
  'pdf-bates-numbering': PdfBatesNumberingTool,
  'pdf-image-stamper': PdfImageStamperTool,
  'age-calculator': AgeCalculatorTool,
  'percentage-converter': PercentageConverterTool,
  'loan-emi-calculator': LoanEmiCalculatorTool,
  // Math batch, 27 Nov 2026 (93-tools build)
  'fraction-calculator': FractionCalculatorTool,
  'average-calculator': AverageCalculatorTool,
  'median-mode-calculator': MedianModeCalculatorTool,
  'standard-deviation-calculator': StandardDeviationCalculatorTool,
  'ratio-calculator': RatioCalculatorTool,
  'proportion-calculator': ProportionCalculatorTool,
  'percentage-change-calculator': PercentageChangeCalculatorTool,
  'square-root-cube-root-calculator': SquareRootCubeRootCalculatorTool,
  'exponent-power-calculator': ExponentPowerCalculatorTool,
  'logarithm-calculator': LogarithmCalculatorTool,
  'quadratic-equation-solver': QuadraticEquationSolverTool,
  'linear-equation-solver': LinearEquationSolverTool,
  'area-calculator': AreaCalculatorTool,
  'volume-calculator': VolumeCalculatorTool,
  'pythagorean-theorem-calculator': PythagoreanTheoremCalculatorTool,
  'triangle-calculator': TriangleCalculatorTool,
  'circle-calculator': CircleCalculatorTool,
  'prime-number-checker': PrimeNumberCheckerTool,
  'factor-calculator': FactorCalculatorTool,
  'lcm-hcf-calculator': LcmHcfCalculatorTool,
  'factorial-calculator': FactorialCalculatorTool,
  'permutation-combination-calculator': PermutationCombinationCalculatorTool,
  'probability-calculator': ProbabilityCalculatorTool,
  'binary-hex-octal-calculator': BinaryHexOctalCalculatorTool,
  'matrix-calculator': MatrixCalculatorTool,
  // Text batch, 27 Nov 2026 (93-tools build)
  'random-word-generator': RandomWordGeneratorTool,
  'zalgo-text-generator': ZalgoTextGeneratorTool,
  'small-text-generator': SmallTextGeneratorTool,
  'prefix-suffix-adder': PrefixSuffixAdderTool,
  'list-to-csv-converter': ListToCsvConverterTool,
  'text-to-binary-converter': TextToBinaryConverterTool,
  'binary-to-text-converter': BinaryToTextConverterTool,
  'morse-code-converter': MorseCodeConverterTool,
  'ascii-art-generator': AsciiArtGeneratorTool,
  'emoji-picker': EmojiPickerTool,
  'invisible-character-generator': InvisibleCharacterGeneratorTool,
  'palindrome-checker': PalindromeCheckerTool,
  'anagram-solver': AnagramSolverTool,
  'essay-thesis-generator': EssayThesisGeneratorTool,
  'keyword-density-checker': KeywordDensityCheckerTool,
  'slug-generator': SlugGeneratorTool,
  'readability-score-checker': ReadabilityScoreCheckerTool,
  'bio-username-generator': BioUsernameGeneratorTool,
  'hashtag-generator': HashtagGeneratorTool,
  'youtube-title-description-checker': YoutubeTitleDescriptionCheckerTool,
  'line-number-adder': LineNumberAdderTool,
  'wheel-spinner': WheelSpinnerTool,
  'coin-flip-dice-roller': CoinFlipDiceRollerTool,
  'words-to-number-converter': WordsToNumberConverterTool,
  // Converters batch (21, 27 Nov 2026)
  'volume-converter': VolumeConverterTool,
  'data-storage-converter': DataStorageConverterTool,
  'data-transfer-speed-converter': DataTransferSpeedConverterTool,
  'pressure-converter': PressureConverterTool,
  'energy-converter': EnergyConverterTool,
  'power-converter': PowerConverterTool,
  'angle-converter': AngleConverterTool,
  'time-converter': TimeConverterTool,
  'frequency-converter': FrequencyConverterTool,
  'fuel-economy-converter': FuelEconomyConverterTool,
  'cooking-measurement-converter': CookingMeasurementConverterTool,
  'shoe-size-converter': ShoeSizeConverterTool,
  'clothing-size-converter': ClothingSizeConverterTool,
  'dpi-ppi-calculator': DpiPpiCalculatorTool,
  'aspect-ratio-calculator': AspectRatioCalculatorTool,
  'px-to-rem-converter': PxToRemConverterTool,
  'online-alarm-clock': OnlineAlarmClockTool,
  'week-number-calculator': WeekNumberCalculatorTool,
  'leap-year-checker': LeapYearCheckerTool,
  'julian-date-converter': JulianDateConverterTool,
  'bangla-date-converter': BanglaDateConverterTool,
  // Finance/Health batch (15, 27 Nov 2026)
  'roi-calculator': RoiCalculatorTool,
  'gst-calculator': GstCalculatorTool,
  'steps-to-calories-calculator': StepsToCaloriesCalculatorTool,
  'working-days-calculator': WorkingDaysCalculatorTool,
  'dog-age-calculator': DogAgeCalculatorTool,
  'cat-age-calculator': CatAgeCalculatorTool,
  'love-compatibility-calculator': LoveCompatibilityCalculatorTool,
  'down-payment-calculator': DownPaymentCalculatorTool,
  'auto-loan-calculator': AutoLoanCalculatorTool,
  'inflation-calculator': InflationCalculatorTool,
  'cpm-calculator': CpmCalculatorTool,
  'ctr-calculator': CtrCalculatorTool,
  'engagement-rate-calculator': EngagementRateCalculatorTool,
  'youtube-money-calculator': YoutubeMoneyCalculatorTool,
  'adsense-revenue-calculator': AdsenseRevenueCalculatorTool,
  // Main tables batch (10, 27 Nov 2026)
  'weather': WeatherTool,
  'translate': TranslateTool,
  'full-forms-abbreviations': FullFormsTool,
  'math-physics-formulas': MathPhysicsFormulasTool,
  'periodic-table': PeriodicTableTool,
  'country-calling-codes': CountryCallingCodesTool,
  'daily-quotes-wishes': DailyQuotesTool,
  'html-entity-encoder-decoder': HtmlEntityTool,
  'csv-to-json-converter': CsvToJsonTool,
  'sql-formatter': SqlFormatterTool,
  // Global batch (28 Nov 2026, owner order): 6 browser-side tools.
  'currency-converter': CurrencyConverterTool,
  'screen-recorder': ScreenRecorderTool,
  'internet-speed-test': InternetSpeedTestTool,
  'signature-maker': SignatureMakerTool,
  'image-to-text-ocr': ImageToTextOcrTool,
  'focus-workspace': FocusWorkspaceTool,
  // AI tools batch (4, 28 Nov 2026, global batch item 2).
  'ai-pdf-summarizer': AiPdfSummarizerTool,
  'ai-grammar-checker': AiGrammarCheckerTool,
  'ai-math-solver': AiMathSolverTool,
  'ai-resume-tailor': AiResumeTailorTool,
  // Extra tools batch (7, 28 Nov 2026, owner delegated decision).
  'admission-score-calculator': AdmissionScoreTool,
  'daily-walking-goal-calculator': DailyWalkingGoalTool,
  'currency-remittance-calculator': CurrencyRemittanceTool,
  'job-circular-links': JobCircularLinksTool,
  'interview-questions': InterviewQuestionsTool,
  'application-letter-writer': ApplicationLetterWriterTool,
  'calendar-3-in-1': Calendar3In1Tool,
  // Six tools batch (6, 2 Dec 2026, owner order).
  'passport-visa-photo-maker': PassportVisaPhotoTool,
  'ai-prompt-builder': AiPromptBuilderTool,
  'hook-title-generator': HookTitleGeneratorTool,
  'ai-text-humanizer': AiTextHumanizerTool,
  'freelancer-hourly-rate-calculator': FreelancerHourlyRateTool,
  'loan-emi-comparison-calculator': LoanEmiComparisonTool,
  // Tools batch 24 (24, 2 Dec 2026, owner order).
  'length-converter': LengthConverterTool,
  'weight-converter': WeightConverterTool,
  'temperature-converter': TemperatureConverterTool,
  'speed-converter': SpeedConverterTool,
  'area-unit-converter': AreaUnitConverterTool,
  'pdf-to-text-converter': PdfToTextConverterTool,
  'ielts-band-calculator': IeltsBandCalculatorTool,
  'blood-pressure-checker': BloodPressureCheckerTool,
  'blood-sugar-checker': BloodSugarCheckerTool,
  'gas-bill-calculator': GasBillCalculatorTool,
  'e-passport-fee-calculator': EPassportFeeCalculatorTool,
  'gold-value-calculator': GoldValueCalculatorTool,
  'text-summarizer': TextSummarizerTool,
  'spell-checker': SpellCheckerTool,
  'lesson-plan-maker': LessonPlanMakerTool,
  'cron-expression-explainer': CronExpressionExplainerTool,
  'svg-to-png-converter': SvgToPngConverterTool,
  'image-grid-splitter': ImageGridSplitterTool,
  'overtime-pay-calculator': OvertimePayCalculatorTool,
  'cgpa-target-planner': CgpaTargetPlannerTool,
  'study-abroad-cost-estimator': StudyAbroadCostEstimatorTool,
  'wedding-budget-planner': WeddingBudgetPlannerTool,
  'slogan-generator': SloganGeneratorTool,
  'business-name-generator': BusinessNameGeneratorTool,
  // Missing world-top tools batch 1 (4, 3 Dec 2026, worker 1).
  'graphing-calculator': GraphingCalculatorTool,
  'crypto-converter': CryptoConverterTool,
  'ip-checker': IpCheckerTool,
  'voice-recorder': VoiceRecorderTool,
  // Missing world-top tools batch 2 (3, 3 Dec 2026, worker 2).
  'zip-maker': ZipMakerTool,
  'extract-zip': ExtractZipTool,
  'file-type-detector': FileTypeDetectorTool,
  'hex-viewer': HexViewerTool,
  'batch-rename': BatchRenameTool,
  'file-to-base64': FileToBase64Tool,
  'base64-to-file': Base64ToFileTool,
  'duplicate-file-finder': DuplicateFileFinderTool,
  'split-file': SplitFileTool,
  'join-files': JoinFilesTool,
  'audio-converter': AudioConverterTool,
  'daily-horoscope': DailyHoroscopeTool,
  // PrintxPDF text batch (6 Dec 2026, overnight build).
  'reverse-text': ReverseTextTool,
  'extract-emails': ExtractEmailsTool,
  'extract-urls': ExtractUrlsTool,
  'extract-numbers': ExtractNumbersTool,
  'strip-html-tags': StripHtmlTagsTool,
  'text-repeater': TextRepeaterTool,
  // PrintxPDF developer batch (6 Dec 2026, overnight build).
  'http-status-codes': HttpStatusCodesTool,
  'chmod-calculator': ChmodCalculatorTool,
  'user-agent-parser': UserAgentParserTool,
  'url-parser': UrlParserTool,
  'curl-to-fetch': CurlToFetchTool,
  'gitignore-generator': GitignoreGeneratorTool,
  'unicode-inspector': UnicodeInspectorTool,
  // PrintxPDF data batch (6 Dec 2026, overnight build).
  'csv-viewer': CsvViewerTool,
  'excel-to-json': ExcelToJsonTool,
  'json-to-yaml': JsonToYamlTool,
  'yaml-to-json': YamlToJsonTool,
  'json-to-xml': JsonToXmlTool,
  'xml-to-json': XmlToJsonTool,
  'csv-remove-duplicates': CsvRemoveDuplicatesTool,
  'csv-column-extractor': CsvColumnExtractorTool,
  'csv-to-sql': CsvToSqlTool,
  'csv-to-markdown-table': CsvToMarkdownTableTool,
  'json-to-typescript': JsonToTypescriptTool,
  'mock-data-generator': MockDataGeneratorTool,
  'json-diff': JsonDiffTool,
  'csv-to-pdf': CsvToPdfTool,
  'placeholder-image-generator': PlaceholderImageTool,
  // PrintxPDF business/privacy/social/calc batch (6 Dec 2026, overnight build).
  'quote-generator': QuoteGeneratorTool,
  'purchase-order-generator': PurchaseOrderGeneratorTool,
  'packing-slip-generator': PackingSlipGeneratorTool,
  'credit-note-generator': CreditNoteGeneratorTool,
  'timesheet-invoice': TimesheetInvoiceTool,
  'add-days-to-date': AddDaysToDateTool,
  'passphrase-generator': PassphraseGeneratorTool,
  'encrypt-text': EncryptTextTool,
  'decrypt-text': DecryptTextTool,
  'text-redactor': TextRedactorTool,
  'totp-generator': TotpGeneratorTool,
  'instagram-line-breaks': InstagramLineBreaksTool,
  'thread-splitter': ThreadSplitterTool,
  'url-cleaner': UrlCleanerTool,
  'utm-builder': UtmBuilderTool,
  'og-image-maker': OgImageMakerTool,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: 12,
};

const guideStyle: CSSProperties = {
  fontSize: 16,
  lineHeight: 1.75,
};

const sectionTitleStyle: CSSProperties = {
  fontSize: 20,
  margin: '28px 0 12px',
};

export default function ToolsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useLanguage();
  // Slug aliases (6 Dec 2026, TOOL_SLUG_ALIASES): an aliased slug
  // redirects to its canonical tool URL BEFORE the lookup — the
  // tool stays findable under the name the owner asked for
  // (/bn/tools/pdf-resizer → /bn/tools/pdf-page-resizer) without
  // a second tool, a second meta entry or a sitemap entry.
  if (slug && resolveToolSlug(slug) !== slug) {
    return <Navigate to={langUrl(`/tools/${resolveToolSlug(slug)}`, lang)} replace />;
  }
  const meta = slug ? toolBySlug(slug) : undefined;

  if (!meta) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState
          bn="এই ঠিকানায় কোনো টুল নেই।"
          en="There is no tool at this address."
        />
        <LinkButton to={langUrl('/tools', lang)} variant="primary">
          {lang === 'bn' ? 'সব টুল' : 'All tools'}
        </LinkButton>
      </PageShell>
    );
  }

  // Aliased slugs render their existing page directly — no wrapping
  // PageShell (the alias page has its own shell, title and
  // breadcrumb; wrapping it would nest h1s and breadcrumbs).
  switch (meta.aliasPage) {
    case 'life-pdf-tools':
      return <LifePdfToolsPage />;
    case 'life-calculators':
      return <LifeCalculatorsPage />;
    case 'life-converters':
      return <LifeConvertersPage />;
    case 'job-typing':
      return <JobTypingPage />;
    case 'opportunity-cv-builder':
      return <OpportunityCvBuilderPage />;
    default:
      break;
  }

  const guide = toolGuideBySlug(meta.slug);
  const guideSections = toolGuideSectionsBySlug(meta.slug);
  // Guides stay bn/en in this phase (28 Nov 2026): Bangla for bn,
  // English for every other language (the honest fallback).
  const guideText = guide ? (lang === 'bn' ? guide.guideBn : guide.guideEn) : null;
  // Tool-SEO program (27 Nov 2026): 5 related tools, same-category first.
  const related = relatedToolsFor(meta, 5);
  // FAQPage JSON-LD from this tool's structured guide (same canonical
  // as resolveRouteSeo). Renders only when the guide has FAQs; the
  // body <script> is picked up by SSR/prerender like the head tags.
  const faqJsonLd = guideSections
    ? faqPageJsonLd(guideSections[lang === 'bn' ? 'bn' : 'en'].faq, `${SITE_URL}/${lang}/tools/${meta.slug}`)
    : undefined;
  const ToolUI =
    TOOL_COMPONENTS[meta.slug] ??
    (generatedToolBySlug(meta.slug) ? GeneratedToolPage : undefined);
  // Phased 8-language rollout (28 Nov 2026): the top-20 tools resolve
  // their title/description/crumb through the overlay; other tools
  // fall back to English.
  const tm = toolMetaForLang(meta, lang);
  // Unified shell (5 Dec 2026, PrintxPDF build): the displayed
  // tool name is the ENGLISH name on both /bn and /en — the
  // PageShell title is hidden and ToolPageHeader below renders the
  // big serif headline, trust badges and the 1-2-3 steps. The
  // breadcrumb crumb and the share title stay localised.
  const displayName = toolDisplayName(meta);

  return (
    // Full-width tool pages (owner 6 Dec 08:10: "oder moto korte
    // mane size o oder moto" — PrintxPDF's tool area spans nearly
    // the full viewport). maxWidth 1240 is the site's established
    // wide-page width (GuidesHubPage, Job* pages): at a 1280px
    // desktop viewport the tool area spans 1240px + 16px side
    // padding; at 390px mobile it spans the screen minus the
    // 16px padding. Tool pages ONLY — the 404 branch below keeps
    // the default 720px reading width, and no other page family
    // is touched.
    <PageShell titleBn={displayName} titleEn={displayName} hideTitle wide maxWidth={1240}>
      <Breadcrumb
        items={[
          { label: t({ bn: 'টুলস', en: 'Tools' }), to: '/tools' },
          { label: tm.crumb },
        ]}
      />
      <ToolPageHeader
        displayName={displayName}
        description={t({ bn: meta.descriptionBn, en: tm.description })}
        kind={toolStepsKind(meta)}
      />
      {/* Share / copy-link (28 Nov 2026): one shared button on every
          tool page — native share sheet where available, otherwise
          copies the canonical tool URL. */}
      <div style={{ margin: '4px 0 16px' }}>
        <ShareButton
          url={`${SITE_URL}/${lang}/tools/${meta.slug}`}
          title={tm.title}
        />
      </div>
      {/* ev-tool-shell (5 Dec 2026): the shared tool shell — the
          drop-zone styling for file inputs (see index.css) and the
          generous first-field area apply to every tool UI inside. */}
      <div className="ev-tool-shell">
        {ToolUI ? (
          <ToolUI />
        ) : (
          <AlertBox tone="info">
            {t({
              bn: 'এই টুলটি এখনো তৈরি হয়নি।',
              en: 'This tool is not built yet.',
            })}
          </AlertBox>
        )}
      </div>
      {/* "Embed This Tool" (28 Nov 2026, growth batch item 4): the
          iframe-snippet widget for the top-20 embeddable tools only,
          directly under the tool UI and before the first AdSlot. */}
      {isEmbeddableTool(meta.slug) ? (
        <EmbedWidget
          slug={meta.slug}
          // Page-language title (bn/en): the staged item-4 change must
          // not depend on the phased i18n overlay (toolMetaForLang),
          // which lives in a sibling batch.
          title={lang === 'bn' ? meta.titleBn : meta.titleEn}
          lang={lang === 'bn' ? 'bn' : 'en'}
        />
      ) : null}
      {/* Ads rollout B1 (27 Nov 2026): the display slots for EVERY tool
          page live here, once — in-content below the tool UI and
          in-content-2 before Related tools. Tool components must NOT
          mount their own AdSlot (Lab's local slots were removed for
          this reason). LifePdfToolsPage is a standalone route
          (/life/pdf-tools, no tool slug aliases to it) with real tool
          content and mounts its own slots directly. Placements follow
          adsConfig.isInPageSlotAllowed('tool', …); on production the
          slots render nothing until AdSense IDs exist, on preview
          hosts a labelled placeholder. */}
      <AdSlot placement="in-content" />
      {guideSections ? (
        <ToolGuide guide={guideSections} />
      ) : guideText ? (
        <>
          <h2 style={sectionTitleStyle}>
            {t({ bn: 'বিস্তারিত গাইড', en: 'Detailed guide' })}
          </h2>
          <p style={guideStyle}>{guideText}</p>
        </>
      ) : null}
      {/* Below-the-fold tool-page sections (6 Dec 2026): About,
          What it does, Why in the browser, How-to steps, FAQ —
          content from the tool's toolsMeta fields, shell fallbacks
          when a tool has none yet. Related tools (already icon +
          name + one-liner cards) follow below, then guide cards. */}
      <ToolPageSections meta={meta} kind={toolStepsKind(meta)} />
      {faqJsonLd ? (
        // dangerouslySetInnerHTML on purpose: a plain {JSON.stringify(..)}
        // child renders HTML-escaped (&quot;) inside <script>, which is
        // invalid JSON-LD. Helmet does the same raw injection for head
        // JSON-LD; this is the body equivalent.
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      <AdSlot placement="in-content-2" />
      {related.length > 0 ? (
        <div id="related-tools" style={{ scrollMarginTop: 12 }}>
          <h2 style={sectionTitleStyle}>{t({ bn: 'সম্পর্কিত টুলস', en: 'Related tools' })}</h2>
          <div style={gridStyle}>
            {related.map((relatedMeta) => {
              const rel = toolMetaForLang(relatedMeta, lang);
              return (
                <Link
                  key={relatedMeta.slug}
                  to={langUrl(`/tools/${relatedMeta.slug}`, lang)}
                  className="ev-card ev-card-hover"
                  style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', minHeight: 44 }}
                >
                  <ToolIcon slug={relatedMeta.slug} category={relatedMeta.category} size={36} style={{ marginBottom: 10 }} />
                  <strong style={{ display: 'block', fontSize: 16 }}>
                    {toolDisplayName(relatedMeta)}
                  </strong>
                  <span style={{ display: 'block', color: 'var(--heading)', fontSize: 14, marginTop: 8 }}>
                    {t({ bn: relatedMeta.descriptionBn, en: rel.description })}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* Guide cards (6 Dec 2026): only when a real matching
          Eduvelto public guide exists for this tool — otherwise
          nothing renders. The global footer already carries the
          site's link columns, so no tool-page footer block here. */}
      <ToolGuideCards meta={meta} />
      {/* Editorial verification badge (owner order 28 Nov 2026):
          tool pages only — never on question banks, books or exam
          pages. One component covers all 275 tools. EXCEPTION:
          daily-horoscope NEVER shows it — the horoscope is
          entertainment only and must never carry the word
          "Verified"/"যাচাইকৃত" (owner order 3 Dec 2026). */}
      {slug !== 'daily-horoscope' ? <EditorialBadge /> : null}
    </PageShell>
  );
}
