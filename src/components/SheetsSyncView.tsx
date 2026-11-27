import { useState, FormEvent } from 'react';
import { User } from 'firebase/auth';
import {
  FileSpreadsheet,
  RefreshCw,
  UploadCloud,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Plus,
} from 'lucide-react';
import { SpreadsheetMetadata, extractSpreadsheetId } from '../services/sheetsApi';

interface SheetsSyncViewProps {
  googleUser: User | null;
  hasAccessToken: boolean;
  spreadsheetId: string;
  spreadsheetMeta: SpreadsheetMetadata | null;
  localMemberCount: number;
  localLogCount: number;
  isBusy: boolean;
  statusMessage: string;
  errorMessage: string;
  onGoogleSignIn: () => Promise<void>;
  onGoogleLogout: () => Promise<void>;
  onCreateSpreadsheet: () => Promise<void>;
  onConnectSpreadsheetId: (id: string) => Promise<void>;
  onPullFromSheets: () => Promise<void>;
  onRequestPushToSheets: () => void;
}

export function SheetsSyncView({
  googleUser,
  hasAccessToken,
  spreadsheetId,
  spreadsheetMeta,
  localMemberCount,
  localLogCount,
  isBusy,
  statusMessage,
  errorMessage,
  onGoogleSignIn,
  onGoogleLogout,
  onCreateSpreadsheet,
  onConnectSpreadsheetId,
  onPullFromSheets,
  onRequestPushToSheets,
}: SheetsSyncViewProps) {
  const [sheetInput, setSheetInput] = useState(spreadsheetId);
  const [inputError, setInputError] = useState('');

  const handleConnectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInputError('');
    try {
      const parsed = extractSpreadsheetId(sheetInput);
      await onConnectSpreadsheetId(parsed);
    } catch (err) {
      setInputError(err instanceof Error ? err.message : 'รูปแบบ Spreadsheet ID ไม่ถูกต้อง');
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-teal-800">
              <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
              <span className="text-xs font-semibold">Google Sheets Database Integration</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              เชื่อมต่อและบันทึกข้อมูลลง Google Sheets
            </h1>
            <p className="text-sm text-slate-600">
              ซิงค์ข้อมูลตาราง <code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">member</code> และ{' '}
              <code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">ASSESSMENT_LOG</code> แบบ 1:N กับ Google Sheets จริง
            </p>
          </div>

          {hasAccessToken && googleUser ? (
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-900">
                  {googleUser.displayName || 'บัญชี Google'}
                </p>
                <p className="text-xs text-slate-500">{googleUser.email}</p>
              </div>
              <button
                type="button"
                onClick={onGoogleLogout}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                ออกจาก Google
              </button>
            </div>
          ) : null}
        </div>

        {statusMessage && (
          <div
            role="status"
            className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!hasAccessToken ? (
          <div className="pt-2 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              ขั้นตอนที่ 1: ลงชื่อเข้าใช้ด้วย Google เพื่ออนุญาตการเชื่อมต่อ Google Sheets
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              เมื่อลงชื่อเข้าใช้แล้ว คุณสามารถสร้างไฟล์ Google Sheet ใหม่ที่มีโครงสร้างตาราง{' '}
              <strong>member</strong> และ <strong>ASSESSMENT_LOG</strong> อัตโนมัติ หรือเชื่อมต่อไปยังไฟล์ Google Sheet ที่มีอยู่แล้วได้ทันที
            </p>
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={isBusy}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    ></path>
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    ></path>
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    ></path>
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    ></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                  </svg>
                </div>
                <span className="gsi-material-button-contents">Sign in with Google</span>
              </div>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Step 2: Create or link spreadsheet */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#F7F9F8] border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-slate-900">
                    ทางเลือกที่ 1: สร้าง Google Sheet ใหม่พร้อมตารางอัตโนมัติ
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ระบบจะสร้างไฟล์สเปรดชีตใหม่ใน Google Drive ของคุณ พร้อมแท็บ{' '}
                    <strong>member</strong> และ <strong>ASSESSMENT_LOG</strong> และหัวคอลัมน์ตามฐานข้อมูลที่ออกแบบไว้
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCreateSpreadsheet}
                  disabled={isBusy}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  {isBusy ? 'กำลังสร้างไฟล์...' : 'สร้าง Google Sheet อัตโนมัติ'}
                </button>
              </div>

              <form
                onSubmit={handleConnectSubmit}
                className="bg-[#F7F9F8] border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <label
                    htmlFor="spreadsheet-id-input"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    ทางเลือกที่ 2: เชื่อมต่อ Google Sheet ที่มีอยู่แล้ว
                  </label>
                  <input
                    id="spreadsheet-id-input"
                    type="text"
                    value={sheetInput}
                    onChange={(e) => {
                      setSheetInput(e.target.value);
                      setInputError('');
                    }}
                    placeholder="วางลิงก์ Google Sheets หรือ Spreadsheet ID"
                    className="w-full px-3 py-2 text-xs font-mono-num border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-2 focus:outline-teal-700"
                  />
                  {inputError && <p className="text-xs text-red-600">{inputError}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  ตรวจสอบและเชื่อมต่อ Sheet นี้
                </button>
              </form>
            </div>

            {/* Active spreadsheet summary & sync actions */}
            {spreadsheetMeta && (
              <div className="border border-[#E2E8E5] rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-teal-800 font-semibold">เชื่อมต่อไฟล์ Google Sheets แล้ว</p>
                    <h3 className="text-base font-bold text-slate-900">{spreadsheetMeta.title}</h3>
                    <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                      ID: {spreadsheetMeta.spreadsheetId} · แท็บในไฟล์:{' '}
                      {spreadsheetMeta.sheetTitles.join(', ')}
                    </p>
                  </div>

                  <a
                    href={spreadsheetMeta.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    เปิดดูใน Google Sheets
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onPullFromSheets}
                    disabled={isBusy}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    ดึงข้อมูลล่าสุดจาก Google Sheets
                  </button>

                  <button
                    type="button"
                    onClick={onRequestPushToSheets}
                    disabled={isBusy}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                    ซิงค์ข้อมูลในเครื่องขึ้น Google Sheets ({localMemberCount} สมาชิก, {localLogCount} ประวัติ)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Schema specification reference from student PDF */}
      <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            โครงสร้างฐานข้อมูลสัมพันธ์ (Relational Schema 1 : N)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ออกแบบตามใบงานวิเคราะห์และออกแบบระบบ: สมาชิก 1 คน (member) มีประวัติการประเมินได้หลายครั้ง (ASSESSMENT_LOG)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 text-xs">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">ตารางที่ 1: member</h3>
            <p className="font-mono-num text-slate-600 leading-relaxed">
              member_id (PK) · guest_code (Unique) · nickname · gender · age · assess_count · created_at
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">ตารางที่ 2: ASSESSMENT_LOG</h3>
            <p className="font-mono-num text-slate-600 leading-relaxed">
              log_id (PK) · member_id (FK) · part1_score · part2_score · part3_score · part4_score · total_score · result_level · assessed_at
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
