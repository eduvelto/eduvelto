// Eduvelto — generated-tools registry (tools-generator, 2 Dec 2026).
//
// Every spec in this folder is registered here. The generator
// (scripts/generate-tools.mjs) bundles this file, validates every spec,
// and emits the wiring artifacts (toolsMeta entries, icon entries, the
// parametric test file). The runtime (ToolsDetailPage) renders any spec
// slug through the shared GeneratedToolPage.
//
// To add a tool: write one spec file in this folder, import it below,
// re-run `node scripts/generate-tools.mjs`, then run the gates
// (tsc + vitest + two-slice prerender) as usual.
import type { GeneratedToolSpec } from './types';
import { percentageCalculatorSpec } from './percentageCalculator';
// Batch 02 (2 Dec 2026): finance / health / education specs.
import { vatCalculatorSpec } from './vatCalculator';
import { salaryNetPayCalculatorSpec } from './salaryNetPayCalculator';
import { festivalBonusCalculatorSpec } from './festivalBonusCalculator';
import { gratuityCalculatorSpec } from './gratuityCalculator';
import { providentFundCalculatorSpec } from './providentFundCalculator';
import { loanEligibilityCalculatorSpec } from './loanEligibilityCalculator';
import { calorieBurnCalculatorSpec } from './calorieBurnCalculator';
import { waistToHipRatioCalculatorSpec } from './waistToHipRatioCalculator';
import { oneRepMaxCalculatorSpec } from './oneRepMaxCalculator';
import { vo2MaxEstimatorSpec } from './vo2MaxEstimator';
import { examMarksNeededCalculatorSpec } from './examMarksNeededCalculator';
import { studyHoursPlannerSpec } from './studyHoursPlanner';
// Batch 03 (2 Dec 2026): education / converters / everyday / developer specs.
import { tuitionFeeCalculatorSpec } from './tuitionFeeCalculator';
import { densityConverterSpec } from './densityConverter';
import { forceConverterSpec } from './forceConverter';
import { torqueConverterSpec } from './torqueConverter';
import { aprCalculatorSpec } from './aprCalculator';
import { depreciationCalculatorSpec } from './depreciationCalculator';
import { moonPhaseCalculatorSpec } from './moonPhaseCalculator';
import { workHoursCalculatorSpec } from './workHoursCalculator';
import { contrastRatioCheckerSpec } from './contrastRatioChecker';
import { colorPaletteGeneratorSpec } from './colorPaletteGenerator';
import { hourlyToSalaryConverterSpec } from './hourlyToSalaryConverter';
// Batch 04 (3 Dec 2026): converters / finance / health specs.
import { windChillCalculatorSpec } from './windChillCalculator';
import { heatIndexCalculatorSpec } from './heatIndexCalculator';
import { dewPointCalculatorSpec } from './dewPointCalculator';
import { decibelCalculatorSpec } from './decibelCalculator';
import { flowRateConverterSpec } from './flowRateConverter';
import { cagrCalculatorSpec } from './cagrCalculator';
import { ruleOf72CalculatorSpec } from './ruleOf72Calculator';
import { stockAverageCalculatorSpec } from './stockAverageCalculator';
import { dividendYieldCalculatorSpec } from './dividendYieldCalculator';
import { loanBalanceCalculatorSpec } from './loanBalanceCalculator';
import { salaryIncrementCalculatorSpec } from './salaryIncrementCalculator';
import { waistToHeightRatioCalculatorSpec } from './waistToHeightRatioCalculator';
// Batch 05 (3 Dec 2026): health / education / home specs.
import { dailyProteinCalculatorSpec } from './dailyProteinCalculator';
import { cholesterolCheckerSpec } from './cholesterolChecker';
import { bloodDonationEligibilityCheckerSpec } from './bloodDonationEligibilityChecker';
import { bookReadingGoalCalculatorSpec } from './bookReadingGoalCalculator';
import { presentationTimeCalculatorSpec } from './presentationTimeCalculator';
import { libraryFineCalculatorSpec } from './libraryFineCalculator';
import { paintNeededCalculatorSpec } from './paintNeededCalculator';
import { tileCalculatorSpec } from './tileCalculator';
import { concreteCalculatorSpec } from './concreteCalculator';
import { brickCalculatorSpec } from './brickCalculator';
import { solarPanelCalculatorSpec } from './solarPanelCalculator';
import { upsBackupCalculatorSpec } from './upsBackupCalculator';
// Batch 06 (3 Dec 2026): converters / finance / health / education / utility / developer specs.
import { illuminanceConverterSpec } from './illuminanceConverter';
import { angularVelocityConverterSpec } from './angularVelocityConverter';
import { paperSizeConverterSpec } from './paperSizeConverter';
import { tyreSizeCalculatorSpec } from './tyreSizeCalculator';
import { downloadTimeCalculatorSpec } from './downloadTimeCalculator';
import { ringSizeConverterSpec } from './ringSizeConverter';
import { batteryLifeCalculatorSpec } from './batteryLifeCalculator';
import { videoFileSizeCalculatorSpec } from './videoFileSizeCalculator';
import { subnetCalculatorSpec } from './subnetCalculator';
import { onlineClassDataCalculatorSpec } from './onlineClassDataCalculator';
import { vocabularyGoalCalculatorSpec } from './vocabularyGoalCalculator';
import { classPercentileCalculatorSpec } from './classPercentileCalculator';
import { sipCalculatorSpec } from './sipCalculator';
import { loanPrepaymentCalculatorSpec } from './loanPrepaymentCalculator';
import { rentVsBuyCalculatorSpec } from './rentVsBuyCalculator';
import { emergencyFundCalculatorSpec } from './emergencyFundCalculator';
import { childEducationFundCalculatorSpec } from './childEducationFundCalculator';
import { realSalaryIncreaseCalculatorSpec } from './realSalaryIncreaseCalculator';
import { sleepDebtCalculatorSpec } from './sleepDebtCalculator';
import { calorieDeficitCalculatorSpec } from './calorieDeficitCalculator';
import { stepsToDistanceCalculatorSpec } from './stepsToDistanceCalculator';
import { smokingCostCalculatorSpec } from './smokingCostCalculator';
import { caffeineIntakeCalculatorSpec } from './caffeineIntakeCalculator';
import { syllabusCompletionCalculatorSpec } from './syllabusCompletionCalculator';
// Batch 07 (3 Dec 2026): converters / electrical / home / digital / finance / health / education specs.
import { viscosityConverterSpec } from './viscosityConverter';
import { ohmsLawCalculatorSpec } from './ohmsLawCalculator';
import { bulbWattageConverterSpec } from './bulbWattageConverter';
import { recipeScalerSpec } from './recipeScaler';
import { curtainSizeCalculatorSpec } from './curtainSizeCalculator';
import { wallpaperRollsCalculatorSpec } from './wallpaperRollsCalculator';
import { gardenSoilCalculatorSpec } from './gardenSoilCalculator';
import { waterTankCalculatorSpec } from './waterTankCalculator';
import { generatorFuelCalculatorSpec } from './generatorFuelCalculator';
import { fenceCalculatorSpec } from './fenceCalculator';
import { carpetCalculatorSpec } from './carpetCalculator';
import { internetDataUsageCalculatorSpec } from './internetDataUsageCalculator';
import { retirementCorpusCalculatorSpec } from './retirementCorpusCalculator';
import { educationLoanEmiCalculatorSpec } from './educationLoanEmiCalculator';
import { salaryGrowthProjectorSpec } from './salaryGrowthProjector';
import { netWorthCalculatorSpec } from './netWorthCalculator';
import { debtToIncomeRatioCalculatorSpec } from './debtToIncomeRatioCalculator';
import { savingsRateCalculatorSpec } from './savingsRateCalculator';
import { bodyWaterCalculatorSpec } from './bodyWaterCalculator';
import { leanBodyMassCalculatorSpec } from './leanBodyMassCalculator';
import { medicineDosageCalculatorSpec } from './medicineDosageCalculator';
import { restingHeartRateCheckerSpec } from './restingHeartRateChecker';
import { revisionSchedulerSpec } from './revisionScheduler';
import { assignmentWorkloadPlannerSpec } from './assignmentWorkloadPlanner';
// Tools Batch 05 (3 Dec 2026): finance / dev / health / text specs.
import { fixedDepositCalculatorSpec } from './fixedDepositCalculator';
import { recurringDepositCalculatorSpec } from './recurringDepositCalculator';
import { sanchayapatraCalculatorSpec } from './sanchayapatraCalculator';
import { homeLoanEmiCalculatorSpec } from './homeLoanEmiCalculator';
import { carLoanEmiCalculatorSpec } from './carLoanEmiCalculator';
import { personalLoanEmiCalculatorSpec } from './personalLoanEmiCalculator';
import { bikeLoanEmiCalculatorSpec } from './bikeLoanEmiCalculator';
import { receiptMakerSpec } from './receiptMaker';
import { rentReceiptGeneratorSpec } from './rentReceiptGenerator';
import { isbnValidatorSpec } from './isbnValidator';
import { ibanValidatorSpec } from './ibanValidator';
import { imeiCheckerSpec } from './imeiChecker';
import { periodTrackerSpec } from './periodTracker';
import { conceptionDateCalculatorSpec } from './conceptionDateCalculator';
import { babyAgeCalculatorSpec } from './babyAgeCalculator';
import { babyNameGeneratorSpec } from './babyNameGenerator';
import { finalGradeCalculatorSpec } from './finalGradeCalculator';
import { readingSpeedCalculatorSpec } from './readingSpeedCalculator';
import { syllableCounterSpec } from './syllableCounter';
import { sentenceCounterSpec } from './sentenceCounter';
import { screenSizeCalculatorSpec } from './screenSizeCalculator';
import { zodiacSignCalculatorSpec } from './zodiacSignCalculator';
import { numerologyCalculatorSpec } from './numerologyCalculator';
// Tools Batch 06 (3 Dec 2026): finance / BD govt / utility / dev specs.
import { loanAffordabilityCalculatorSpec } from './loanAffordabilityCalculator';
import { creditCardEmiCalculatorSpec } from './creditCardEmiCalculator';
import { futureValueCalculatorSpec } from './futureValueCalculator';
import { presentValueCalculatorSpec } from './presentValueCalculator';
import { effectiveAnnualRateCalculatorSpec } from './effectiveAnnualRateCalculator';
import { vehicleTaxCalculatorSpec } from './vehicleTaxCalculator';
import { landTaxCalculatorSpec } from './landTaxCalculator';
import { drivingLicenceFeeCalculatorSpec } from './drivingLicenceFeeCalculator';
import { electricityUnitCalculatorSpec } from './electricityUnitCalculator';
import { acTonnageCalculatorSpec } from './acTonnageCalculator';
import { steelWeightCalculatorSpec } from './steelWeightCalculator';
import { emailValidatorSpec } from './emailValidator';
// Tools Batch 06 (3 Dec 2026): health / education / fun / sports / dev specs.
import { pregnancyWeekCalculatorSpec } from './pregnancyWeekCalculator';
import { diabetesRiskCalculatorSpec } from './diabetesRiskCalculator';
import { marksPercentageCalculatorSpec } from './marksPercentageCalculator';
import { gradePointCalculatorSpec } from './gradePointCalculator';
import { percentageToGpaCalculatorSpec } from './percentageToGpaCalculator';
import { cgpaCalculatorSpec } from './cgpaCalculator';
import { chineseZodiacCalculatorSpec } from './chineseZodiacCalculator';
import { friendshipCalculatorSpec } from './friendshipCalculator';
import { fitraCalculatorSpec } from './fitraCalculator';
import { cricketRunRateCalculatorSpec } from './cricketRunRateCalculator';
import { cricketStrikeRateCalculatorSpec } from './cricketStrikeRateCalculator';
import { phoneNumberValidatorSpec } from './phoneNumberValidator';
// Services hub (3 Dec 2026): mobile budget guide + bazar budget calculator.
import { mobileBudgetPickerSpec } from './mobileBudgetPicker';
import { bazarBudgetCalculatorSpec } from './bazarBudgetCalculator';
// Tools Batch 07 (3 Dec 2026): finance / BD govt / utility specs.
import { rentIncreaseCalculatorSpec } from './rentIncreaseCalculator';
import { goldLoanCalculatorSpec } from './goldLoanCalculator';
import { salaryBreakdownCalculatorSpec } from './salaryBreakdownCalculator';
import { leaveEncashmentCalculatorSpec } from './leaveEncashmentCalculator';
import { pensionCalculatorSpec } from './pensionCalculator';
import { incomeTaxRebateCalculatorSpec } from './incomeTaxRebateCalculator';
import { busFareCalculatorSpec } from './busFareCalculator';
import { gasCylinderCostCalculatorSpec } from './gasCylinderCostCalculator';
import { mobileRechargeCalculatorSpec } from './mobileRechargeCalculator';
import { houseRentAllowanceCalculatorSpec } from './houseRentAllowanceCalculator';
import { staircaseCalculatorSpec } from './staircaseCalculator';
import { plasterCalculatorSpec } from './plasterCalculator';
// Tools Batch 07 (3 Dec 2026): health / fun / sports / dev / text specs.
import { bodyFrameSizeCalculatorSpec } from './bodyFrameSizeCalculator';
import { pregnancyWeightGainCalculatorSpec } from './pregnancyWeightGainCalculator';
import { bloodAlcoholCalculatorSpec } from './bloodAlcoholCalculator';
import { destinyNumberCalculatorSpec } from './destinyNumberCalculator';
import { luckyNumberCalculatorSpec } from './luckyNumberCalculator';
import { cricketEconomyRateCalculatorSpec } from './cricketEconomyRateCalculator';
import { cricketRequiredRunRateCalculatorSpec } from './cricketRequiredRunRateCalculator';
import { caesarCipherEncoderSpec } from './caesarCipherEncoder';
import { characterFrequencyCounterSpec } from './characterFrequencyCounter';
import { acronymGeneratorSpec } from './acronymGenerator';
import { visionAcuityConverterSpec } from './visionAcuityConverter';
import { scholarshipEligibilityCheckerSpec } from './scholarshipEligibilityChecker';
// Tools + guides increment (16 Dec 2026): daily-life / study specs.
import { bikeMileageCalculatorSpec } from './bikeMileageCalculator';
import { printCostCalculatorSpec } from './printCostCalculator';
import { unitPriceComparisonCalculatorSpec } from './unitPriceComparisonCalculator';
import { examTimePerQuestionCalculatorSpec } from './examTimePerQuestionCalculator';
// New tools slice A (17 Dec 2026).
import { cashNoteCounterSpec } from './cashNoteCounter';
import { sharedElectricityBillSplitterSpec } from './sharedElectricityBillSplitter';
import { irregularPlotAreaSpec } from './irregularPlotArea';
import { corrugatedTinSheetCalculatorSpec } from './corrugatedTinSheetCalculator';
// New tools slice B (17 Dec 2026): home / inventory / chess specs.
import { rainwaterHarvestingCalculatorSpec } from './rainwaterHarvestingCalculator';
import { septicTankSizeCalculatorSpec } from './septicTankSizeCalculator';
import { inventoryEoqCalculatorSpec } from './inventoryEoqCalculator';
import { chessEloCalculatorSpec } from './chessEloCalculator';
// New verified tools slice C (17 Dec 2026): photo / electronics / job / health specs.
import { ndFilterExposureCalculatorSpec } from './ndFilterExposureCalculator';
import { resistorColorCodeCalculatorSpec } from './resistorColorCodeCalculator';
import { leaveAccrualCalculatorSpec } from './leaveAccrualCalculator';
import { childHeightPredictorSpec } from './childHeightPredictor';
// New tools slice D (17 Dec 2026): chemistry / qurbani share specs.
import { phCalculatorSpec } from './phCalculator';
import { qurbaniShareMeatCalculatorSpec } from './qurbaniShareMeatCalculator';
// New tools slice E (17 Dec 2026): agriculture / wedding-food specs.
import { fertilizerDoseCalculatorSpec } from './fertilizerDoseCalculator';
import { weddingGuestFoodCalculatorSpec } from './weddingGuestFoodCalculator';

