import { useState, FormEvent } from 'react';
import { UserPlus, LogIn, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { GenderOption, Member } from '../types/mentalHealth';
import {
  normalizeGuestCodeInput,
  VALID_GENDERS,
  validateRegistrationInput,
} from '../utils/assessment';

interface AuthViewProps {
  members: Member[];
  isSheetsConnected: boolean;
  isSubmitting: boolean;
  onRegister: (payload: { nickname: string; gender: GenderOption; age: number }) => Promise<Member>;
  onLogin: (guestCode: string) => Promise<Member>;
  onGoToSheets: () => void;
  onStartAssessment: () => void;
}

export function AuthView({
  members,
  isSheetsConnected,
  isSubmitting,
  onRegister,
  onLogin,
  onGoToSheets,
  onStartAssessment,
}: AuthViewProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');

  // Register state
  const [nickname, setNickname] = useState('');
  const [gender, setGender] = useState<string>('');
  const [age, setAge] = useState('');
  const [regErrors, setRegErrors] = useState<{
    nickname?: string;
    gender?: string;
    age?: string;
    form?: string;
  }>({});

  // Login state
  const [guestCodeInput, setGuestCodeInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [newlyRegistered, setNewlyRegistered] = useState<Member | null>(null);

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRegErrors({});
    const validation = validateRegistrationInput({ nickname, gender, age });
    if (!validation.valid || validation.parsedAge === undefined) {
      setRegErrors(validation.errors);
      return;
    }

    try {
      const created = await onRegister({
        nickname: nickname.trim(),
        gender: gender as GenderOption,
        age: validation.parsedAge,
      });
      setNewlyRegistered(created);
      setNickname('');
      setGender('');
      setAge('');
    } catch (err) {
      setRegErrors({
        form: err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสมัครสมาชิก',
      });
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const normalized = normalizeGuestCodeInput(guestCodeInput);
    if (!normalized) {
      setLoginError('กรุณากรอกรหัสสมาชิก (เช่น GUEST-0001)');
      return;
    }
    try {
      await onLogin(normalized);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'ไม่พบรหัสสมาชิกนี้ในระบบ');
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left editorial overview */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-teal-800 tracking-wide">
              ระบบประเมินสุขภาพจิต 15 ข้อ · กรมสุขภาพจิต
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111C19] leading-tight [text-wrap:balance]">
              สำรวจสภาพจิตใจ อารมณ์ และความเข้มแข็งทางใจของคุณ
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              แบบประเมินด้านอารมณ์และความรู้สึก 15 ข้อ ครอบคลุม 4 มิติสำคัญ คำนวณคะแนนและกลับคะแนนข้อเชิงลบอัตโนมัติ พร้อมแปลผล แนะนำแนวทางดูแลตนเอง และบันทึกประวัติรายบุคคล
            </p>

            <div className="pt-2 border-t border-slate-100 space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" aria-hidden="true" />
                <span>ออกรหัสสมาชิกอัตโนมัติ (GUEST-XXXX) เพื่อความเป็นส่วนตัวและเรียกดูประวัติย้อนหลังได้</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  สถานะฐานข้อมูล Google Sheets:{' '}
                  <strong className={isSheetsConnected ? 'text-teal-800' : 'text-slate-800'}>
                    {isSheetsConnected ? 'เชื่อมต่อแล้ว (บันทึกอัตโนมัติ)' : 'โหมดในเครื่อง (เชื่อมต่อ Sheets ได้)'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              สมาชิกในระบบทั้งหมด <span className="font-mono-num font-semibold text-slate-800">{members.length}</span> คน
            </span>
            <button
              type="button"
              onClick={onGoToSheets}
              className="text-xs font-semibold text-teal-800 hover:text-teal-950 underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              ตั้งค่า Google Sheets
            </button>
          </div>
        </div>

        {/* Right auth card */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          {newlyRegistered ? (
            <div className="space-y-6 my-auto">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-teal-800">สมัครสมาชิกสำเร็จ</p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  รหัสสมาชิกของคุณคือ{' '}
                  <span className="font-mono-num text-teal-800">{newlyRegistered.guest_code}</span>
                </h2>
                <p className="text-sm text-slate-600">
                  กรุณาจดจำรหัสสมาชิกนี้ไว้สำหรับเข้าสู่ระบบและเรียกดูประวัติการประเมินในครั้งถัดไป
                </p>
              </div>

              <div className="bg-[#F7F9F8] border border-[#E2E8E5] rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">รหัสสมาชิก</span>
                  <span className="font-mono-num font-semibold text-slate-900 mt-0.5 block">
                    {newlyRegistered.guest_code}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">ชื่อเล่น / นามแฝง</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {newlyRegistered.nickname || 'ไม่ระบุ'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">เพศ</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block">
                    {newlyRegistered.gender}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">อายุ</span>
                  <span className="font-mono-num font-semibold text-slate-900 mt-0.5 block">
                    {newlyRegistered.age} ปี
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartAssessment}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  เริ่มทำแบบประเมิน 15 ข้อ
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Segmented mode switcher */}
              <div
                role="tablist"
                aria-label="เลือกรูปแบบการเข้าใช้งาน"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => setMode('register')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  สมัครสมาชิกใหม่
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => setMode('login')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  เข้าสู่ระบบสมาชิกเดิม
                </button>
              </div>

              {mode === 'register' ? (
                <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">กรอกข้อมูลเบื้องต้นเพื่อสร้างรหัสสมาชิก</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      ระบบจะสร้างรหัสอ้างอิงอัตโนมัติ (เช่น GUEST-0005) และบันทึกข้อมูลลงตาราง member
                    </p>
                  </div>

                  {regErrors.form && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{regErrors.form}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="reg-nickname" className="block text-sm font-medium text-slate-800">
                      ชื่อเล่น หรือ นามแฝง <span className="text-slate-400 font-normal">(ไม่บังคับกรอก)</span>
                    </label>
                    <input
                      id="reg-nickname"
                      type="text"
                      maxLength={50}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="เช่น น้องมิ้นท์ หรือเว้นว่างเพื่อความเป็นส่วนตัว"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-teal-700 focus:border-teal-700"
                    />
                    {regErrors.nickname && (
                      <p className="text-xs text-red-600">{regErrors.nickname}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="reg-gender" className="block text-sm font-medium text-slate-800">
                        เพศ <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="reg-gender"
                        value={gender}
                        onChange={(e) => {
                          setGender(e.target.value);
                          setRegErrors((prev) => ({ ...prev, gender: undefined }));
                        }}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-2 focus:outline-teal-700 focus:border-teal-700"
                      >
                        <option value="">-- เลือกเพศ --</option>
                        {VALID_GENDERS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      {regErrors.gender && (
                        <p className="text-xs text-red-600">{regErrors.gender}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="reg-age" className="block text-sm font-medium text-slate-800">
                        อายุ (ปี) <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-age"
                        type="number"
                        min={5}
                        max={120}
                        inputMode="numeric"
                        value={age}
                        onChange={(e) => {
                          setAge(e.target.value);
                          setRegErrors((prev) => ({ ...prev, age: undefined }));
                        }}
                        placeholder="เช่น 21"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 font-mono-num placeholder:text-slate-400 focus:outline-2 focus:outline-teal-700 focus:border-teal-700"
                      />
                      {regErrors.age && (
                        <p className="text-xs text-red-600">{regErrors.age}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors disabled:opacity-60 cursor-pointer min-h-[44px]"
                  >
                    {isSubmitting ? 'กำลังบันทึกข้อมูล...' : 'สมัครสมาชิกและรับรหัส GUEST'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">เข้าสู่ระบบด้วยรหัสสมาชิก (GUEST Code)</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      ระบบจะตรวจสอบรหัสสมาชิกจากฐานข้อมูลเพื่อดึงประวัติการประเมินของคุณ
                    </p>
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="login-guest-code" className="block text-sm font-medium text-slate-800">
                      รหัสสมาชิก <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="login-guest-code"
                      type="text"
                      value={guestCodeInput}
                      onChange={(e) => {
                        setGuestCodeInput(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="เช่น GUEST-0001"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 font-mono-num uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-2 focus:outline-teal-700 focus:border-teal-700"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors disabled:opacity-60 cursor-pointer min-h-[44px]"
                  >
                    {isSubmitting ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
                  </button>

                  {members.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      <p className="text-xs text-slate-500">รหัสสมาชิกที่มีอยู่ในระบบ (คลิกเพื่อกรอกอัตโนมัติ):</p>
                      <div className="flex flex-wrap gap-2">
                        {members.slice(0, 4).map((m) => (
                          <button
                            key={m.member_id}
                            type="button"
                            onClick={() => {
                              setGuestCodeInput(m.guest_code);
                              setLoginError('');
                            }}
                            className="px-2.5 py-1.5 text-xs font-mono-num bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors cursor-pointer"
                          >
                            {m.guest_code}
                            {m.nickname ? ` (${m.nickname})` : ''}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
