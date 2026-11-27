import {
  AssessmentLog,
  AssessmentScores,
  DashboardStats,
  GenderOption,
  Member,
  PartMeta,
  QuestionItem,
  ResultLevel,
  ResultRecommendation,
} from '../types/mentalHealth';

export const LIKERT_OPTIONS = [
  { value: 1, label: 'ไม่เลย', shortLabel: '1 · ไม่เลย' },
  { value: 2, label: 'บางครั้ง (เล็กน้อย)', shortLabel: '2 · บางครั้ง' },
  { value: 3, label: 'บ่อยครั้ง (มาก)', shortLabel: '3 · บ่อยครั้ง' },
  { value: 4, label: 'เป็นประจำ (มากที่สุด)', shortLabel: '4 · เป็นประจำ' },
] as const;

export const ASSESSMENT_PARTS: PartMeta[] = [
  {
    part: 1,
    title: 'ส่วนที่ 1: สภาพจิตใจและอารมณ์พื้นฐาน',
    subtitle: 'ความพึงพอใจในชีวิต ความสบายใจ และคุณค่าในตนเอง',
    minScore: 5,
    maxScore: 20,
    questionCount: 5,
  },
  {
    part: 2,
    title: 'ส่วนที่ 2: ศักยภาพในการเผชิญปัญหา (Resilience)',
    subtitle: 'การควบคุมอารมณ์และความมั่นใจเมื่อเกิดเหตุการณ์คับขัน',
    minScore: 2,
    maxScore: 8,
    questionCount: 2,
  },
  {
    part: 3,
    title: 'ส่วนที่ 3: ความผูกพันและการช่วยเหลือผู้อื่น (Empathy)',
    subtitle: 'ความเห็นอกเห็นใจและการทำประโยชน์เพื่อสังคม',
    minScore: 3,
    maxScore: 12,
    questionCount: 3,
  },
  {
    part: 4,
    title: 'ส่วนที่ 4: การสนับสนุนทางสังคมและครอบครัว (Social Support)',
    subtitle: 'ความรัก ความอบอุ่นในครอบครัว และความปลอดภัยทางสังคม',
    minScore: 5,
    maxScore: 20,
    questionCount: 5,
  },
];

export const ASSESSMENT_QUESTIONS: QuestionItem[] = [
  // ส่วนที่ 1: สภาพจิตใจและอารมณ์พื้นฐาน
  { id: 1, part: 1, text: 'ท่านรู้สึกพึงพอใจในชีวิต', isNegative: false },
  { id: 2, part: 1, text: 'ท่านรู้สึกสบายใจ', isNegative: false },
  { id: 3, part: 1, text: 'ท่านรู้สึกเบื่อหน่าย ท้อแท้กับการดำเนินชีวิต', isNegative: true },
  { id: 4, part: 1, text: 'ท่านรู้สึกผิดหวังในตัวเอง', isNegative: true },
  { id: 5, part: 1, text: 'ท่านรู้สึกว่าชีวิตของท่านมีคุณค่า', isNegative: false },
  // ส่วนที่ 2: ศักยภาพในการเผชิญปัญหา (Resilience)
  {
    id: 6,
    part: 2,
    text: 'ท่านสามารถควบคุมอารมณ์ได้เมื่อมีเหตุการณ์คับขันหรือร้ายแรงเกิดขึ้น',
    isNegative: false,
  },
  {
    id: 7,
    part: 2,
    text: 'ท่านมั่นใจที่จะเผชิญเหตุการณ์ร้ายแรงที่เกิดขึ้นในชีวิต',
    isNegative: false,
  },
  // ส่วนที่ 3: ความผูกพันและการช่วยเหลือผู้อื่น (Empathy)
  { id: 8, part: 3, text: 'ท่านรู้สึกเห็นใจเมื่อผู้อื่นมีความทุกข์', isNegative: false },
  {
    id: 9,
    part: 3,
    text: 'ท่านรู้สึกมีความสุขในการช่วยเหลือผู้อื่นที่มีปัญหา',
    isNegative: false,
  },
  { id: 10, part: 3, text: 'ท่านรู้สึกว่าสามารถทำประโยชน์ให้แก่สังคมได้', isNegative: false },
  // ส่วนที่ 4: การสนับสนุนทางสังคมและครอบครัว (Social Support)
  { id: 11, part: 4, text: 'ท่านรู้สึกว่ามีคนรักและห่วงใย', isNegative: false },
  { id: 12, part: 4, text: 'ท่านรู้สึกว่าครอบครัวของท่านมีความอบอุ่น', isNegative: false },
  {
    id: 13,
    part: 4,
    text: 'ท่านรู้สึกว่าเมื่อมีปัญหา ครอบครัวของท่านช่วยกันดูแลและแก้ไขได้',
    isNegative: false,
  },
  {
    id: 14,
    part: 4,
    text: 'ท่านรู้สึกว่าเมื่อมีปัญหา ท่านสามารถขอความช่วยเหลือจากผู้อื่นได้',
    isNegative: false,
  },
  { id: 15, part: 4, text: 'ท่านรู้สึกว่าสังคมที่ท่านอยู่มีความปลอดภัย', isNegative: false },
];

