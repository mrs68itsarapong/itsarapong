import { useMemo, useState } from 'react';
import { Search, Users, ClipboardCheck, Activity, TrendingUp } from 'lucide-react';
import { AssessmentLog, Member, ResultLevel } from '../types/mentalHealth';
import { computeDashboardStats } from '../utils/assessment';

interface DashboardViewProps {
  members: Member[];
  logs: AssessmentLog[];
}

export function DashboardView({ members, logs }: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | ResultLevel>('all');

  const stats = useMemo(() => computeDashboardStats(members, logs), [members, logs]);

  const memberMap = useMemo(() => {
    const map = new Map<number, Member>();
    for (const m of members) {
      map.set(m.member_id, m);
    }
    return map;
  }, [members]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...logs]
      .sort((a, b) => b.assessed_at.localeCompare(a.assessed_at))
      .filter((log) => {
        if (levelFilter !== 'all' && log.result_level !== levelFilter) return false;
        if (!q) return true;
        const member = memberMap.get(log.member_id);
        const guest = member?.guest_code.toLowerCase() || '';
        const nick = (member?.nickname || '').toLowerCase();
        return guest.includes(q) || nick.includes(q);
      });
  }, [logs, levelFilter, searchQuery, memberMap]);

  const normalOrAbovePct =
    stats.totalAssessments > 0
      ? Math.round(
          ((stats.levelCounts['ปกติ'] + stats.levelCounts['ดีกว่าปกติ']) /
            stats.totalAssessments) *
            100
        )
      : 0;

  const levelRows: { level: ResultLevel; count: number; color: string; desc: string }[] = [
    {
      level: 'ดีกว่าปกติ',
      count: stats.levelCounts['ดีกว่าปกติ'],
      color: 'bg-emerald-600',
      desc: '51–60 คะแนน',
    },
    {
      level: 'ปกติ',
      count: stats.levelCounts['ปกติ'],
      color: 'bg-sky-600',
      desc: '44–50 คะแนน',
    },
    {
      level: 'ต่ำกว่าปกติ',
      count: stats.levelCounts['ต่ำกว่าปกติ'],
      color: 'bg-amber-600',
      desc: '0–43 คะแนน',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500">ภาพรวมข้อมูลจากตาราง member และ ASSESSMENT_LOG</p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            แดชบอร์ดสถิติการเข้าประเมินสุขภาพจิต
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          อัปเดตล่าสุดจากข้อมูลในระบบ · <span className="font-mono-num">{stats.totalAssessments}</span> รายการ
        </p>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">จำนวนสมาชิกทั้งหมด</span>
            <Users className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900">
            {stats.totalMembers} <span className="text-xs font-normal text-slate-500">คน</span>
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">จำนวนการประเมินทั้งหมด</span>
            <ClipboardCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900">
            {stats.totalAssessments} <span className="text-xs font-normal text-slate-500">ครั้ง</span>
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">คะแนนเฉลี่ยรวม</span>
            <Activity className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900">
            {stats.averageTotalScore}
            <span className="text-xs font-normal text-slate-500"> / 60</span>
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">สุขภาพจิตปกติขึ้นไป</span>
            <TrendingUp className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900">
            {normalOrAbovePct}%
            <span className="text-xs font-normal text-slate-500"> ของทั้งหมด</span>
          </p>
        </div>
      </div>

      {/* Distribution & Dimension Averages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">สัดส่วนผลการแปลระดับสุขภาพจิต</h2>
            <p className="text-xs text-slate-500 mt-0.5">จำแนกตามเกณฑ์คะแนนรวม 3 ระดับ</p>
          </div>

          <div className="space-y-4">
            {levelRows.map((row) => {
              const pct =
                stats.totalAssessments > 0
                  ? Math.round((row.count / stats.totalAssessments) * 100)
                  : 0;
              return (
                <div key={row.level} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-800">
                      {row.level} <span className="text-slate-400 font-mono-num">({row.desc})</span>
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {row.count} ครั้ง ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">สมาชิกแยกตามเพศ</h3>
              <ul className="space-y-1 text-xs text-slate-600">
                {stats.genderBreakdown.map((g) => (
                  <li key={g.gender} className="flex justify-between">
                    <span>{g.gender}</span>
                    <span className="font-mono-num font-semibold text-slate-900">{g.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">สมาชิกแยกตามช่วงวัย</h3>
              <ul className="space-y-1 text-xs text-slate-600">
                {stats.ageGroupBreakdown.map((ag) => (
                  <li key={ag.group} className="flex justify-between">
                    <span>{ag.group}</span>
                    <span className="font-mono-num font-semibold text-slate-900">{ag.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">คะแนนเฉลี่ยแยกตามองค์ประกอบ 4 ด้าน</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              เปรียบเทียบคะแนนเฉลี่ยเทียบกับคะแนนเต็มของแต่ละส่วน
            </p>
          </div>

          <div className="space-y-4">
            {stats.partAverages.map((part) => (
              <div key={part.part} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800">
                    ส่วนที่ {part.part}: {part.label}
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900 shrink-0">
                    {part.average} / {part.max} ({part.percentage}%)
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full transition-all duration-300"
                    style={{ width: `${part.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-700 mb-3">คะแนนเฉลี่ยตามช่วงวัย</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {stats.ageGroupBreakdown.map((ag) => (
                <div key={ag.group} className="pt-2 sm:pt-0 sm:pl-4 first:pl-0 space-y-0.5">
                  <span className="text-xs text-slate-500 block">{ag.group}</span>
                  <span className="text-sm font-bold font-mono-num text-slate-900 block">
                    {ag.avgScore > 0 ? `${ag.avgScore}/60` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filterable Assessment Log Table */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E2E8E5] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">ตารางประวัติการประเมินล่าสุด (ASSESSMENT_LOG)</h2>
            <p className="text-xs text-slate-500">ค้นหาตามรหัสสมาชิกหรือชื่อเล่น และกรองตามระดับผลลัพธ์</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="ค้นหารหัสสมาชิกหรือชื่อเล่น"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหา GUEST-XXXX หรือชื่อเล่น..."
                className="pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 w-full sm:w-56 focus:outline-2 focus:outline-teal-700"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {(['all', 'ดีกว่าปกติ', 'ปกติ', 'ต่ำกว่าปกติ'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    levelFilter === lvl
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl === 'all' ? 'ทั้งหมด' : lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-[#E2E8E5] text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">สมาชิก</th>
                <th className="py-3 px-4">เพศ / อายุ</th>
                <th className="py-3 px-4">วันเวลาที่ประเมิน</th>
                <th className="py-3 px-4 text-right">ส่วน 1</th>
                <th className="py-3 px-4 text-right">ส่วน 2</th>
                <th className="py-3 px-4 text-right">ส่วน 3</th>
                <th className="py-3 px-4 text-right">ส่วน 4</th>
                <th className="py-3 px-4 text-right">รวม</th>
                <th className="py-3 px-4">ผลการแปล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-slate-500">
                    ไม่พบรายการประเมินที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const m = memberMap.get(log.member_id);
                  return (
                    <tr key={log.log_id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 text-xs">
                        <span className="font-mono-num font-semibold text-slate-900">
                          {m?.guest_code || `ID-${log.member_id}`}
                        </span>
                        {m?.nickname ? (
                          <span className="text-slate-500 ml-1.5">· {m.nickname}</span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {m ? `${m.gender} · ${m.age} ปี` : '—'}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                        {log.assessed_at}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-xs text-slate-700">
                        {log.part1_score}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-xs text-slate-700">
                        {log.part2_score}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-xs text-slate-700">
                        {log.part3_score}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-xs text-slate-700">
                        {log.part4_score}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-slate-900">
                        {log.total_score}/60
                      </td>
                      <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                        <span
                          className={
                            log.result_level === 'ดีกว่าปกติ'
                              ? 'text-emerald-700'
                              : log.result_level === 'ปกติ'
                              ? 'text-sky-700'
                              : 'text-amber-700'
                          }
                        >
                          {log.result_level}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
