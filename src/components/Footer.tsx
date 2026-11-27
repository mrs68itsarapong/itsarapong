export function Footer() {
  return (
    <footer className="border-t border-[#E2E8E5] bg-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-600">
        <div className="space-y-1">
          <p className="font-semibold text-slate-800">
            พัฒนาโดย นายอิสระพงษ์ คีรีมังคละ รหัสนักศึกษา <span className="font-mono-num">68208103050</span> และ น.ส.ทัศนีย์ แอเสาะหะมะ รหัสนักศึกษา <span className="font-mono-num">68208103013</span>
          </p>
          <p className="text-slate-500">
            ระบบประเมินด้านอารมณ์และความรู้สึก 15 ข้อ · อ้างอิงแนวทางแบบประเมินสุขภาพจิต กรมสุขภาพจิต (checkin.dmh.go.th)
          </p>
        </div>
        <div className="text-slate-500 shrink-0">
          สายด่วนสุขภาพจิต <span className="font-mono-num font-semibold text-teal-800">1323</span> (24 ชั่วโมง)
        </div>
      </div>
    </footer>
  );
}
