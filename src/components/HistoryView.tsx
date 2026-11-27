import { ClipboardList, Eye, PlusCircle } from 'lucide-react';
import { AssessmentLog, Member, ResultLevel } from '../types/mentalHealth';

interface HistoryViewProps {
  currentMember: Member | null;
  logs: AssessmentLog[];
  onInspectLog: (log: AssessmentLog) => void;
  onStartAssessment: () => void;
  onGoToAuth: () => void;
}

function getLevelTextClass(level: ResultLevel): string {
  if (level === 'ดีกว่าปกติ') return 'text-emerald-800 bg-emerald-50 border-emerald-200';
  if (level === 'ปกติ') return 'text-sky-800 bg-sky-50 border-sky-200';
  return 'text-amber-800 bg-amber-50 border-amber-200';
}

export function HistoryView({
  currentMember,
  logs,
  onInspectLog,
  onStartAssessment,
  onGoToAuth,
}: HistoryViewProps) {
  if (!currentMember) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            เข้าสู่ระบบเพื่อเรียกดูประวัติการประเมินรายบุคคล
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            กรุณากรอกรหัสสมาชิก (เช่น GUEST-0001) หรือสมัครสมาชิกใหม่เพื่อดูประวัติคะแนนย้อนหลังของคุณ
          </p>
          <button
            type="button"
            onClick={onGoToAuth}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            เข้าสู่ระบบ / สมัครสมาชิก
          </button>
        </div>
      </section>
    );
  }

  const memberLogs = logs
    .filter((l) => l.member_id === currentMember.member_id)
    .sort((a, b) => b.assessed_at.localeCompare(a.assessed_at));

  const chronological = [...memberLogs].reverse();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Member Header */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            ประวัติการประเมินรายบุคคล ·{' '}
            <span className="font-mono-num font-semibold text-slate-800">
              {currentMember.guest_code}
            </span>
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {currentMember.nickname || 'ผู้ใช้งานแบบไม่ระบุชื่อ'}
          </h1>
          <p className="text-xs text-slate-600">
            เพศ {currentMember.gender} · อายุ <span className="font-mono-num">{currentMember.age}</span> ปี · ประเมินทั้งหมด{' '}
            <span className="font-mono-num font-semibold text-teal-800">{memberLogs.length}</span> ครั้ง
          </p>
        </div>

        <button
          type="button"
          onClick={onStartAssessment}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          ทำแบบประเมินใหม่
        </button>
      </div>

      {memberLogs.length === 0 ? (
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-10 text-center space-y-4">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">ยังไม่มีประวัติการประเมิน</h2>
            <p className="text-sm text-slate-600">
              คุณยังไม่ได้ทำแบบประเมินด้านอารมณ์และความรู้สึก 15 ข้อ เริ่มต้นทำแบบประเมินครั้งแรกได้เลย
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAssessment}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
          >
            เริ่มทำแบบประเมินครั้งแรก
          </button>
        </div>
      ) : (
        <>
          {/* Trend Chart */}
          {chronological.length >= 2 && (
            <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-slate-900">แนวโน้มคะแนนสุขภาพจิตรายบุคคล</h2>
                <span className="text-xs text-slate-500 font-mono-num">คะแนนเต็ม 60</span>
              </div>
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 640 180"
                  className="w-full min-w-[420px] h-44"
                  role="img"
                  aria-label="กราฟแนวโน้มคะแนนสุขภาพจิต"
                >
                  {/* Reference thresholds */}
                  {[15, 30, 44, 51, 60].map((val) => {
                    const y = 150 - ((val - 15) / 45) * 120;
                    return (
                      <g key={val}>
                        <line
                          x1="40"
                          y1={y}
                          x2="610"
                          y2={y}
                          stroke={val === 44 || val === 51 ? '#CBD5E1' : '#F1F5F9'}
                          strokeDasharray={val === 44 || val === 51 ? '4 4' : undefined}
                        />
                        <text x="10" y={y + 4} fontSize="10" fill="#64748B" fontFamily="monospace">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Line path */}
                  <polyline
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={chronological
                      .map((l, idx) => {
                        const x =
                          chronological.length === 1
                            ? 320
                            : 55 + (idx / (chronological.length - 1)) * 535;
                        const y = 150 - ((l.total_score - 15) / 45) * 120;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {/* Points */}
                  {chronological.map((l, idx) => {
                    const x =
                      chronological.length === 1
                        ? 320
                        : 55 + (idx / (chronological.length - 1)) * 535;
                    const y = 150 - ((l.total_score - 15) / 45) * 120;
                    return (
                      <g key={l.log_id}>
                        <circle cx={x} cy={y} r="5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="600"
                          fill="#0F172A"
                          fontFamily="monospace"
                        >
                          {l.total_score}
                        </text>
                        <text
                          x={x}
                          y="170"
                          textAnchor="middle"
                          fontSize="10"
                          fill="#64748B"
                          fontFamily="monospace"
                        >
                          ครั้งที่ {idx + 1}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* History Table */}
          <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">รายการบันทึกการประเมิน</h2>
              <span className="text-xs text-slate-500 font-mono-num">
                ทั้งหมด {memberLogs.length} รายการ
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F7F9F8] border-b border-[#E2E8E5] text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">รหัส (Log)</th>
                    <th className="py-3 px-4">วันที่และเวลา</th>
                    <th className="py-3 px-4 text-right">ส่วนที่ 1</th>
                    <th className="py-3 px-4 text-right">ส่วนที่ 2</th>
                    <th className="py-3 px-4 text-right">ส่วนที่ 3</th>
                    <th className="py-3 px-4 text-right">ส่วนที่ 4</th>
                    <th className="py-3 px-4 text-right">คะแนนรวม</th>
                    <th className="py-3 px-4">ผลการแปล</th>
                    <th className="py-3 px-4 text-right">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {memberLogs.map((log) => (
                    <tr key={log.log_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono-num text-xs text-slate-500">
                        #{log.log_id}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs text-slate-700 whitespace-nowrap">
                        {log.assessed_at}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {log.part1_score}/20
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {log.part2_score}/8
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {log.part3_score}/12
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {log.part4_score}/20
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-slate-900">
                        {log.total_score}/60
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${getLevelTextClass(
                            log.result_level
                          )}`}
                        >
                          {log.result_level}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectLog(log)}
                          className="px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-50 rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          ดูผลและคำแนะนำ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