export const GENERATED_TOOL_SPECS: GeneratedToolSpec[] = [
  percentageCalculatorSpec,
  vatCalculatorSpec,
  salaryNetPayCalculatorSpec,
  festivalBonusCalculatorSpec,
  gratuityCalculatorSpec,
  providentFundCalculatorSpec,
  loanEligibilityCalculatorSpec,
  calorieBurnCalculatorSpec,
  waistToHipRatioCalculatorSpec,
  oneRepMaxCalculatorSpec,
  vo2MaxEstimatorSpec,
  examMarksNeededCalculatorSpec,
  studyHoursPlannerSpec,
  tuitionFeeCalculatorSpec,
  densityConverterSpec,
  forceConverterSpec,
  torqueConverterSpec,
  aprCalculatorSpec,
  depreciationCalculatorSpec,
  moonPhaseCalculatorSpec,
  workHoursCalculatorSpec,
  contrastRatioCheckerSpec,
  colorPaletteGeneratorSpec,
  hourlyToSalaryConverterSpec,
  windChillCalculatorSpec,
  heatIndexCalculatorSpec,
  dewPointCalculatorSpec,
  decibelCalculatorSpec,
  flowRateConverterSpec,
  cagrCalculatorSpec,
  ruleOf72CalculatorSpec,
  stockAverageCalculatorSpec,
  dividendYieldCalculatorSpec,
  loanBalanceCalculatorSpec,
  salaryIncrementCalculatorSpec,
  waistToHeightRatioCalculatorSpec,
  dailyProteinCalculatorSpec,
  cholesterolCheckerSpec,
  bloodDonationEligibilityCheckerSpec,
  bookReadingGoalCalculatorSpec,
  presentationTimeCalculatorSpec,
  libraryFineCalculatorSpec,
  paintNeededCalculatorSpec,
  tileCalculatorSpec,
  concreteCalculatorSpec,
  brickCalculatorSpec,
  solarPanelCalculatorSpec,
  upsBackupCalculatorSpec,
  illuminanceConverterSpec,
  angularVelocityConverterSpec,
  paperSizeConverterSpec,
  tyreSizeCalculatorSpec,
  downloadTimeCalculatorSpec,
  ringSizeConverterSpec,
  batteryLifeCalculatorSpec,
  videoFileSizeCalculatorSpec,
  subnetCalculatorSpec,
  onlineClassDataCalculatorSpec,
  vocabularyGoalCalculatorSpec,
  classPercentileCalculatorSpec,
  sipCalculatorSpec,
  loanPrepaymentCalculatorSpec,
  rentVsBuyCalculatorSpec,
  emergencyFundCalculatorSpec,
  childEducationFundCalculatorSpec,
  realSalaryIncreaseCalculatorSpec,
  sleepDebtCalculatorSpec,
  calorieDeficitCalculatorSpec,
  stepsToDistanceCalculatorSpec,
  smokingCostCalculatorSpec,
  caffeineIntakeCalculatorSpec,
  syllabusCompletionCalculatorSpec,
  viscosityConverterSpec,
  ohmsLawCalculatorSpec,
  bulbWattageConverterSpec,
  recipeScalerSpec,
  curtainSizeCalculatorSpec,
  wallpaperRollsCalculatorSpec,
  gardenSoilCalculatorSpec,
  waterTankCalculatorSpec,
  generatorFuelCalculatorSpec,
  fenceCalculatorSpec,
  carpetCalculatorSpec,
  internetDataUsageCalculatorSpec,
  retirementCorpusCalculatorSpec,
  educationLoanEmiCalculatorSpec,
  salaryGrowthProjectorSpec,
  netWorthCalculatorSpec,
  debtToIncomeRatioCalculatorSpec,
  savingsRateCalculatorSpec,
  bodyWaterCalculatorSpec,
  leanBodyMassCalculatorSpec,
  medicineDosageCalculatorSpec,
  restingHeartRateCheckerSpec,
  revisionSchedulerSpec,
  assignmentWorkloadPlannerSpec,
  fixedDepositCalculatorSpec,
  recurringDepositCalculatorSpec,
  sanchayapatraCalculatorSpec,
  homeLoanEmiCalculatorSpec,
  carLoanEmiCalculatorSpec,
  personalLoanEmiCalculatorSpec,
  bikeLoanEmiCalculatorSpec,
  receiptMakerSpec,
  rentReceiptGeneratorSpec,
  isbnValidatorSpec,
  ibanValidatorSpec,
  imeiCheckerSpec,
  periodTrackerSpec,
  conceptionDateCalculatorSpec,
  babyAgeCalculatorSpec,
  babyNameGeneratorSpec,
  finalGradeCalculatorSpec,
  readingSpeedCalculatorSpec,
  syllableCounterSpec,
  sentenceCounterSpec,
  screenSizeCalculatorSpec,
  zodiacSignCalculatorSpec,
  numerologyCalculatorSpec,
  // Tools Batch 06 (3 Dec 2026).
  loanAffordabilityCalculatorSpec,
  creditCardEmiCalculatorSpec,
  futureValueCalculatorSpec,
  presentValueCalculatorSpec,
  effectiveAnnualRateCalculatorSpec,
  vehicleTaxCalculatorSpec,
  landTaxCalculatorSpec,
  drivingLicenceFeeCalculatorSpec,
  electricityUnitCalculatorSpec,
  acTonnageCalculatorSpec,
  steelWeightCalculatorSpec,
  emailValidatorSpec,
  pregnancyWeekCalculatorSpec,
  diabetesRiskCalculatorSpec,
  marksPercentageCalculatorSpec,
  gradePointCalculatorSpec,
  percentageToGpaCalculatorSpec,
  cgpaCalculatorSpec,
  chineseZodiacCalculatorSpec,
  friendshipCalculatorSpec,
  fitraCalculatorSpec,
  cricketRunRateCalculatorSpec,
  cricketStrikeRateCalculatorSpec,
  phoneNumberValidatorSpec,
  // Services hub (3 Dec 2026).
  mobileBudgetPickerSpec,
  bazarBudgetCalculatorSpec,
  // Tools Batch 07 (3 Dec 2026).
  rentIncreaseCalculatorSpec,
  goldLoanCalculatorSpec,
  salaryBreakdownCalculatorSpec,
  leaveEncashmentCalculatorSpec,
  pensionCalculatorSpec,
  incomeTaxRebateCalculatorSpec,
  busFareCalculatorSpec,
  gasCylinderCostCalculatorSpec,
  mobileRechargeCalculatorSpec,
  houseRentAllowanceCalculatorSpec,
  staircaseCalculatorSpec,
  plasterCalculatorSpec,
  bodyFrameSizeCalculatorSpec,
  pregnancyWeightGainCalculatorSpec,
  bloodAlcoholCalculatorSpec,
  destinyNumberCalculatorSpec,
  luckyNumberCalculatorSpec,
  cricketEconomyRateCalculatorSpec,
  cricketRequiredRunRateCalculatorSpec,
  caesarCipherEncoderSpec,
  characterFrequencyCounterSpec,
  acronymGeneratorSpec,
  visionAcuityConverterSpec,
  scholarshipEligibilityCheckerSpec,
  // Tools + guides increment (16 Dec 2026).
  bikeMileageCalculatorSpec,
  printCostCalculatorSpec,
  unitPriceComparisonCalculatorSpec,
  examTimePerQuestionCalculatorSpec,
  // New tools slice A (17 Dec 2026).
  cashNoteCounterSpec,
  sharedElectricityBillSplitterSpec,
  irregularPlotAreaSpec,
  corrugatedTinSheetCalculatorSpec,
  // New tools slice B (17 Dec 2026).
  rainwaterHarvestingCalculatorSpec,
  septicTankSizeCalculatorSpec,
  inventoryEoqCalculatorSpec,
  chessEloCalculatorSpec,
  // New verified tools slice C (17 Dec 2026).
  ndFilterExposureCalculatorSpec,
  resistorColorCodeCalculatorSpec,
  leaveAccrualCalculatorSpec,
  childHeightPredictorSpec,
  // New tools slice D (17 Dec 2026).
  phCalculatorSpec,
  qurbaniShareMeatCalculatorSpec,
  // New tools slice E (17 Dec 2026).
  fertilizerDoseCalculatorSpec,
  weddingGuestFoodCalculatorSpec,
];

export function generatedToolBySlug(slug: string): GeneratedToolSpec | undefined {
  return GENERATED_TOOL_SPECS.find((spec) => spec.slug === slug);
}
