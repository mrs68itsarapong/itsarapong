export type GenderOption = 'ชาย' | 'หญิง' | 'ไม่ระบุ';

export type ResultLevel = 'ต่ำกว่าปกติ' | 'ปกติ' | 'ดีกว่าปกติ';

export interface Member {
  member_id: number;
  guest_code: string;
  nickname: string | null;
  gender: GenderOption;
  age: number;
  assess_count: number;
  created_at: string;
}

export interface AssessmentLog {
  log_id: number;
  member_id: number;
  part1_score: number;
  part2_score: number;
  part3_score: number;
  part4_score: number;
  total_score: number;
  result_level: ResultLevel;
  assessed_at: string;
}

export interface QuestionItem {
  id: number;
  part: 1 | 2 | 3 | 4;
  text: string;
  isNegative: boolean;
}

export interface PartMeta {
  part: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  minScore: number;
  maxScore: number;
  questionCount: number;
}

export interface AssessmentScores {
  part1_score: number;
  part2_score: number;
  part3_score: number;
  part4_score: number;
  total_score: number;
  result_level: ResultLevel;
}

export interface ResultRecommendation {
  level: ResultLevel;
  emoji: string;
  headline: string;
  summary: string;
  adviceList: string[];
  weakestPartAdvice: string;
  weakestPartTitle: string;
  showHelpline: boolean;
}

export interface DashboardStats {
  totalMembers: number;
  totalAssessments: number;
  averageTotalScore: number;
  levelCounts: Record<ResultLevel, number>;
  partAverages: {
    part: 1 | 2 | 3 | 4;
    label: string;
    average: number;
    max: number;
    percentage: number;
  }[];
  genderBreakdown: {
    gender: GenderOption;
    count: number;
  }[];
  ageGroupBreakdown: {
    group: string;
    count: number;
    avgScore: number;
  }[];
}
