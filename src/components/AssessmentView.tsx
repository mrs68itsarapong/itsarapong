import { useState, FormEvent } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { Member } from '../types/mentalHealth';
import {
  ASSESSMENT_PARTS,
  ASSESSMENT_QUESTIONS,
  findMissingQuestionIds,
  LIKERT_OPTIONS,
} from '../utils/assessment';

interface AssessmentViewProps {
  currentMember: Member | null;
  isSubmitting: boolean;
  onSubmitAnswers: (answers: Record<number, number>) => Promise<void>;
  onGoToAuth: () => void;
}

export function AssessmentView({
  currentMember,
  isSubmitting,
  onSubmitAnswers,
  onGoToAuth,
}: AssessmentViewProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [missingIds, setMissingIds] = useState<number[]>([]);
  const [submitError, setSubmitError] = useState('');

  const answeredCount = Object.keys(answers).filter(
    (k) => answers[Number(k)] >= 1 && answers[Number(k)] <= 4
  ).length;
  const progressPercent = Math.round((answeredCount / ASSESSMENT_QUESTIONS.length) * 100);

  if (!currentMember) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนเริ่มทำแบบประเมิน
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            ระบบต้องการรหัสสมาชิก (GUEST-XXXX) เพื่อบันทึกคะแนนประเมิน 4 ส่วน แสดงคำแนะนำ และเก็บประวัติรายบุคคลของคุณ
          </p>
          <button
            type="button"
            onClick={onGoToAuth}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            ไปหน้าสมัครสมาชิก / เข้าสู่ระบบ
          </button>
        </div>
      </section>
    );
  }

  const handleSelect = (questionId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setMissingIds((prev) => prev.filter((id) => id !== questionId));
    setSubmitError('');
  };

  const handleReset = () => {
    setAnswers({});
    setMissingIds([]);
    setSubmitError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const missing = findMissingQuestionIds(answers);
    if (missing.length > 0) {
      setMissingIds(missing);
      setSubmitError(
        `กรุณาตอบแบบประเมินให้ครบทั้ง 15 ข้อ (ยังขาดข้อที่ ${missing.join(', ')})`
      );
      const firstEl = document.getElementById(`question-${missing[0]}`);
      firstEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    try {
      await onSubmitAnswers(answers);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกผลการประเมินได้');
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Intro & progress header */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              ผู้ทำแบบประเมิน: <span className="font-mono-num font-semibold text-slate-800">{currentMember.guest_code}</span>
              {currentMember.nickname ? ` · ${currentMember.nickname}` : ''} · เพศ {currentMember.gender} · อายุ{' '}
              <span className="font-mono-num">{currentMember.age}</span> ปี
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              แบบประเมินด้านอารมณ์และความรู้สึก (15 ข้อ)
            </h1>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <span className="text-xs text-slate-500 block">ความคืบหน้า</span>
            <span className="text-lg font-bold font-mono-num text-teal-800">
              {answeredCount} / 15 ข้อ
            </span>
          </div>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-700 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <p className="text-xs text-slate-500">
          คำชี้แจง: โปรดเลือกระดับที่ตรงกับความรู้สึกของท่านมากที่สุดในช่วง 2 สัปดาห์ที่ผ่านมา (1 = ไม่เลย, 2 = บางครั้ง, 3 = บ่อยครั้ง, 4 = เป็นประจำ)
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">ข้อมูลแบบประเมินยังไม่ครบถ้วน</p>
            <p className="text-xs mt-0.5">{submitError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {ASSESSMENT_PARTS.map((partMeta) => {
          const questions = ASSESSMENT_QUESTIONS.filter((q) => q.part === partMeta.part);
          return (
            <div
              key={partMeta.part}
              className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-[#F7F9F8] border-b border-[#E2E8E5] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{partMeta.title}</h2>
                  <p className="text-xs text-slate-500">{partMeta.subtitle}</p>
                </div>
                <span className="text-xs text-slate-500 font-mono-num shrink-0">
                  {partMeta.questionCount} ข้อ · คะแนน {partMeta.minScore}–{partMeta.maxScore}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {questions.map((q) => {
                  const selected = answers[q.id];
                  const isMissing = missingIds.includes(q.id);
                  return (
                    <fieldset
                      key={q.id}
                      id={`question-${q.id}`}
                      className={`p-5 sm:p-6 transition-colors ${isMissing ? 'bg-red-50/50' : ''}`}
                    >
                      <legend className="text-sm sm:text-base font-medium text-slate-900 mb-3 flex flex-wrap items-baseline gap-2">
                        <span className="font-mono-num text-teal-800 font-semibold">ข้อ {q.id}.</span>
                        <span>{q.text}</span>
                        {q.isNegative && (
                          <span className="text-xs text-amber-700 font-normal">
                            (คำถามเชิงลบ · ระบบกลับคะแนนอัตโนมัติ)
                          </span>
                        )}
                      </legend>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {LIKERT_OPTIONS.map((opt) => {
                          const checked = selected === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium cursor-pointer transition-colors min-h-[44px] text-center ${
                                checked
                                  ? 'bg-teal-800 text-white border-teal-800'
                                  : isMissing
                                  ? 'bg-white text-slate-700 border-red-300 hover:border-teal-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-teal-600 hover:bg-teal-50/40'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${q.id}`}
                                value={opt.value}
                                checked={checked}
                                onChange={() => handleSelect(q.id, opt.value)}
                                className="sr-only"
                              />
                              <span>{opt.shortLabel}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>
              ตอบแล้ว <strong className="font-mono-num text-slate-900">{answeredCount}</strong> จาก{' '}
              <strong className="font-mono-num text-slate-900">15</strong> ข้อ
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              ล้างคำตอบ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer min-h-[44px]"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {isSubmitting ? 'กำลังคำนวณและบันทึก...' : 'ส่งแบบประเมินและแปลผล'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