export const VALID_GENDERS: GenderOption[] = ['ชาย', 'หญิง', 'ไม่ระบุ'];

export function scoreQuestion(questionId: number, rawValue: number): number {
  if (!Number.isInteger(rawValue) || rawValue < 1 || rawValue > 4) {
    throw new Error(`คะแนนของข้อที่ ${questionId} ต้องอยู่ระหว่าง 1 ถึง 4`);
  }
  const question = ASSESSMENT_QUESTIONS.find((q) => q.id === questionId);
  if (!question) {
    throw new Error(`ไม่พบคำถามข้อที่ ${questionId}`);
  }
  // Reverse scoring for negative questions (Q3, Q4): 1->4, 2->3, 3->2, 4->1
  return question.isNegative ? 5 - rawValue : rawValue;
}

export function interpretScore(totalScore: number): ResultLevel {
  if (totalScore <= 43) {
    return 'ต่ำกว่าปกติ';
  }
  if (totalScore <= 50) {
    return 'ปกติ';
  }
  return 'ดีกว่าปกติ';
}

export function findMissingQuestionIds(answers: Record<number, number>): number[] {
  return ASSESSMENT_QUESTIONS.filter((q) => {
    const val = answers[q.id];
    return !Number.isInteger(val) || val < 1 || val > 4;
  }).map((q) => q.id);
}

export function calculateAssessmentScores(answers: Record<number, number>): AssessmentScores {
  const missing = findMissingQuestionIds(answers);
  if (missing.length > 0) {
    throw new Error(`กรุณาตอบแบบประเมินให้ครบทั้ง 15 ข้อ (ยังขาดข้อที่ ${missing.join(', ')})`);
  }

  let part1 = 0;
  let part2 = 0;
  let part3 = 0;
  let part4 = 0;

  for (const q of ASSESSMENT_QUESTIONS) {
    const s = scoreQuestion(q.id, answers[q.id]);
    if (q.part === 1) part1 += s;
    else if (q.part === 2) part2 += s;
    else if (q.part === 3) part3 += s;
    else if (q.part === 4) part4 += s;
  }

  const total = part1 + part2 + part3 + part4;
  return {
    part1_score: part1,
    part2_score: part2,
    part3_score: part3,
    part4_score: part4,
    total_score: total,
    result_level: interpretScore(total),
  };
}

