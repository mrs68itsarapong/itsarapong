import { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { Header, AppView } from './components/Header';
import { Footer } from './components/Footer';
import { AuthView } from './components/AuthView';
import { AssessmentView } from './components/AssessmentView';
import { ResultView } from './components/ResultView';
import { HistoryView } from './components/HistoryView';
import { DashboardView } from './components/DashboardView';
import { SheetsSyncView } from './components/SheetsSyncView';
import { ConfirmModal } from './components/ConfirmModal';
import { AssessmentLog, GenderOption, Member } from './types/mentalHealth';
import { calculateAssessmentScores, normalizeGuestCodeInput } from './utils/assessment';
import {
  createNextAssessmentLog,
  createNextMember,
  loadActiveMemberId,
  loadSpreadsheetId,
  loadStoredLogs,
  loadStoredMembers,
  saveActiveMemberId,
  saveSpreadsheetId,
  saveStoredLogs,
  saveStoredMembers,
} from './utils/storage';
import { getAccessToken, googleSignIn, initAuth, logoutGoogle } from './services/googleAuth';
import {
  SpreadsheetMetadata,
  appendAssessmentLogToSheet,
  appendMemberToSheet,
  createMentalHealthSpreadsheet,
  ensureSchemaTabs,
  fetchAllFromSheets,
  inspectSpreadsheet,
  syncLocalRecordsToSheets,
  updateMemberAssessCountInSheet,
} from './services/sheetsApi';

interface PendingConfirmAction {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  action: () => Promise<void>;
}

export default function App() {
  const [members, setMembers] = useState<Member[]>(() => loadStoredMembers());
  const [logs, setLogs] = useState<AssessmentLog[]>(() => loadStoredLogs());
  const [activeMemberId, setActiveMemberId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const initialMembers = loadStoredMembers();
      return initialMembers[0]?.member_id ?? null;
    }
    return loadActiveMemberId();
  });

  const [activeView, setActiveView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'assessment';
    return loadActiveMemberId() ? 'assessment' : 'auth';
  });

  const [latestResultLog, setLatestResultLog] = useState<AssessmentLog | null>(null);
  const [savedToSheets, setSavedToSheets] = useState(false);
  const [sheetsSyncNotice, setSheetsSyncNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Google Sheets OAuth state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasAccessToken, setHasAccessToken] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => loadSpreadsheetId());
  const [spreadsheetMeta, setSpreadsheetMeta] = useState<SpreadsheetMetadata | null>(null);
  const [sheetsBusy, setSheetsBusy] = useState(false);
  const [sheetsStatusMsg, setSheetsStatusMsg] = useState('');
  const [sheetsErrorMsg, setSheetsErrorMsg] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(null);

  const currentMember = useMemo(
    () => members.find((m) => m.member_id === activeMemberId) ?? null,
    [members, activeMemberId]
  );

  // Persist members, logs, activeMemberId, spreadsheetId locally
  useEffect(() => {
    saveStoredMembers(members);
  }, [members]);

  useEffect(() => {
    saveStoredLogs(logs);
  }, [logs]);

  useEffect(() => {
    saveActiveMemberId(activeMemberId);
  }, [activeMemberId]);

  useEffect(() => {
    saveSpreadsheetId(spreadsheetId);
  }, [spreadsheetId]);

  // Monitor Firebase Auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleUser(user);
        setHasAccessToken(Boolean(getAccessToken()));
      },
      () => {
        setGoogleUser(null);
        setHasAccessToken(false);
        setSpreadsheetMeta(null);
      }
    );
    return unsubscribe;
  }, []);

  const isSheetsConnected = Boolean(hasAccessToken && spreadsheetMeta);

  // Member Registration
  const handleRegister = async (payload: {
    nickname: string;
    gender: GenderOption;
    age: number;
  }): Promise<Member> => {
    setIsSubmitting(true);
    try {
      let baseMembers = members;
      const token = getAccessToken();
      if (token && spreadsheetMeta) {
        const remote = await fetchAllFromSheets(token, spreadsheetMeta.spreadsheetId);
        if (remote.members.length > 0) {
          baseMembers = remote.members;
        }
      }

      const newMember = createNextMember(baseMembers, payload);

      if (token && spreadsheetMeta) {
        await appendMemberToSheet(token, spreadsheetMeta.spreadsheetId, newMember);
      }

      const updatedMembers = [...baseMembers, newMember];
      setMembers(updatedMembers);
      setActiveMemberId(newMember.member_id);
      return newMember;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Member Login & Verification
  const handleLogin = async (rawCode: string): Promise<Member> => {
    setIsSubmitting(true);
    try {
      const code = normalizeGuestCodeInput(rawCode);
      let sourceMembers = members;
      let sourceLogs = logs;

      const token = getAccessToken();
      if (token && spreadsheetMeta) {
        const remote = await fetchAllFromSheets(token, spreadsheetMeta.spreadsheetId);
        if (remote.members.length > 0) {
          sourceMembers = remote.members;
          sourceLogs = remote.logs;
          setMembers(remote.members);
          setLogs(remote.logs);
        }
      }

      const matched = sourceMembers.find((m) => normalizeGuestCodeInput(m.guest_code) === code);
      if (!matched) {
        throw new Error(
          `ไม่พบรหัสสมาชิก "${code}" ในระบบ กรุณาตรวจสอบรหัสอีกครั้งหรือสมัครสมาชิกใหม่`
        );
      }

      setActiveMemberId(matched.member_id);
      setActiveView('assessment');
      return matched;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogoutMember = () => {
    setActiveMemberId(null);
    setLatestResultLog(null);
    setActiveView('auth');
  };

  // Submit 15-item Assessment
  const handleSubmitAnswers = async (answers: Record<number, number>): Promise<void> => {
    if (!currentMember) {
      throw new Error('กรุณาเข้าสู่ระบบก่อนส่งแบบประเมิน');
    }

    setIsSubmitting(true);
    setSheetsSyncNotice('');
    setSavedToSheets(false);

    try {
      const scores = calculateAssessmentScores(answers);
      const newLog = createNextAssessmentLog(logs, currentMember.member_id, scores);
      const nextCount = currentMember.assess_count + 1;

      const updatedMembers = members.map((m) =>
        m.member_id === currentMember.member_id ? { ...m, assess_count: nextCount } : m
      );
      const updatedLogs = [...logs, newLog];

      setMembers(updatedMembers);
      setLogs(updatedLogs);
      setLatestResultLog(newLog);

      const token = getAccessToken();
      if (token && spreadsheetMeta) {
        try {
          await appendAssessmentLogToSheet(token, spreadsheetMeta.spreadsheetId, newLog);
          await updateMemberAssessCountInSheet(
            token,
            spreadsheetMeta.spreadsheetId,
            currentMember.member_id,
            nextCount
          );
          setSavedToSheets(true);
        } catch (sheetErr) {
          setSheetsSyncNotice(
            sheetErr instanceof Error
              ? `บันทึกประวัติในเครื่องสำเร็จ แต่ไม่สามารถซิงค์เข้า Google Sheets ได้ (${sheetErr.message})`
              : 'บันทึกประวัติในเครื่องสำเร็จ แต่ไม่สามารถซิงค์เข้า Google Sheets ได้'
          );
        }
      }

      setActiveView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Sign-In & Sheets Management
  const handleGoogleSignIn = async () => {
    setSheetsBusy(true);
    setSheetsErrorMsg('');
    setSheetsStatusMsg('');
    try {
      const { user, accessToken } = await googleSignIn();
      setGoogleUser(user);
      setHasAccessToken(true);
      setSheetsStatusMsg(`ลงชื่อเข้าใช้ Google สำเร็จ (${user.email})`);

      if (spreadsheetId) {
        try {
          const meta = await inspectSpreadsheet(accessToken, spreadsheetId);
          setSpreadsheetMeta(meta);
          if (meta.hasMemberTab && meta.hasLogTab) {
            const remote = await fetchAllFromSheets(accessToken, meta.spreadsheetId);
            if (remote.members.length > 0 || remote.logs.length > 0) {
              setMembers(remote.members);
              setLogs(remote.logs);
            }
          }
        } catch {
          setSpreadsheetMeta(null);
        }
      }
    } catch (err) {
      setSheetsErrorMsg(
        err instanceof Error ? err.message : 'ไม่สามารถลงชื่อเข้าใช้ Google ได้'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setHasAccessToken(false);
    setSpreadsheetMeta(null);
    setSheetsStatusMsg('ออกจากบัญชี Google เรียบร้อยแล้ว');
  };

  const handleCreateSpreadsheet = async () => {
    const token = getAccessToken();
    if (!token) {
      setSheetsErrorMsg('กรุณาลงชื่อเข้าใช้ Google ใหม่อีกครั้ง');
      return;
    }
    setSheetsBusy(true);
    setSheetsErrorMsg('');
    setSheetsStatusMsg('');
    try {
      const meta = await createMentalHealthSpreadsheet(token);
      setSpreadsheetId(meta.spreadsheetId);
      setSpreadsheetMeta(meta);
      setSheetsStatusMsg(`สร้างไฟล์ "${meta.title}" พร้อมตาราง member และ ASSESSMENT_LOG สำเร็จแล้ว`);
    } catch (err) {
      setSheetsErrorMsg(
        err instanceof Error ? err.message : 'ไม่สามารถสร้าง Google Sheet ได้'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleConnectSpreadsheetId = async (id: string) => {
    const token = getAccessToken();
    if (!token) {
      setSheetsErrorMsg('กรุณาลงชื่อเข้าใช้ Google ใหม่อีกครั้ง');
      return;
    }
    setSheetsBusy(true);
    setSheetsErrorMsg('');
    setSheetsStatusMsg('');
    try {
      const meta = await inspectSpreadsheet(token, id);
      if (!meta.hasMemberTab || !meta.hasLogTab) {
        setPendingConfirm({
          title: 'ยืนยันการเตรียมโครงสร้างตารางใน Google Sheet',
          description: `ไฟล์ "${meta.title}" ยังไม่มีแท็บ member หรือ ASSESSMENT_LOG ครบถ้วน คุณต้องการให้ระบบสร้างแท็บและหัวคอลัมน์ที่ขาดให้โดยอัตโนมัติหรือไม่?`,
          details: [
            !meta.hasMemberTab ? 'สร้างแท็บใหม่ชื่อ "member" พร้อมหัวคอลัมน์ 7 ช่อง' : 'พบแท็บ "member" แล้ว',
            !meta.hasLogTab
              ? 'สร้างแท็บใหม่ชื่อ "ASSESSMENT_LOG" พร้อมหัวคอลัมน์ 9 ช่อง'
              : 'พบแท็บ "ASSESSMENT_LOG" แล้ว',
          ],
          confirmLabel: 'สร้างแท็บและเชื่อมต่อ',
          action: async () => {
            const prepared = await ensureSchemaTabs(token, id);
            setSpreadsheetId(prepared.spreadsheetId);
            setSpreadsheetMeta(prepared);
            setSheetsStatusMsg(`เตรียมโครงสร้างตารางและเชื่อมต่อ "${prepared.title}" สำเร็จ`);
          },
        });
      } else {
        setSpreadsheetId(meta.spreadsheetId);
        setSpreadsheetMeta(meta);
        const remote = await fetchAllFromSheets(token, meta.spreadsheetId);
        if (remote.members.length > 0 || remote.logs.length > 0) {
          setMembers(remote.members);
          setLogs(remote.logs);
        }
        setSheetsStatusMsg(
          `เชื่อมต่อ "${meta.title}" และโหลดข้อมูล (${remote.members.length} สมาชิก, ${remote.logs.length} ประวัติ) สำเร็จ`
        );
      }
    } catch (err) {
      setSheetsErrorMsg(
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ Google Sheet ได้'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  const handlePullFromSheets = async () => {
    const token = getAccessToken();
    if (!token || !spreadsheetMeta) return;
    setSheetsBusy(true);
    setSheetsErrorMsg('');
    setSheetsStatusMsg('');
    try {
      const remote = await fetchAllFromSheets(token, spreadsheetMeta.spreadsheetId);
      setMembers(remote.members);
      setLogs(remote.logs);
      setSheetsStatusMsg(
        `ดึงข้อมูลล่าสุดจาก Google Sheets สำเร็จ (${remote.members.length} สมาชิก, ${remote.logs.length} ประวัติ)`
      );
    } catch (err) {
      setSheetsErrorMsg(
        err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลจาก Google Sheets ได้'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleRequestPushToSheets = () => {
    const token = getAccessToken();
    if (!token || !spreadsheetMeta) return;

    setPendingConfirm({
      title: 'ยืนยันการซิงค์ข้อมูลขึ้น Google Sheets',
      description: `ระบบจะตรวจสอบรายการสมาชิกและประวัติการประเมินในเครื่องที่ยังไม่มีในไฟล์ "${spreadsheetMeta.title}" แล้วเพิ่มแถวใหม่เข้าไปใน Google Sheets`,
      details: [
        `ตรวจสอบรายชื่อสมาชิกในเครื่องทั้งหมด ${members.length} รายการ เพื่อเพิ่มเข้าแท็บ member`,
        `ตรวจสอบประวัติการประเมินในเครื่องทั้งหมด ${logs.length} รายการ เพื่อเพิ่มเข้าแท็บ ASSESSMENT_LOG`,
        'ข้อมูลเดิมที่มีอยู่แล้วใน Google Sheets จะไม่ถูกลบ',
      ],
      confirmLabel: 'ยืนยันซิงค์ข้อมูล',
      action: async () => {
        const result = await syncLocalRecordsToSheets(
          token,
          spreadsheetMeta.spreadsheetId,
          members,
          logs
        );
        setMembers(result.mergedMembers);
        setLogs(result.mergedLogs);
        setSheetsStatusMsg(
          `ซิงค์ข้อมูลเข้า Google Sheets สำเร็จ (เพิ่มสมาชิกใหม่ ${result.addedMembers} คน, เพิ่มประวัติ ${result.addedLogs} รายการ)`
        );
      },
    });
  };

  const executePendingConfirm = async () => {
    if (!pendingConfirm) return;
    setSheetsBusy(true);
    setSheetsErrorMsg('');
    try {
      await pendingConfirm.action();
      setPendingConfirm(null);
    } catch (err) {
      setSheetsErrorMsg(err instanceof Error ? err.message : 'การดำเนินการไม่สำเร็จ');
      setPendingConfirm(null);
    } finally {
      setSheetsBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#111C19]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        currentMember={currentMember}
        onLogoutMember={handleLogoutMember}
        isSheetsConnected={isSheetsConnected}
      />

      <main className="flex-1">
        {activeView === 'auth' && (
          <AuthView
            members={members}
            isSheetsConnected={isSheetsConnected}
            isSubmitting={isSubmitting}
            onRegister={handleRegister}
            onLogin={handleLogin}
            onGoToSheets={() => setActiveView('sheets')}
            onStartAssessment={() => setActiveView('assessment')}
          />
        )}

        {activeView === 'assessment' && (
          <AssessmentView
            currentMember={currentMember}
            isSubmitting={isSubmitting}
            onSubmitAnswers={handleSubmitAnswers}
            onGoToAuth={() => setActiveView('auth')}
          />
        )}

        {activeView === 'result' && latestResultLog && (
          <ResultView
            log={latestResultLog}
            member={members.find((m) => m.member_id === latestResultLog.member_id) ?? currentMember}
            savedToSheets={savedToSheets}
            sheetsSyncNotice={sheetsSyncNotice}
            onRetake={() => setActiveView('assessment')}
            onViewHistory={() => setActiveView('history')}
            onViewDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            currentMember={currentMember}
            logs={logs}
            onInspectLog={(log) => {
              setLatestResultLog(log);
              setSavedToSheets(isSheetsConnected);
              setSheetsSyncNotice('');
              setActiveView('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartAssessment={() => setActiveView('assessment')}
            onGoToAuth={() => setActiveView('auth')}
          />
        )}

        {activeView === 'dashboard' && <DashboardView members={members} logs={logs} />}

        {activeView === 'sheets' && (
          <SheetsSyncView
            googleUser={googleUser}
            hasAccessToken={hasAccessToken}
            spreadsheetId={spreadsheetId}
            spreadsheetMeta={spreadsheetMeta}
            localMemberCount={members.length}
            localLogCount={logs.length}
            isBusy={sheetsBusy}
            statusMessage={sheetsStatusMsg}
            errorMessage={sheetsErrorMsg}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleLogout={handleGoogleLogout}
            onCreateSpreadsheet={handleCreateSpreadsheet}
            onConnectSpreadsheetId={handleConnectSpreadsheetId}
            onPullFromSheets={handlePullFromSheets}
            onRequestPushToSheets={handleRequestPushToSheets}
          />
        )}
      </main>

      <Footer />

      <ConfirmModal
        open={Boolean(pendingConfirm)}
        title={pendingConfirm?.title || ''}
        description={pendingConfirm?.description || ''}
        details={pendingConfirm?.details}
        confirmLabel={pendingConfirm?.confirmLabel}
        isLoading={sheetsBusy}
        onConfirm={executePendingConfirm}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
