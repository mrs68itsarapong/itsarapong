import { AssessmentLog, GenderOption, Member, ResultLevel } from '../types/mentalHealth';
import { interpretScore, VALID_GENDERS } from '../utils/assessment';

const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

export const MEMBER_HEADERS = [
  'member_id',
  'guest_code',
  'nickname',
  'gender',
  'age',
  'assess_count',
  'created_at',
];

export const LOG_HEADERS = [
  'log_id',
  'member_id',
  'part1_score',
  'part2_score',
  'part3_score',
  'part4_score',
  'total_score',
  'result_level',
  'assessed_at',
];

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
  hasMemberTab: boolean;
  hasLogTab: boolean;
}

export function extractSpreadsheetId(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('กรุณากรอก Spreadsheet ID หรือลิงก์ Google Sheets');
  }
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }
  if (!/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) {
    throw new Error('รูปแบบ Spreadsheet ID หรือลิงก์ Google Sheets ไม่ถูกต้อง');
  }
  return trimmed;
}

async function sheetsFetch<T>(
  url: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let errMsg = `Google Sheets API error (${res.status})`;
    try {
      const payload = await res.json();
      if (payload?.error?.message) {
        errMsg = payload.error.message;
      }
    } catch {
      // ignore json parse failure
    }
    if (res.status === 401) {
      throw new Error('สิทธิ์การเชื่อมต่อ Google หมดอายุ กรุณาเข้าสู่ระบบ Google ใหม่อีกครั้ง');
    }
    if (res.status === 403) {
      throw new Error('บัญชีนี้ไม่มีสิทธิ์แก้ไข Google Sheet ดังกล่าว หรือยังไม่ได้อนุญาตสิทธิ์ Sheets');
    }
    if (res.status === 404) {
      throw new Error('ไม่พบ Google Sheet ตามรหัสที่ระบุ กรุณาตรวจสอบ ID อีกครั้ง');
    }
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

export async function inspectSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const data = await sheetsFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(`${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`, accessToken);

  const sheetTitles = (data.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'MindCheck ST-15 Database',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}`,
    sheetTitles,
    hasMemberTab: sheetTitles.includes('member'),
    hasLogTab: sheetTitles.includes('ASSESSMENT_LOG'),
  };
}

export async function createMentalHealthSpreadsheet(
  accessToken: string,
  title = 'MindCheck ST-15 — ฐานข้อมูลสุขภาพจิต'
): Promise<SpreadsheetMetadata> {
  const created = await sheetsFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(SHEETS_BASE_URL, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'member', gridProperties: { frozenRowCount: 1 } } },
        { properties: { title: 'ASSESSMENT_LOG', gridProperties: { frozenRowCount: 1 } } },
      ],
    }),
  });

  // Write schema headers to both tabs
  await sheetsFetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(created.spreadsheetId)}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: 'member!A1:G1', values: [MEMBER_HEADERS] },
          { range: 'ASSESSMENT_LOG!A1:I1', values: [LOG_HEADERS] },
        ],
      }),
    }
  );

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}`,
    sheetTitles: ['member', 'ASSESSMENT_LOG'],
    hasMemberTab: true,
    hasLogTab: true,
  };
}