export function getResultRecommendation(scores: AssessmentScores): ResultRecommendation {
  const partRatios = [
    {
      part: 1,
      title: 'สภาพจิตใจและอารมณ์พื้นฐาน',
      ratio: scores.part1_score / 20,
      advice:
        'ฝึกสังเกตอารมณ์ของตนเองในแต่ละวัน จัดเวลาพักผ่อนให้เพียงพอ ทำกิจกรรมที่ช่วยให้ผ่อนคลาย เช่น การหายใจเข้าออกลึกๆ 5 นาที หรือจดบันทึกเรื่องดีๆ ประจำวัน',
    },
    {
      part: 2,
      title: 'ศักยภาพในการเผชิญปัญหา (Resilience)',
      ratio: scores.part2_score / 8,
      advice:
        'เมื่อเจอสถานการณ์ตึงเครียด ลองแบ่งปัญหาออกเป็นขั้นตอนเล็กๆ ที่จัดการได้ทีละเรื่อง และทบทวนความสำเร็จเล็กๆ ที่ผ่านมาเพื่อเสริมความมั่นใจในตนเอง',
    },
    {
      part: 3,
      title: 'ความผูกพันและการช่วยเหลือผู้อื่น (Empathy)',
      ratio: scores.part3_score / 12,
      advice:
        'ลองเปิดโอกาสให้ตนเองมีส่วนร่วมในกิจกรรมจิตอาสา หรือการช่วยเหลือคนรอบข้างในเรื่องเล็กน้อย ซึ่งช่วยเสริมความรู้สึกมีคุณค่าและความสุขทางใจได้อย่างมาก',
    },
    {
      part: 4,
      title: 'การสนับสนุนทางสังคมและครอบครัว (Social Support)',
      ratio: scores.part4_score / 20,
      advice:
        'หมั่นพูดคุยสื่อสารความรู้สึกกับคนในครอบครัวหรือเพื่อนที่ไว้ใจ การขอคำปรึกษาเมื่อมีปัญหาไม่ใช่ความอ่อนแอ แต่เป็นการดูแลใจอย่างเข้มแข็ง',
    },
  ];

  const weakest = [...partRatios].sort((a, b) => a.ratio - b.ratio)[0];
  const isAllMax = scores.total_score === 60;
  const focusTitle = isAllMax
    ? 'ทุกมิติอยู่ในระดับเต็ม 100% — แนวทางรักษาความต่อเนื่อง'
    : `จุดที่ควรเสริมเพิ่มเติม: ${weakest.title}`;
  const focusAdvice = isAllMax
    ? 'คุณทำคะแนนได้เต็มทุกองค์ประกอบทั้ง 4 ด้าน รักษาสมดุลการพักผ่อน การเชื่อมโยงกับครอบครัว และกิจกรรมที่สร้างความสุขในชีวิตประจำวันต่อไป'
    : weakest.advice;

  if (scores.result_level === 'ต่ำกว่าปกติ') {
    return {
      level: 'ต่ำกว่าปกติ',
      emoji: '🫂',
      headline: 'สุขภาพจิตอยู่ในระดับต่ำกว่าปกติ — ควรดูแลใจเป็นพิเศษ',
      summary:
        'คะแนนรวมของคุณบ่งชี้ว่าช่วงนี้อาจมีความเหนื่อยล้าทางอารมณ์ ความเครียดสะสม หรือขาดแรงสนับสนุนรอบตัว ควรให้เวลากับการพักฟื้นจิตใจและพูดคุยกับผู้เชี่ยวชาญหรือคนที่ไว้ใจ',
      adviceList: [
        'จัดลำดับความสำคัญของภาระงานและลดกิจกรรมที่ไม่จำเป็น เพื่อให้สมองและร่างกายได้พักผ่อนอย่างแท้จริง',
        'พูดคุยระบายความรู้สึกกับคนในครอบครัว เพื่อนสนิท หรืออาจารย์ที่ปรึกษา อย่าเก็บความทุกข์ไว้เพียงลำพัง',
        'หากรู้สึกท้อแท้หรือเครียดต่อเนื่องนานเกิน 2 สัปดาห์ แนะนำให้ปรึกษานักจิตวิทยาหรือโทรสายด่วนสุขภาพจิต 1323 (ฟรี ตลอด 24 ชั่วโมง)',
      ],
      weakestPartAdvice: focusAdvice,
      weakestPartTitle: focusTitle,
      showHelpline: true,
    };
  }

  if (scores.result_level === 'ปกติ') {
    return {
      level: 'ปกติ',
      emoji: '🌿',
      headline: 'สุขภาพจิตอยู่ในเกณฑ์ปกติ — สมดุลและปรับตัวได้ดี',
      summary:
        'โดยภาพรวมคุณสามารถดูแลอารมณ์และรับมือกับสถานการณ์ในชีวิตประจำวันได้เหมาะสม ยังมีบางมิติที่สามารถต่อยอดให้แข็งแรงยิ่งขึ้นได้',
      adviceList: [
        'รักษาสมดุลระหว่างการเรียน/การทำงาน การนอนหลับ (7–8 ชั่วโมง) และการออกกำลังกายสม่ำเสมอ',
        'สร้างพื้นที่ปลอดภัยทางอารมณ์ เช่น งานอดิเรกที่ชื่นชอบ หรือการใช้เวลาคุณภาพร่วมกับคนใกล้ชิด',
        'ประเมินสุขภาพจิตตนเองเป็นระยะ เพื่อติดตามความเปลี่ยนแปลงของอารมณ์ในแต่ละช่วงเวลา',
      ],
      weakestPartAdvice: focusAdvice,
      weakestPartTitle: focusTitle,
      showHelpline: false,
    };
  }

  return {
    level: 'ดีกว่าปกติ',
    emoji: '🌟',
    headline: 'สุขภาพจิตดีกว่าปกติ — เข้มแข็ง มีพลังบวก และพร้อมแบ่งปัน',
    summary:
      'คุณมีสภาพจิตใจที่มั่นคง สามารถควบคุมอารมณ์ในภาวะกดดันได้ดี มีความเห็นอกเห็นใจผู้อื่น และได้รับการสนับสนุนจากครอบครัวและสังคมอย่างอบอุ่น',
    adviceList: [
      'รักษากิจวัตรที่ดีต่อใจเหล่านี้ไว้อย่างต่อเนื่อง เพื่อเป็นเกราะป้องกันความเครียดในอนาคต',
      'แบ่งปันพลังบวกและคอยรับฟังคนรอบข้างที่อาจกำลังเผชิญปัญหา เพื่อร่วมสร้างสังคมที่อบอุ่นและปลอดภัย',
      'ท้าทายตนเองด้วยเป้าหมายใหม่ๆ ที่สร้างคุณค่า ทั้งต่อตนเอง ครอบครัว และชุมชน',
    ],
    weakestPartAdvice: focusAdvice,
    weakestPartTitle: focusTitle,
    showHelpline: false,
  };
}

