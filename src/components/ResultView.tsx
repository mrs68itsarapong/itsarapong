import {
  CheckCircle2,
  PhoneCall,
  History,
  BarChart3,
  RotateCcw,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { AssessmentLog, Member } from '../types/mentalHealth';
import { ASSESSMENT_PARTS, getResultRecommendation } from '../utils/assessment';

interface ResultViewProps {
  log: AssessmentLog;
  member: Member | null;
  savedToSheets: boolean;
  sheetsSyncNotice?: string;
  onRetake: () => void;
  onViewHistory: () => void;
  onViewDashboard: () => void;
}

export function ResultView({
  log,
  member,
  savedToSheets,
  sheetsSyncNotice,
  onRetake,
  onViewHistory,
  onViewDashboard,
}: ResultViewProps) {
  const rec = getResultRecommendation(log);

  const partRows = [
    { meta: ASSESSMENT_PARTS[0], score: log.part1_score },
    { meta: ASSESSMENT_PARTS[1], score: log.part2_score },
    { meta: ASSESSMENT_PARTS[2], score: log.part3_score },
    { meta: ASSESSMENT_PARTS[3], score: log.part4_score },
  ];

  // Gauge SVG math
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, log.total_score / 60));
  const strokeDashoffset = circumference * (1 - pct);

  const toneStyles =
    log.result_level === 'ดีกว่าปกติ'
      ? {
          stroke: '#15803D',
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          text: 'text-emerald-900',
          bar: 'bg-emerald-600',
        }
      : log.result_level === 'ปกติ'
      ? {
          stroke: '#0284C7',
          bg: 'bg-sky-50',
          border: 'border-sky-200',
          text: 'text-sky-900',
          bar: 'bg-sky-600',
        }
      : {
          stroke: '#D97706',
          bg: 'bg-amber-50',
          border: 'border-amber-200',
          text: 'text-amber-900',
          bar: 'bg-amber-600',
        };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top visual score & emoji result */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* SVG radial gauge */}
          <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
            <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#E2E8E5"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={toneStyles.stroke}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl leading-none mb-1" role="img" aria-label={rec.level}>
                {rec.emoji}
              </span>
              <span className="text-2xl font-bold font-mono-num text-slate-900">
                {log.total_score}
                <span className="text-sm font-normal text-slate-500">/60</span>
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3 text-center md:text-left">
            <div className="text-xs text-slate-500 flex flex-wrap items-center justify-center md:justify-start gap-2">
              {member && (
                <>
                  <span className="font-mono-num font-semibold text-slate-800">{member.guest_code}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>บันทึกเมื่อ {log.assessed_at}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-teal-800">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {savedToSheets ? 'บันทึกเข้า Google Sheets แล้ว' : 'บันทึกประวัติในระบบแล้ว'}
              </span>
            </div>

            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-sm font-semibold ${toneStyles.bg} ${toneStyles.border} ${toneStyles.text}`}>
              <span>ผลการแปลระดับสุขภาพจิต:</span>
              <span>{log.result_level}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 [text-wrap:balance]">
              {rec.headline}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{rec.summary}</p>

            {sheetsSyncNotice && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {sheetsSyncNotice}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4-part score breakdown + recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">คะแนนรายด้าน (4 ส่วน)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              รวมคะแนนจากแบบประเมิน 15 ข้อ (กลับคะแนนข้อ 3–4 แล้ว)
            </p>
          </div>

          <div className="space-y-4">
            {partRows.map(({ meta, score }) => {
              const ratio = Math.round((score / meta.maxScore) * 100);
              return (
                <div key={meta.part} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800">{meta.title}</span>
                    <span className="font-mono-num font-semibold text-slate-900 shrink-0">
                      {score} / {meta.maxScore}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${toneStyles.bar}`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <p>เกณฑ์การแปลผลคะแนนรวม (เต็ม 60 คะแนน):</p>
            <p className="font-mono-num">
              0–43 = ต่ำกว่าปกติ · 44–50 = ปกติ · 51–60 = ดีกว่าปกติ
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">คำแนะนำในการดูแลสุขภาพจิต</h2>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700">
              {rec.adviceList.map((advice, i) => (
                <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="font-mono-num text-xs font-semibold text-teal-800 mt-1 shrink-0">
                    0{i + 1}.
                  </span>
                  <span>{advice}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-slate-100 space-y-1.5">
              <p className="text-xs font-semibold text-slate-800">{rec.weakestPartTitle}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{rec.weakestPartAdvice}</p>
            </div>

            {rec.showHelpline && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-xs text-amber-900">
                  <p className="font-semibold flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                    สายด่วนสุขภาพจิต กรมสุขภาพจิต โทร 1323 (ฟรี ตลอด 24 ชั่วโมง)
                  </p>
                  <p>
                    หากรู้สึกเครียดมากหรือต้องการผู้รับฟัง สามารถติดต่อขอรับคำปรึกษาจากผู้เชี่ยวชาญได้ทันที
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onViewHistory}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" aria-hidden="true" />
              ดูประวัติรายบุคคล
            </button>
            <button
              type="button"
              onClick={onViewDashboard}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              แดชบอร์ดสถิติ
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="px-4 py-2 text-sm font-medium text-teal-800 hover:bg-teal-50 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              ทำแบบประเมินอีกครั้ง
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
