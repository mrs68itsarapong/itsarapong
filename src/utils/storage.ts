import { AssessmentLog, AssessmentScores, GenderOption, Member } from '../types/mentalHealth';
import { formatGuestCode, formatThaiDateTime } from './assessment';

const STORAGE_KEYS = {
  MEMBERS: 'mindcheck_st15_members_v1',
  LOGS: 'mindcheck_st15_logs_v1',
  ACTIVE_MEMBER_ID: 'mindcheck_st15_active_member_id_v1',
  SPREADSHEET_ID: 'mindcheck_st15_spreadsheet_id_v1',
};

export const SEED_MEMBERS: Member[] = [
  {
    member_id: 1,
    guest_code: 'GUEST-0001',
    nickname: 'อิสระพงษ์ (ตัวอย่าง)',
    gender: 'ชาย',
    age: 21,
    assess_count: 2,
    created_at: '2026-11-18 09:30:00',
  },
  {
    member_id: 2,
    guest_code: 'GUEST-0002',
    nickname: 'ทัศนีย์ (ตัวอย่าง)',
    gender: 'หญิง',
    age: 20,
    assess_count: 2,
    created_at: '2026-11-18 10:15:00',
  },
  {
    member_id: 3,
    guest_code: 'GUEST-0003',
    nickname: 'กานต์',
    gender: 'ชาย',
    age: 28,
    assess_count: 1,
    created_at: '2026-11-20 14:20:00',
  },
  {
    member_id: 4,
    guest_code: 'GUEST-0004',
    nickname: null,
    gender: 'ไม่ระบุ',
    age: 17,
    assess_count: 1,
    created_at: '2026-11-22 19:05:00',
  },
];

export const SEED_LOGS: AssessmentLog[] = [
  {
    log_id: 1,
    member_id: 1,
    part1_score: 15,
    part2_score: 6,
    part3_score: 10,
    part4_score: 16,
    total_score: 47,
    result_level: 'ปกติ',
    assessed_at: '2026-11-18 09:35:00',
  },
  {
    log_id: 2,
    member_id: 1,
    part1_score: 18,
    part2_score: 7,
    part3_score: 11,
    part4_score: 17,
    total_score: 53,
    result_level: 'ดีกว่าปกติ',
    assessed_at: '2026-11-24 16:40:00',
  },
  {
    log_id: 3,
    member_id: 2,
    part1_score: 17,
    part2_score: 7,
    part3_score: 11,
    part4_score: 18,
    total_score: 53,
    result_level: 'ดีกว่าปกติ',
    assessed_at: '2026-11-18 10:22:00',
  },
  {
    log_id: 4,
    member_id: 2,
    part1_score: 16,
    part2_score: 6,
    part3_score: 10,
    part4_score: 16,
    total_score: 48,
    result_level: 'ปกติ',
    assessed_at: '2026-11-25 11:10:00',
  },
  {
    log_id: 5,
    member_id: 3,
    part1_score: 12,
    part2_score: 4,
    part3_score: 8,
    part4_score: 14,
    total_score: 38,
    result_level: 'ต่ำกว่าปกติ',
    assessed_at: '2026-11-20 14:28:00',
  },
  {
    log_id: 6,
    member_id: 4,
    part1_score: 14,
    part2_score: 5,
    part3_score: 9,
    part4_score: 14,
    total_score: 42,
    result_level: 'ต่ำกว่าปกติ',
    assessed_at: '2026-11-22 19:12:00',
  },
];

export function loadStoredMembers(): Member[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(SEED_MEMBERS));
      return SEED_MEMBERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_MEMBERS;
  } catch {
    return SEED_MEMBERS;
  }
}

export function saveStoredMembers(members: Member[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  } catch {
    // ignore quota errors
  }
}

export function loadStoredLogs(): AssessmentLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(SEED_LOGS));
      return SEED_LOGS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_LOGS;
  } catch {
    return SEED_LOGS;
  }
}

export function saveStoredLogs(logs: AssessmentLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  } catch {
    // ignore quota errors
  }
}

export function loadActiveMemberId(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_MEMBER_ID);
    if (!raw) return null;
    const id = Number.parseInt(raw, 10);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}

export function saveActiveMemberId(memberId: number | null): void {
  try {
    if (memberId === null) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_MEMBER_ID);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_MEMBER_ID, String(memberId));
    }
  } catch {
    // ignore
  }
}

export function loadSpreadsheetId(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.SPREADSHEET_ID) || '';
  } catch {
    return '';
  }
}

export function saveSpreadsheetId(id: string): void {
  try {
    if (!id) {
      localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_ID);
    } else {
      localStorage.setItem(STORAGE_KEYS.SPREADSHEET_ID, id);
    }
  } catch {
    // ignore
  }
}

export function createNextMember(
  existingMembers: Member[],
  payload: { nickname: string; gender: GenderOption; age: number }
): Member {
  const maxId = existingMembers.reduce((max, m) => Math.max(max, m.member_id), 0);
  const nextId = maxId + 1;
  const trimmedNick = payload.nickname.trim();
  return {
    member_id: nextId,
    guest_code: formatGuestCode(nextId),
    nickname: trimmedNick.length > 0 ? trimmedNick : null,
    gender: payload.gender,
    age: payload.age,
    assess_count: 0,
    created_at: formatThaiDateTime(),
  };
}

export function createNextAssessmentLog(
  existingLogs: AssessmentLog[],
  memberId: number,
  scores: AssessmentScores
): AssessmentLog {
  const maxId = existingLogs.reduce((max, l) => Math.max(max, l.log_id), 0);
  return {
    log_id: maxId + 1,
    member_id: memberId,
    part1_score: scores.part1_score,
    part2_score: scores.part2_score,
    part3_score: scores.part3_score,
    part4_score: scores.part4_score,
    total_score: scores.total_score,
    result_level: scores.result_level,
    assessed_at: formatThaiDateTime(),
  };
}