export function formatGuestCode(memberId: number): string {
  const safeId = Math.max(1, Math.floor(memberId));
  return `GUEST-${String(safeId).padStart(4, '0')}`;
}

export function normalizeGuestCodeInput(raw: string): string {
  return raw.trim().toUpperCase();
}

export function formatThaiDateTime(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
}

export function validateRegistrationInput(input: {
  nickname: string;
  gender: string;
  age: string | number;
}): {
  valid: boolean;
  errors: { nickname?: string; gender?: string; age?: string };
  parsedAge?: number;
} {
  const errors: { nickname?: string; gender?: string; age?: string } = {};

  const trimmedNick = input.nickname.trim();
  if (trimmedNick.length > 50) {
    errors.nickname = 'ชื่อเล่นหรือนามแฝงต้องไม่เกิน 50 ตัวอักษร';
  }

  if (!VALID_GENDERS.includes(input.gender as GenderOption)) {
    errors.gender = 'กรุณาเลือกเพศ (ชาย / หญิง / ไม่ระบุ)';
  }

  const rawAge = typeof input.age === 'number' ? String(input.age) : input.age.trim();
  if (!rawAge) {
    errors.age = 'กรุณาระบุอายุเป็นตัวเลข';
  } else if (!/^\d+$/.test(rawAge)) {
    errors.age = 'อายุต้องเป็นตัวเลขจำนวนเต็มเท่านั้น';
  } else {
    const numAge = Number.parseInt(rawAge, 10);
    if (numAge < 5 || numAge > 120) {
      errors.age = 'กรุณาระบุอายุระหว่าง 5 ถึง 120 ปี';
    } else {
      return {
        valid: Object.keys(errors).length === 0,
        errors,
        parsedAge: numAge,
      };
    }
  }

  return {
    valid: false,
    errors,
  };
}

