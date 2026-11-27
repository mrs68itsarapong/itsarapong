import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAssessmentScores,
  computeDashboardStats,
  formatGuestCode,
  getResultRecommendation,
  interpretScore,
  normalizeGuestCodeInput,
  scoreQuestion,
  validateRegistrationInput,
} from './assessment';
import { AssessmentLog, Member } from '../types/mentalHealth';

test('scoreQuestion applies reverse scoring on negative items 3 and 4 only', () => {
  // Positive item (Q1)
  assert.equal(scoreQuestion(1, 1), 1);
  assert.equal(scoreQuestion(1, 4), 4);

  // Negative items (Q3 and Q4): 1->4, 2->3, 3->2, 4->1
  assert.equal(scoreQuestion(3, 1), 4);
  assert.equal(scoreQuestion(3, 2), 3);
  assert.equal(scoreQuestion(3, 3), 2);
  assert.equal(scoreQuestion(3, 4), 1);

  assert.equal(scoreQuestion(4, 1), 4);
  assert.equal(scoreQuestion(4, 4), 1);
});

test('interpretScore classifies thresholds accurately with no gaps', () => {
  assert.equal(interpretScore(15), 'ต่ำกว่าปกติ');
  assert.equal(interpretScore(43), 'ต่ำกว่าปกติ');
  assert.equal(interpretScore(44), 'ปกติ');
  assert.equal(interpretScore(50), 'ปกติ');
  assert.equal(interpretScore(51), 'ดีกว่าปกติ');
  assert.equal(interpretScore(60), 'ดีกว่าปกติ');
});

test('calculateAssessmentScores computes max score 60 when positive=4 and negative=1', () => {
  const answers: Record<number, number> = {};
  for (let i = 1; i <= 15; i++) {
    answers[i] = i === 3 || i === 4 ? 1 : 4;
  }
  const result = calculateAssessmentScores(answers);
  assert.equal(result.part1_score, 20);
  assert.equal(result.part2_score, 8);
  assert.equal(result.part3_score, 12);
  assert.equal(result.part4_score, 20);
  assert.equal(result.total_score, 60);
  assert.equal(result.result_level, 'ดีกว่าปกติ');
});

test('calculateAssessmentScores computes min score 15 when positive=1 and negative=4', () => {
  const answers: Record<number, number> = {};
  for (let i = 1; i <= 15; i++) {
    answers[i] = i === 3 || i === 4 ? 4 : 1;
  }
  const result = calculateAssessmentScores(answers);
  assert.equal(result.part1_score, 5);
  assert.equal(result.part2_score, 2);
  assert.equal(result.part3_score, 3);
  assert.equal(result.part4_score, 5);
  assert.equal(result.total_score, 15);
  assert.equal(result.result_level, 'ต่ำกว่าปกติ');
});

test('calculateAssessmentScores throws when any question is missing or out of range', () => {
  const partial: Record<number, number> = { 1: 3, 2: 4 };
  assert.throws(() => calculateAssessmentScores(partial), /กรุณาตอบแบบประเมินให้ครบทั้ง 15 ข้อ/);
});

test('getResultRecommendation enables helpline for ต่ำกว่าปกติ and identifies weakest part', () => {
  const rec = getResultRecommendation({
    part1_score: 14,
    part2_score: 3, // 37.5% -> weakest
    part3_score: 9,
    part4_score: 14,
    total_score: 40,
    result_level: 'ต่ำกว่าปกติ',
  });
  assert.equal(rec.showHelpline, true);
  assert.match(rec.weakestPartTitle, /ศักยภาพในการเผชิญปัญหา/);

  const maxRec = getResultRecommendation({
    part1_score: 20,
    part2_score: 8,
    part3_score: 12,
    part4_score: 20,
    total_score: 60,
    result_level: 'ดีกว่าปกติ',
  });
  assert.match(maxRec.weakestPartTitle, /ทุกมิติอยู่ในระดับเต็ม 100%/);
});

test('validateRegistrationInput rejects invalid age or missing gender', () => {
  const missingGender = validateRegistrationInput({ nickname: 'เอ', gender: '', age: '20' });
  assert.equal(missingGender.valid, false);
  assert.ok(missingGender.errors.gender);

  const invalidAge = validateRegistrationInput({ nickname: '', gender: 'ชาย', age: '3' });
  assert.equal(invalidAge.valid, false);
  assert.ok(invalidAge.errors.age);

  const nonNumericAge = validateRegistrationInput({ nickname: '', gender: 'หญิง', age: 'abc' });
  assert.equal(nonNumericAge.valid, false);
  assert.ok(nonNumericAge.errors.age);

  const valid = validateRegistrationInput({ nickname: 'น้องมิ้นท์', gender: 'หญิง', age: '21' });
  assert.equal(valid.valid, true);
  assert.equal(valid.parsedAge, 21);
});

test('formatGuestCode and normalizeGuestCodeInput format member codes consistently', () => {
  assert.equal(formatGuestCode(1), 'GUEST-0001');
  assert.equal(formatGuestCode(12), 'GUEST-0012');
  assert.equal(normalizeGuestCodeInput('  guest-0005 '), 'GUEST-0005');
});

test('computeDashboardStats aggregates member and assessment log statistics', () => {
  const members: Member[] = [
    {
      member_id: 1,
      guest_code: 'GUEST-0001',
      nickname: 'เอ',
      gender: 'หญิง',
      age: 20,
      assess_count: 1,
      created_at: '2026-11-20 10:00:00',
    },
    {
      member_id: 2,
      guest_code: 'GUEST-0002',
      nickname: 'บี',
      gender: 'ชาย',
      age: 30,
      assess_count: 1,
      created_at: '2026-11-21 11:00:00',
    },
  ];
  const logs: AssessmentLog[] = [
    {
      log_id: 1,
      member_id: 1,
      part1_score: 18,
      part2_score: 7,
      part3_score: 10,
      part4_score: 17,
      total_score: 52,
      result_level: 'ดีกว่าปกติ',
      assessed_at: '2026-11-20 10:05:00',
    },
    {
      log_id: 2,
      member_id: 2,
      part1_score: 12,
      part2_score: 5,
      part3_score: 8,
      part4_score: 15,
      total_score: 40,
      result_level: 'ต่ำกว่าปกติ',
      assessed_at: '2026-11-21 11:10:00',
    },
  ];

  const stats = computeDashboardStats(members, logs);
  assert.equal(stats.totalMembers, 2);
  assert.equal(stats.totalAssessments, 2);
  assert.equal(stats.averageTotalScore, 46);
  assert.equal(stats.levelCounts['ดีกว่าปกติ'], 1);
  assert.equal(stats.levelCounts['ต่ำกว่าปกติ'], 1);
  assert.equal(stats.levelCounts['ปกติ'], 0);
});
