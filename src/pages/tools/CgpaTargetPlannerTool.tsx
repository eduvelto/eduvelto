// Eduvelto — CGPA Target Planner tool UI (2 Dec 2026).
//
// Needed GPA = (target CGPA × total credits − current CGPA × completed
// credits) ÷ remaining credits. CGPA scale 0–4.00. If the needed GPA is
// above 4.00 the target is impossible — the page says so plainly with
// the maximum reachable CGPA. If it is below 0 the target is already
// secured.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { planCgpaTarget } from '../../lib/tools/cgpaTarget';

export function CgpaTargetPlannerTool() {
  const { t } = useLanguage();
  const [currentCgpa, setCurrentCgpa] = useState('3.20');
  const [completedCredits, setCompletedCredits] = useState('60');
  const [targetCgpa, setTargetCgpa] = useState('3.50');
  const [totalCredits, setTotalCredits] = useState('120');

  const outcome = useMemo(() => {
    try {
      const result = planCgpaTarget({
        currentCgpa: Number(currentCgpa),
        completedCredits: Number(completedCredits),
        targetCgpa: Number(targetCgpa),
        totalCredits: Number(totalCredits),
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [currentCgpa, completedCredits, targetCgpa, totalCredits]);

  function loadExample() {
    setCurrentCgpa('3.20');
    setCompletedCredits('60');
    setTargetCgpa('3.50');
    setTotalCredits('120');
  }

  return (
    <ToolSection id="cgpa-target-planner-title" titleBn="সিজিপিএ লক্ষ্য পরিকল্পনাকারী" titleEn="CGPA Target Planner"
      descBn="লক্ষ্য সিজিপিএ পেতে বাকি সেমিস্টারে কত জিপিএ দরকার বের করুন।"
      descEn="Work out the GPA you need in your remaining semesters to reach your target CGPA.">
      <p style={noteStyle}>
        {t({
          bn: 'সিজিপিএ স্কেল ০–৪.০০। দরকারি জিপিএ ৪.০০-এর বেশি হলে লক্ষ্যটি অসম্ভব — তখন সর্বোচ্চ কত সিজিপিএ পাওয়া যায় তা দেখানো হবে। দরকারি জিপিএ ০-এর নিচে হলে লক্ষ্য ইতিমধ্যেই নিশ্চিত।',
          en: 'The CGPA scale is 0–4.00. If the GPA you need is above 4.00, the target is impossible — the page will show the highest CGPA you can still reach. If the GPA you need is below 0, the target is already secured.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="cg-current">
            {t({ bn: 'বর্তমান সিজিপিএ (০–৪.০০)', en: 'Current CGPA (0–4.00)' })}
          </label>
          <input id="cg-current" style={inputStyle} type="number" min="0" max="4" step="any" value={currentCgpa}
            onChange={(e) => setCurrentCgpa(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cg-completed">
            {t({ bn: 'সম্পন্ন ক্রেডিট', en: 'Completed credits' })}
          </label>
          <input id="cg-completed" style={inputStyle} type="number" min="0" step="any" value={completedCredits}
            onChange={(e) => setCompletedCredits(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cg-target">
            {t({ bn: 'লক্ষ্য সিজিপিএ (০–৪.০০)', en: 'Target CGPA (0–4.00)' })}
          </label>
          <input id="cg-target" style={inputStyle} type="number" min="0" max="4" step="any" value={targetCgpa}
            onChange={(e) => setTargetCgpa(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cg-total">
            {t({ bn: 'মোট ক্রেডিট (পুরো ডিগ্রি)', en: 'Total credits (whole degree)' })}
          </label>
          <input id="cg-total" style={inputStyle} type="number" min="0" step="any" value={totalCredits}
            onChange={(e) => setTotalCredits(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — সিজিপিএ ০–৪.০০-এর মধ্যে, সম্পন্ন ক্রেডিট ০-এর বেশি, আর মোট ক্রেডিট সম্পন্ন ক্রেডিটের চেয়ে বেশি হতে হবে।',
              en: 'Could not calculate — CGPAs must be within 0–4.00, completed credits must be above 0, and total credits must be more than completed credits.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'বাকি ক্রেডিটে দরকারি জিপিএ', en: 'GPA you need in your remaining credits' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {outcome.result.neededGpa.toFixed(2)}
            </p>
            {outcome.result.status === 'impossible' ? (
              <p style={{ ...errorStyle, margin: '0 0 8px' }}>
                {t({
                  bn: `এই লক্ষ্য অসম্ভব — বাকি সব ক্রেডিটে ৪.০০ পেলেও সর্বোচ্চ সিজিপিএ হবে ${outcome.result.maxReachableCgpa.toFixed(2)}। লক্ষ্য একটু কমিয়ে আবার চেষ্টা করুন।`,
                  en: `This target is impossible — even with 4.00 in every remaining credit, the highest CGPA you can reach is ${outcome.result.maxReachableCgpa.toFixed(2)}. Try a slightly lower target.`,
                })}
              </p>
            ) : outcome.result.status === 'secured' ? (
              <p style={{ margin: '0 0 8px' }}>
                {t({
                  bn: 'লক্ষ্য ইতিমধ্যেই নিশ্চিত — বাকি ক্রেডিটে ০ পেলেও এই সিজিপিএ থাকবে।',
                  en: 'Your target is already secured — even with 0 in the remaining credits, this CGPA will hold.',
                })}
              </p>
            ) : (
              <p style={{ margin: '0 0 8px' }}>
                {t({
                  bn: `বাকি ${outcome.result.remainingCredits} ক্রেডিটে গড়ে এই জিপিএ রাখলেই লক্ষ্য পূরণ হবে।`,
                  en: `Keep this average GPA across your remaining ${outcome.result.remainingCredits} credits and you will reach your target.`,
                })}
              </p>
            )}
            <Tiles items={[
              { label: t({ bn: 'বাকি ক্রেডিট', en: 'Remaining credits' }), value: String(outcome.result.remainingCredits) },
              { label: t({ bn: 'সর্বোচ্চ পৌঁছানো যায় এমন সিজিপিএ', en: 'Maximum reachable CGPA' }), value: outcome.result.maxReachableCgpa.toFixed(2) },
              { label: t({ bn: 'লক্ষ্যের জন্য মোট পয়েন্ট দরকার', en: 'Total points the target needs' }), value: outcome.result.targetPoints.toFixed(2) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: (${targetCgpa} × ${totalCredits} − ${currentCgpa} × ${completedCredits}) ÷ ${outcome.result.remainingCredits}।`,
                en: `Maths: (${targetCgpa} × ${totalCredits} − ${currentCgpa} × ${completedCredits}) ÷ ${outcome.result.remainingCredits}.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`To reach CGPA ${targetCgpa}, you need GPA ${outcome.result.neededGpa.toFixed(2)} across your remaining ${outcome.result.remainingCredits} credits (current CGPA ${currentCgpa} over ${completedCredits} credits). Maximum reachable CGPA: ${outcome.result.maxReachableCgpa.toFixed(2)}.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