export function computeDashboardStats(members: Member[], logs: AssessmentLog[]): DashboardStats {
  const levelCounts: Record<ResultLevel, number> = {
    ต่ำกว่าปกติ: 0,
    ปกติ: 0,
    ดีกว่าปกติ: 0,
  };

  let sumTotal = 0;
  let sumP1 = 0;
  let sumP2 = 0;
  let sumP3 = 0;
  let sumP4 = 0;

  for (const log of logs) {
    levelCounts[log.result_level] = (levelCounts[log.result_level] || 0) + 1;
    sumTotal += log.total_score;
    sumP1 += log.part1_score;
    sumP2 += log.part2_score;
    sumP3 += log.part3_score;
    sumP4 += log.part4_score;
  }

  const count = logs.length;
  const partAverages = [
    {
      part: 1 as const,
      label: 'สภาพจิตใจและอารมณ์',
      average: count ? Number((sumP1 / count).toFixed(1)) : 0,
      max: 20,
      percentage: count ? Math.round((sumP1 / (count * 20)) * 100) : 0,
    },
    {
      part: 2 as const,
      label: 'ศักยภาพเผชิญปัญหา',
      average: count ? Number((sumP2 / count).toFixed(1)) : 0,
      max: 8,
      percentage: count ? Math.round((sumP2 / (count * 8)) * 100) : 0,
    },
    {
      part: 3 as const,
      label: 'ความผูกพันและช่วยเหลือ',
      average: count ? Number((sumP3 / count).toFixed(1)) : 0,
      max: 12,
      percentage: count ? Math.round((sumP3 / (count * 12)) * 100) : 0,
    },
    {
      part: 4 as const,
      label: 'การสนับสนุนทางสังคม',
      average: count ? Number((sumP4 / count).toFixed(1)) : 0,
      max: 20,
      percentage: count ? Math.round((sumP4 / (count * 20)) * 100) : 0,
    },
  ];

  const genderCounts: Record<GenderOption, number> = {
    ชาย: 0,
    หญิง: 0,
    ไม่ระบุ: 0,
  };
  const memberById = new Map<number, Member>();
  for (const m of members) {
    memberById.set(m.member_id, m);
    if (genderCounts[m.gender] !== undefined) {
      genderCounts[m.gender] += 1;
    }
  }

  const ageBuckets: Record<string, { memberIds: Set<number>; scores: number[] }> = {
    'ต่ำกว่า 18 ปี': { memberIds: new Set(), scores: [] },
    '18–25 ปี': { memberIds: new Set(), scores: [] },
    '26–40 ปี': { memberIds: new Set(), scores: [] },
    '41 ปีขึ้นไป': { memberIds: new Set(), scores: [] },
  };

  const getAgeBucket = (age: number) => {
    if (age < 18) return 'ต่ำกว่า 18 ปี';
    if (age <= 25) return '18–25 ปี';
    if (age <= 40) return '26–40 ปี';
    return '41 ปีขึ้นไป';
  };

  for (const m of members) {
    ageBuckets[getAgeBucket(m.age)].memberIds.add(m.member_id);
  }
  for (const log of logs) {
    const member = memberById.get(log.member_id);
    if (member) {
      ageBuckets[getAgeBucket(member.age)].scores.push(log.total_score);
    }
  }

  return {
    totalMembers: members.length,
    totalAssessments: count,
    averageTotalScore: count ? Number((sumTotal / count).toFixed(1)) : 0,
    levelCounts,
    partAverages,
    genderBreakdown: VALID_GENDERS.map((g) => ({ gender: g, count: genderCounts[g] })),
    ageGroupBreakdown: Object.entries(ageBuckets).map(([group, data]) => ({
      group,
      count: data.memberIds.size,
      avgScore: data.scores.length
        ? Number((data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1))
        : 0,
    })),
  };
}