export async function ensureSchemaTabs(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const meta = await inspectSpreadsheet(accessToken, spreadsheetId);
  const requests: Record<string, unknown>[] = [];

  if (!meta.hasMemberTab) {
    requests.push({
      addSheet: { properties: { title: 'member', gridProperties: { frozenRowCount: 1 } } },
    });
  }
  if (!meta.hasLogTab) {
    requests.push({
      addSheet: { properties: { title: 'ASSESSMENT_LOG', gridProperties: { frozenRowCount: 1 } } },
    });
  }

  if (requests.length > 0) {
    await sheetsFetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests }),
      }
    );
  }

  // Ensure headers exist in row 1 of both tabs
  const headerCheck = await sheetsFetch<{
    valueRanges?: { range: string; values?: string[][] }[];
  }>(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values:batchGet?ranges=member!A1:G1&ranges=ASSESSMENT_LOG!A1:I1`,
    accessToken
  );

  const updates: { range: string; values: string[][] }[] = [];
  const memberHeaderRow = headerCheck.valueRanges?.[0]?.values?.[0];
  const logHeaderRow = headerCheck.valueRanges?.[1]?.values?.[0];

  if (!memberHeaderRow || memberHeaderRow.length === 0) {
    updates.push({ range: 'member!A1:G1', values: [MEMBER_HEADERS] });
  }
  if (!logHeaderRow || logHeaderRow.length === 0) {
    updates.push({ range: 'ASSESSMENT_LOG!A1:I1', values: [LOG_HEADERS] });
  }

  if (updates.length > 0) {
    await sheetsFetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'USER_ENTERED',
          data: updates,
        }),
      }
    );
  }

  return inspectSpreadsheet(accessToken, spreadsheetId);
}

export async function fetchAllFromSheets(
  accessToken: string,
  spreadsheetId: string
): Promise<{ members: Member[]; logs: AssessmentLog[] }> {
  const res = await sheetsFetch<{
    valueRanges?: { range: string; values?: string[][] }[];
  }>(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values:batchGet?ranges=member!A2:G&ranges=ASSESSMENT_LOG!A2:I`,
    accessToken
  );

  const memberRows = res.valueRanges?.[0]?.values || [];
  const logRows = res.valueRanges?.[1]?.values || [];

  const members: Member[] = [];
  for (const row of memberRows) {
    const memberId = Number.parseInt(row[0] || '', 10);
    const guestCode = (row[1] || '').trim();
    if (!Number.isFinite(memberId) || !guestCode) continue;
    const rawGender = (row[3] || 'ไม่ระบุ').trim();
    const gender: GenderOption = VALID_GENDERS.includes(rawGender as GenderOption)
      ? (rawGender as GenderOption)
      : 'ไม่ระบุ';
    const age = Number.parseInt(row[4] || '20', 10);
    const assessCount = Number.parseInt(row[5] || '0', 10);

    members.push({
      member_id: memberId,
      guest_code: guestCode,
      nickname: row[2] ? row[2].trim() : null,
      gender,
      age: Number.isFinite(age) ? age : 20,
      assess_count: Number.isFinite(assessCount) ? assessCount : 0,
      created_at: (row[6] || '').trim() || new Date().toISOString(),
    });
  }

  const logs: AssessmentLog[] = [];
  for (const row of logRows) {
    const logId = Number.parseInt(row[0] || '', 10);
    const memberId = Number.parseInt(row[1] || '', 10);
    if (!Number.isFinite(logId) || !Number.isFinite(memberId)) continue;
    const p1 = Number.parseInt(row[2] || '0', 10);
    const p2 = Number.parseInt(row[3] || '0', 10);
    const p3 = Number.parseInt(row[4] || '0', 10);
    const p4 = Number.parseInt(row[5] || '0', 10);
    const total = Number.parseInt(row[6] || String(p1 + p2 + p3 + p4), 10);
    const rawLevel = (row[7] || '').trim();
    const resultLevel: ResultLevel =
      rawLevel === 'ต่ำกว่าปกติ' || rawLevel === 'ปกติ' || rawLevel === 'ดีกว่าปกติ'
        ? rawLevel
        : interpretScore(total);

    logs.push({
      log_id: logId,
      member_id: memberId,
      part1_score: p1,
      part2_score: p2,
      part3_score: p3,
      part4_score: p4,
      total_score: total,
      result_level: resultLevel,
      assessed_at: (row[8] || '').trim() || new Date().toISOString(),
    });
  }

  return { members, logs };
}

function memberToRow(m: Member): (string | number)[] {
  return [
    m.member_id,
    m.guest_code,
    m.nickname ?? '',
    m.gender,
    m.age,
    m.assess_count,
    m.created_at,
  ];
}

function logToRow(l: AssessmentLog): (string | number)[] {
  return [
    l.log_id,
    l.member_id,
    l.part1_score,
    l.part2_score,
    l.part3_score,
    l.part4_score,
    l.total_score,
    l.result_level,
    l.assessed_at,
  ];
}

export async function appendMemberToSheet(
  accessToken: string,
  spreadsheetId: string,
  member: Member
): Promise<void> {
  await sheetsFetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/member!A:G:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [memberToRow(member)],
      }),
    }
  );
}

export async function appendAssessmentLogToSheet(
  accessToken: string,
  spreadsheetId: string,
  log: AssessmentLog
): Promise<void> {
  await sheetsFetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/ASSESSMENT_LOG!A:I:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [logToRow(log)],
      }),
    }
  );
}

export async function updateMemberAssessCountInSheet(
  accessToken: string,
  spreadsheetId: string,
  memberId: number,
  newCount: number
): Promise<void> {
  const idCol = await sheetsFetch<{ values?: string[][] }>(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/member!A2:A`,
    accessToken
  );

  const rows = idCol.values || [];
  const rowIndex = rows.findIndex((r) => Number.parseInt(r[0] || '', 10) === memberId);
  if (rowIndex === -1) return;

  const sheetRowNumber = rowIndex + 2;
  await sheetsFetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/member!F${sheetRowNumber}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        values: [[newCount]],
      }),
    }
  );
}

export async function syncLocalRecordsToSheets(
  accessToken: string,
  spreadsheetId: string,
  localMembers: Member[],
  localLogs: AssessmentLog[]
): Promise<{
  addedMembers: number;
  addedLogs: number;
  mergedMembers: Member[];
  mergedLogs: AssessmentLog[];
}> {
  const remote = await fetchAllFromSheets(accessToken, spreadsheetId);
  const remoteGuestCodes = new Set(remote.members.map((m) => m.guest_code));
  const remoteLogSignatures = new Set(
    remote.logs.map((l) => `${l.member_id}:${l.assessed_at}:${l.total_score}`)
  );

  const missingMembers = localMembers.filter((m) => !remoteGuestCodes.has(m.guest_code));
  const missingLogs = localLogs.filter(
    (l) => !remoteLogSignatures.has(`${l.member_id}:${l.assessed_at}:${l.total_score}`)
  );

  if (missingMembers.length > 0) {
    await sheetsFetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/member!A:G:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          values: missingMembers.map(memberToRow),
        }),
      }
    );
  }

  if (missingLogs.length > 0) {
    await sheetsFetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/ASSESSMENT_LOG!A:I:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          values: missingLogs.map(logToRow),
        }),
      }
    );
  }

  const refreshed = await fetchAllFromSheets(accessToken, spreadsheetId);
  return {
    addedMembers: missingMembers.length,
    addedLogs: missingLogs.length,
    mergedMembers: refreshed.members,
    mergedLogs: refreshed.logs,
  };
}
