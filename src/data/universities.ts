import {
  AcademicTrack,
  AdmissionGroup,
  Department,
  InquiryCategory,
  RegionCategory,
  ScoreWeights,
  YearlyCutResult,
} from '../types/admission';

export const INQUIRY_SUBJECTS: { name: string; category: InquiryCategory }[] = [
  { name: '생활과 윤리', category: '사회탐구' },
  { name: '사회·문화', category: '사회탐구' },
  { name: '정치와 법', category: '사회탐구' },
  { name: '경제', category: '사회탐구' },
  { name: '한국지리', category: '사회탐구' },
  { name: '세계지리', category: '사회탐구' },
  { name: '윤리와 사상', category: '사회탐구' },
  { name: '동아시아사', category: '사회탐구' },
  { name: '세계사', category: '사회탐구' },
  { name: '생명과학Ⅰ', category: '과학탐구' },
  { name: '지구과학Ⅰ', category: '과학탐구' },
  { name: '물리학Ⅰ', category: '과학탐구' },
  { name: '화학Ⅰ', category: '과학탐구' },
  { name: '생명과학Ⅱ', category: '과학탐구' },
  { name: '지구과학Ⅱ', category: '과학탐구' },
  { name: '물리학Ⅱ', category: '과학탐구' },
  { name: '화학Ⅱ', category: '과학탐구' },
];

interface DeptTemplate {
  name: string;
  track: AcademicTrack;
  cutOffset: number; // relative to university's baseCut
  quota: number;
  groupOffset: number; // 0, 1, 2 -> cycles across university's allowed groups
  competitionBase: number;
  turnoverBase: number;
  note?: string;
}

interface UniversityProfile {
  code: string;
  university: string;
  region: RegionCategory;
  city: string;
  baseCut: number; // baseline 70% percentile for general departments
  groups: AdmissionGroup[]; // which admission groups this university recruits in
  humanitiesWeights: ScoreWeights;
  scienceWeights: ScoreWeights;
  hasLaw?: boolean;
  hasEducation?: boolean;
  hasMedical?: boolean;
  hasDental?: boolean;
  hasOriental?: boolean;
  hasPharmacy?: boolean;
  hasVet?: boolean;
  hasNursing?: boolean;
  medicalGroup?: AdmissionGroup;
  medicalCut?: number;
  extraDepts?: DeptTemplate[];
}

// Standard 4-year university core department catalogs
const HUMANITIES_CORE: DeptTemplate[] = [
  { name: '경영학부', track: '인문', cutOffset: 1.4, quota: 68, groupOffset: 0, competitionBase: 4.8, turnoverBase: 92, note: '상경계 대표 선호학과 · 충원 회전율 양호' },
  { name: '경제학과', track: '인문', cutOffset: 1.1, quota: 42, groupOffset: 1, competitionBase: 4.6, turnoverBase: 85, note: '수학 비중 또는 교차지원 영향이 있는 상경학과' },
  { name: '미디어커뮤니케이션학과', track: '인문', cutOffset: 1.0, quota: 26, groupOffset: 0, competitionBase: 5.3, turnoverBase: 72, note: '인문계 높은 선호도 · 국어/영어 강점자 유리' },
  { name: '심리학과', track: '인문', cutOffset: 0.9, quota: 24, groupOffset: 1, competitionBase: 5.5, turnoverBase: 68, note: '인문·사회계열 인기 전공 · 소수 정예 선발' },
  { name: '행정학과', track: '인문', cutOffset: 0.4, quota: 32, groupOffset: 2, competitionBase: 4.5, turnoverBase: 76, note: '공직·공기업 진로 선호 학과' },
  { name: '정치외교학과', track: '인문', cutOffset: 0.3, quota: 28, groupOffset: 0, competitionBase: 4.4, turnoverBase: 70 },
  { name: '국제통상·무역학과', track: '인문', cutOffset: 0.2, quota: 36, groupOffset: 1, competitionBase: 4.7, turnoverBase: 82, note: '영어 활용 및 글로벌 무역 실무 연계' },
  { name: '사회학과', track: '인문', cutOffset: -0.1, quota: 25, groupOffset: 2, competitionBase: 4.3, turnoverBase: 70 },
  { name: '영어영문학과', track: '인문', cutOffset: -0.3, quota: 38, groupOffset: 0, competitionBase: 4.6, turnoverBase: 78, note: '영어 우수 등급자 선호 및 어문계열 핵심' },
  { name: '국어국문학과', track: '인문', cutOffset: -0.7, quota: 30, groupOffset: 1, competitionBase: 4.2, turnoverBase: 74 },
  { name: '사학과', track: '인문', cutOffset: -0.8, quota: 24, groupOffset: 2, competitionBase: 4.1, turnoverBase: 68 },
  { name: '철학과', track: '인문', cutOffset: -1.1, quota: 20, groupOffset: 0, competitionBase: 4.0, turnoverBase: 72 },
  { name: '자유전공학부', track: '자유전공', cutOffset: 1.2, quota: 54, groupOffset: 2, competitionBase: 5.6, turnoverBase: 105, note: '입학 후 전공 자율 선택 가능 · 최근 모집 확대' },
];

const SCIENCE_CORE: DeptTemplate[] = [
  { name: '컴퓨터공학과', track: '자연', cutOffset: 1.6, quota: 52, groupOffset: 0, competitionBase: 5.2, turnoverBase: 98, note: 'IT/SW 최고 인기 공학 전공 · 수학 비중 우수' },
  { name: '소프트웨어·AI학과', track: '자연', cutOffset: 1.4, quota: 38, groupOffset: 2, competitionBase: 5.4, turnoverBase: 102, note: '인공지능·데이터 특화 전공' },
  { name: '전자공학과', track: '자연', cutOffset: 1.2, quota: 58, groupOffset: 1, competitionBase: 4.9, turnoverBase: 92, note: '반도체·회로 산업 연계 취업률 우수' },
  { name: '화학공학과', track: '자연', cutOffset: 0.9, quota: 42, groupOffset: 0, competitionBase: 4.7, turnoverBase: 86, note: '배터리·정밀화학·소재 분야 핵심' },
  { name: '기계공학과', track: '자연', cutOffset: 0.6, quota: 56, groupOffset: 1, competitionBase: 4.5, turnoverBase: 84, note: '모빌리티·로봇·전통 공대 기간학과' },
  { name: '신소재공학과', track: '자연', cutOffset: 0.5, quota: 38, groupOffset: 2, competitionBase: 4.6, turnoverBase: 82 },
  { name: '생명과학·바이오공학과', track: '자연', cutOffset: 0.4, quota: 34, groupOffset: 0, competitionBase: 4.8, turnoverBase: 80, note: '의약·바이오 연구 연계 전공' },
  { name: '산업공학과', track: '자연', cutOffset: 0.2, quota: 30, groupOffset: 1, competitionBase: 4.4, turnoverBase: 78 },
  { name: '건축학부', track: '자연', cutOffset: 0.1, quota: 34, groupOffset: 2, competitionBase: 4.9, turnoverBase: 88, note: '5년제 건축학 인증 과정 포함' },
  { name: '수학·통계학과', track: '자연', cutOffset: 0.0, quota: 32, groupOffset: 0, competitionBase: 4.5, turnoverBase: 76, note: '금융·데이터 분석 진로 연계 강점' },
  { name: '물리학과', track: '자연', cutOffset: -0.5, quota: 26, groupOffset: 1, competitionBase: 4.2, turnoverBase: 72 },
  { name: '화학과', track: '자연', cutOffset: -0.4, quota: 28, groupOffset: 2, competitionBase: 4.3, turnoverBase: 75 },
  { name: '토목환경공학과', track: '자연', cutOffset: -1.0, quota: 32, groupOffset: 0, competitionBase: 4.1, turnoverBase: 80, note: '공대 내 안정적 합격선 형성' },
];

const EDUCATION_DEPTS: DeptTemplate[] = [
  { name: '국어교육과', track: '인문', cutOffset: 0.5, quota: 16, groupOffset: 0, competitionBase: 4.4, turnoverBase: 58, note: '중등 정교사 2급 자격 취득' },
  { name: '영어교육과', track: '인문', cutOffset: 0.7, quota: 16, groupOffset: 1, competitionBase: 4.6, turnoverBase: 60, note: '영어 성적 우수자 강세' },
  { name: '수학교육과', track: '자연', cutOffset: 0.6, quota: 18, groupOffset: 2, competitionBase: 4.5, turnoverBase: 62, note: '미적분/기하 선택자 유리' },
];

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295; // 0..1
}

function round1(val: number): number {
  return Number(Math.min(99.8, Math.max(35, val)).toFixed(1));
}

function buildYearlyResults(
  seedKey: string,
  baseCut70: number,
  quota: number,
  compBase: number,
  turnoverBase: number,
  group: AdmissionGroup
): [YearlyCutResult, YearlyCutResult, YearlyCutResult] {
  const h1 = deterministicHash(seedKey + '24');
  const h2 = deterministicHash(seedKey + '25');
  const groupCompBoost = group === '다군' ? 4.8 : group === '나군' ? 0.3 : 0;
  const groupTurnBoost = group === '다군' ? 95 : 0;

  const cut24 = round1(baseCut70 - 0.35 + (h1 - 0.5) * 0.4);
  const cut25 = round1(baseCut70 + 0.1 + (h2 - 0.5) * 0.35);
  const cut26 = round1(baseCut70);

  const spread = baseCut70 >= 95 ? 0.5 : baseCut70 >= 85 ? 0.8 : 1.2;

  const makeRow = (
    year: number,
    cut70: number,
    qDelta: number,
    compDelta: number
  ): YearlyCutResult => {
    const q = Math.max(8, quota + qDelta);
    const comp = Number(
      Math.max(2.3, compBase + groupCompBoost + compDelta).toFixed(1)
    );
    const turnPct = Math.max(20, turnoverBase + groupTurnBoost);
    return {
      year,
      quota: q,
      competitionRate: comp,
      additionalPassRank: Math.max(2, Math.round((q * turnPct) / 100)),
      cut70Percentile: cut70,
      avgPercentile: round1(cut70 + spread * 0.85),
      minPercentile: round1(cut70 - spread * 0.95),
    };
  };

  return [
    makeRow(2024, cut24, -2, -0.3),
    makeRow(2025, cut25, 0, 0.2),
    makeRow(2026, cut26, 0, 0),
  ];
}

const UNIVERSITY_PROFILES: UniversityProfile[] = [
  // ================= 서울권 (26개 4년제) =================
  {
    code: 'snu',
    university: '서울대학교',
    region: '서울권',
    city: '서울 관악',
    baseCut: 98.2,
    groups: ['나군'],
    humanitiesWeights: { korean: 33.3, math: 40.0, inquiry: 26.7, english: 0, englishPenaltyPerGrade: 0.6, historyPenaltyStartGrade: 3, historyPenaltyPerGrade: 0.4, inquiryCount: 2 },
    scienceWeights: { korean: 33.3, math: 40.0, inquiry: 26.7, english: 0, englishPenaltyPerGrade: 0.6, historyPenaltyStartGrade: 3, historyPenaltyPerGrade: 0.4, mathCalculusBonus: 1.5, scienceInquiryBonus: 0.9, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 99.6,
  },
  {
    code: 'yonsei',
    university: '연세대학교',
    region: '서울권',
    city: '서울 서대문',
    baseCut: 95.8,
    groups: ['가군'],
    humanitiesWeights: { korean: 33.3, math: 33.3, inquiry: 16.7, english: 16.7, englishPenaltyPerGrade: 1.6, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.5, inquiryCount: 2 },
    scienceWeights: { korean: 22.2, math: 33.3, inquiry: 33.3, english: 11.2, englishPenaltyPerGrade: 1.5, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.5, mathCalculusBonus: 1.6, scienceInquiryBonus: 1.1, inquiryCount: 2 },
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.5,
  },
  {
    code: 'korea',
    university: '고려대학교',
    region: '서울권',
    city: '서울 성북',
    baseCut: 95.6,
    groups: ['가군', '다군'],
    humanitiesWeights: { korean: 35.7, math: 35.7, inquiry: 28.6, english: 0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.4, inquiryCount: 2 },
    scienceWeights: { korean: 31.3, math: 37.5, inquiry: 31.2, english: 0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.4, mathCalculusBonus: 1.2, scienceInquiryBonus: 0.9, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.3,
  },
  {
    code: 'sogang',
    university: '서강대학교',
    region: '서울권',
    city: '서울 마포',
    baseCut: 93.4,
    groups: ['나군'],
    humanitiesWeights: { korean: 36.7, math: 43.3, inquiry: 20.0, english: 0, englishPenaltyPerGrade: 0.5, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, inquiryCount: 2 },
    scienceWeights: { korean: 36.7, math: 43.3, inquiry: 20.0, english: 0, englishPenaltyPerGrade: 0.5, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.2, scienceInquiryBonus: 0.8, inquiryCount: 2 },
  },
  {
    code: 'skku',
    university: '성균관대학교',
    region: '서울권',
    city: '서울 종로',
    baseCut: 93.6,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 35.0, inquiry: 20.0, english: 10.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 30.0, math: 40.0, inquiry: 20.0, english: 10.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.3, scienceInquiryBonus: 0.9, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    medicalGroup: '가군',
    medicalCut: 99.3,
    extraDepts: [
      { name: '반도체시스템공학과', track: '자연', cutOffset: 1.8, quota: 32, groupOffset: 0, competitionBase: 5.2, turnoverBase: 120, note: '삼성전자 계약학과' },
      { name: '글로벌경영학과', track: '인문', cutOffset: 1.2, quota: 34, groupOffset: 2, competitionBase: 10.2, turnoverBase: 145, note: '다군 최상위권 집중' },
    ],
  },
  {
    code: 'hanyang',
    university: '한양대학교',
    region: '서울권',
    city: '서울 성동',
    baseCut: 93.0,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 30.0, inquiry: 25.0, english: 10.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 40.0, inquiry: 25.0, english: 10.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.2, scienceInquiryBonus: 0.8, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.1,
  },
  {
    code: 'cau',
    university: '중앙대학교',
    region: '서울권',
    city: '서울 동작',
    baseCut: 91.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 40.0, inquiry: 25.0, english: 0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 45.0, inquiry: 30.0, english: 0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.1, scienceInquiryBonus: 0.8, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.0,
  },
  {
    code: 'khu',
    university: '경희대학교',
    region: '서울권',
    city: '서울 동대문',
    baseCut: 89.2,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 1.1, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.4, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 30.0, english: 15.0, englishPenaltyPerGrade: 1.1, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.4, mathCalculusBonus: 1.0, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasMedical: true,
    hasDental: true,
    hasOriental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 99.0,
    extraDepts: [
      { name: '호텔경영학과', track: '인문', cutOffset: 0.6, quota: 46, groupOffset: 0, competitionBase: 4.7, turnoverBase: 72, note: '경희대 특성화 간판 학과' },
    ],
  },
  {
    code: 'hufs',
    university: '한국외국어대학교',
    region: '서울권',
    city: '서울 동대문',
    baseCut: 88.6,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 1.2, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 1.1, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasEducation: true,
    extraDepts: [
      { name: 'LD학부(Language & Diplomacy)', track: '인문', cutOffset: 2.2, quota: 18, groupOffset: 0, competitionBase: 5.5, turnoverBase: 80, note: '외교·국제기구 특화 학부' },
      { name: 'LT학부(Language & Trade)', track: '인문', cutOffset: 1.8, quota: 16, groupOffset: 1, competitionBase: 5.2, turnoverBase: 75, note: '국제통상 특화 학부' },
    ],
  },
  {
    code: 'uos',
    university: '서울시립대학교',
    region: '서울권',
    city: '서울 동대문',
    baseCut: 88.8,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 32.0, math: 32.0, inquiry: 16.0, english: 20.0, englishPenaltyPerGrade: 1.4, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.4, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.0, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    extraDepts: [
      { name: '세무학과', track: '인문', cutOffset: 1.3, quota: 28, groupOffset: 0, competitionBase: 4.3, turnoverBase: 62, note: '서울시립대 대표 간판 학과' },
      { name: '도시행정학과', track: '인문', cutOffset: 0.8, quota: 22, groupOffset: 1, competitionBase: 4.5, turnoverBase: 65 },
    ],
  },
  {
    code: 'ewha',
    university: '이화여자대학교',
    region: '서울권',
    city: '서울 서대문',
    baseCut: 90.2,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.2, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.2, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.0, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 98.7,
  },
  {
    code: 'konkuk',
    university: '건국대학교',
    region: '서울권',
    city: '서울 광진',
    baseCut: 87.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 30.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasVet: true,
  },
  {
    code: 'dongguk',
    university: '동국대학교',
    region: '서울권',
    city: '서울 중구',
    baseCut: 86.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasPharmacy: true,
    extraDepts: [
      { name: '경찰행정학부', track: '인문', cutOffset: 1.9, quota: 26, groupOffset: 0, competitionBase: 5.3, turnoverBase: 65, note: '전국 경찰간부·공공기관 배출 상위' },
    ],
  },
  {
    code: 'hongik',
    university: '홍익대학교',
    region: '서울권',
    city: '서울 마포',
    baseCut: 84.8,
    groups: ['다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 30.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
  },
  {
    code: 'sookmyung',
    university: '숙명여자대학교',
    region: '서울권',
    city: '서울 용산',
    baseCut: 83.8,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasPharmacy: true,
  },
  {
    code: 'kookmin',
    university: '국민대학교',
    region: '서울권',
    city: '서울 성북',
    baseCut: 81.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 30.0, inquiry: 30.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    extraDepts: [
      { name: '자동차공학과', track: '자연', cutOffset: 1.0, quota: 40, groupOffset: 0, competitionBase: 4.8, turnoverBase: 82, note: '국내 대표 자동차공학 특성화' },
    ],
  },
  {
    code: 'ssu',
    university: '숭실대학교',
    region: '서울권',
    city: '서울 동작',
    baseCut: 81.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.5, inquiryCount: 2 },
  },
  {
    code: 'sejong',
    university: '세종대학교',
    region: '서울권',
    city: '서울 광진',
    baseCut: 80.4,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    extraDepts: [
      { name: '호텔관광외식경영학부', track: '인문', cutOffset: 0.6, quota: 48, groupOffset: 1, competitionBase: 5.1, turnoverBase: 72 },
    ],
  },
  {
    code: 'seoultech',
    university: '서울과학기술대학교',
    region: '서울권',
    city: '서울 노원',
    baseCut: 79.8,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
  },
  {
    code: 'kwangwoon',
    university: '광운대학교',
    region: '서울권',
    city: '서울 노원',
    baseCut: 76.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.4, inquiryCount: 2 },
  },
  {
    code: 'mju',
    university: '명지대학교',
    region: '서울권',
    city: '서울 서대문 / 용인',
    baseCut: 74.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, scienceInquiryBonus: 0.4, inquiryCount: 1 },
  },
  {
    code: 'smu',
    university: '상명대학교',
    region: '서울권',
    city: '서울 종로',
    baseCut: 73.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 1 },
  },
  {
    code: 'cuk',
    university: '가톨릭대학교',
    region: '서울권',
    city: '서울 서초 / 부천',
    baseCut: 75.0,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 1 },
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.3,
  },
  {
    code: 'sungshin',
    university: '성신여자대학교',
    region: '서울권',
    city: '서울 성북',
    baseCut: 76.2,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasNursing: true,
  },
  {
    code: 'hansung',
    university: '한성대학교',
    region: '서울권',
    city: '서울 성북',
    baseCut: 67.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
  },
  {
    code: 'swu',
    university: '서울여자대학교',
    region: '서울권',
    city: '서울 노원',
    baseCut: 71.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
  },

  // ================= 수도권 (경기·인천 11개 4년제) =================
  {
    code: 'ajou',
    university: '아주대학교',
    region: '수도권',
    city: '경기 수원',
    baseCut: 82.4,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 40.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.1, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.8,
  },
  {
    code: 'inha',
    university: '인하대학교',
    region: '수도권',
    city: '인천 미추홀',
    baseCut: 80.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.7,
    extraDepts: [
      { name: '항공우주공학과', track: '자연', cutOffset: 1.0, quota: 30, groupOffset: 0, competitionBase: 4.8, turnoverBase: 78, note: '인하대 특성화 간판 공대' },
      { name: '아태물류학부', track: '인문', cutOffset: 0.6, quota: 32, groupOffset: 1, competitionBase: 5.0, turnoverBase: 72 },
    ],
  },
  {
    code: 'gachon',
    university: '가천대학교',
    region: '수도권',
    city: '경기 성남',
    baseCut: 75.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 1 },
    hasMedical: true,
    hasOriental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 98.9,
  },
  {
    code: 'dankook',
    university: '단국대학교(죽전)',
    region: '수도권',
    city: '경기 용인',
    baseCut: 75.4,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.4, inquiryCount: 2 },
    hasEducation: true,
  },
  {
    code: 'kau',
    university: '한국항공대학교',
    region: '수도권',
    city: '경기 고양',
    baseCut: 77.6,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.1, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 1.1, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    extraDepts: [
      { name: '항공운학과', track: '자연', cutOffset: 3.4, quota: 18, groupOffset: 0, competitionBase: 4.9, turnoverBase: 60, note: '항공조종사 양성 · 신체검사 확인 필수' },
    ],
  },
  {
    code: 'inu',
    university: '인천대학교',
    region: '수도권',
    city: '인천 연수',
    baseCut: 72.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, scienceInquiryBonus: 0.4, inquiryCount: 1 },
    hasEducation: true,
  },
  {
    code: 'kyonggi',
    university: '경기대학교',
    region: '수도권',
    city: '경기 수원',
    baseCut: 67.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
  },
  {
    code: 'tukorea',
    university: '한국공학대학교',
    region: '수도권',
    city: '경기 시흥',
    baseCut: 66.4,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 1 },
  },
  {
    code: 'suwon',
    university: '수원대학교',
    region: '수도권',
    city: '경기 화성',
    baseCut: 59.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    hasNursing: true,
  },
  {
    code: 'kangnam',
    university: '강남대학교',
    region: '수도권',
    city: '경기 용인',
    baseCut: 57.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
  },

  // ================= 지방거점국립대 (9개 4년제) =================
  {
    code: 'pnu',
    university: '부산대학교',
    region: '지방거점국립대',
    city: '부산 금정',
    baseCut: 80.2,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.5,
  },
  {
    code: 'knu',
    university: '경북대학교',
    region: '지방거점국립대',
    city: '대구 북구',
    baseCut: 79.4,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 37.5, inquiry: 25.0, english: 12.5, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.5,
  },
  {
    code: 'cnu',
    university: '충남대학교',
    region: '지방거점국립대',
    city: '대전 유성',
    baseCut: 76.2,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 40.0, inquiry: 25.0, english: 10.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.2,
  },
  {
    code: 'jnu',
    university: '전남대학교',
    region: '지방거점국립대',
    city: '광주 북구',
    baseCut: 72.6,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.0,
  },
  {
    code: 'jbnu',
    university: '전북대학교',
    region: '지방거점국립대',
    city: '전북 전주',
    baseCut: 70.6,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.9,
  },
  {
    code: 'cbnu',
    university: '충북대학교',
    region: '지방거점국립대',
    city: '충북 청주',
    baseCut: 71.2,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.4, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.9,
  },
  {
    code: 'kangwon',
    university: '강원대학교',
    region: '지방거점국립대',
    city: '강원 춘천',
    baseCut: 63.4,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 30.0, inquiry: 30.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.6,
  },
  {
    code: 'gnu',
    university: '경상국립대학교',
    region: '지방거점국립대',
    city: '경남 진주',
    baseCut: 62.6,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.6,
  },
  {
    code: 'jeju',
    university: '제주대학교',
    region: '지방거점국립대',
    city: '제주 제주시',
    baseCut: 61.5,
    groups: ['나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 20.0, inquiry: 25.0, english: 25.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 30.0, inquiry: 25.0, english: 25.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    hasVet: true,
    hasNursing: true,
    medicalGroup: '다군',
    medicalCut: 97.7,
  },

  // ================= 충청·강원권 (7개 4년제) =================
  {
    code: 'koreatech',
    university: '한국기술교육대학교',
    region: '충청·강원권',
    city: '충남 천안',
    baseCut: 74.0,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
  },
  {
    code: 'sch',
    university: '순천향대학교',
    region: '충청·강원권',
    city: '충남 아산',
    baseCut: 66.2,
    groups: ['나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 20.0, math: 30.0, inquiry: 30.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '다군',
    medicalCut: 98.3,
  },
  {
    code: 'hallym',
    university: '한림대학교',
    region: '충청·강원권',
    city: '강원 춘천',
    baseCut: 64.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 30.0, math: 40.0, inquiry: 20.0, english: 10.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.3, mathCalculusBonus: 1.0, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 98.4,
  },
  {
    code: 'dankook_ch',
    university: '단국대학교(천안)',
    region: '충청·강원권',
    city: '충남 천안',
    baseCut: 65.4,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '다군',
    medicalCut: 98.2,
  },
  {
    code: 'yonsei_mirae',
    university: '연세대학교(미래)',
    region: '충청·강원권',
    city: '강원 원주',
    baseCut: 65.0,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 25.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 98.1,
  },
  {
    code: 'hannam',
    university: '한남대학교',
    region: '충청·강원권',
    city: '대전 대덕',
    baseCut: 56.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 35.0, math: 20.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    hasNursing: true,
  },

  // ================= 영남·호남권 (9개 4년제) =================
  {
    code: 'pknu',
    university: '부경대학교',
    region: '영남·호남권',
    city: '부산 남구',
    baseCut: 71.0,
    groups: ['가군', '나군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.4, inquiryCount: 2 },
  },
  {
    code: 'ulsan',
    university: '울산대학교',
    region: '영남·호남권',
    city: '울산 남구',
    baseCut: 65.8,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 20.0, math: 35.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 1.0, scienceInquiryBonus: 0.7, inquiryCount: 2 },
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 99.1,
  },
  {
    code: 'handong',
    university: '한동대학교',
    region: '영남·호남권',
    city: '경북 포항',
    baseCut: 73.2,
    groups: ['나군'],
    humanitiesWeights: { korean: 30.0, math: 30.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 20.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, inquiryCount: 1 },
  },
  {
    code: 'yu',
    university: '영남대학교',
    region: '영남·호남권',
    city: '경북 경산',
    baseCut: 64.0,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 30.0, english: 10.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.9, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasEducation: true,
    hasMedical: true,
    hasPharmacy: true,
    medicalGroup: '다군',
    medicalCut: 98.2,
  },
  {
    code: 'kmu',
    university: '계명대학교',
    region: '영남·호남권',
    city: '대구 달서',
    baseCut: 61.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 20.0, english: 25.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 25.0, inquiry: 25.0, english: 25.0, englishPenaltyPerGrade: 1.0, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasMedical: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '다군',
    medicalCut: 98.2,
  },
  {
    code: 'donga',
    university: '동아대학교',
    region: '영남·호남권',
    city: '부산 사하',
    baseCut: 60.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.6, inquiryCount: 2 },
    hasMedical: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.8,
  },
  {
    code: 'chosun',
    university: '조선대학교',
    region: '영남·호남권',
    city: '광주 동구',
    baseCut: 58.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 30.0, math: 25.0, inquiry: 25.0, english: 20.0, englishPenaltyPerGrade: 0.8, historyPenaltyStartGrade: 5, historyPenaltyPerGrade: 0.2, inquiryCount: 1 },
    scienceWeights: { korean: 25.0, math: 35.0, inquiry: 25.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.8, scienceInquiryBonus: 0.6, inquiryCount: 2 },
    hasMedical: true,
    hasDental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '가군',
    medicalCut: 97.7,
  },
  {
    code: 'wonkwang',
    university: '원광대학교',
    region: '영남·호남권',
    city: '전북 익산',
    baseCut: 57.5,
    groups: ['가군', '나군', '다군'],
    humanitiesWeights: { korean: 28.6, math: 28.6, inquiry: 28.6, english: 14.2, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, inquiryCount: 2 },
    scienceWeights: { korean: 25.0, math: 30.0, inquiry: 30.0, english: 15.0, englishPenaltyPerGrade: 0.9, historyPenaltyStartGrade: 4, historyPenaltyPerGrade: 0.2, mathCalculusBonus: 0.7, scienceInquiryBonus: 0.5, inquiryCount: 2 },
    hasMedical: true,
    hasDental: true,
    hasOriental: true,
    hasPharmacy: true,
    hasNursing: true,
    medicalGroup: '나군',
    medicalCut: 97.8,
  },
];

function buildAllDepartments(): Department[] {
  const departments: Department[] = [];

  for (const univ of UNIVERSITY_PROFILES) {
    const templates: DeptTemplate[] = [
      ...HUMANITIES_CORE,
      ...SCIENCE_CORE,
      ...(univ.hasEducation ? EDUCATION_DEPTS : []),
      ...(univ.extraDepts ?? []),
    ];

    // Medical / Health / Pharmacy / Vet / Nursing specialized departments
    if (univ.hasMedical) {
      const mCut = univ.medicalCut ?? 98.4;
      departments.push({
        id: `${univ.code}-med`,
        university: univ.university,
        department: '의예과',
        region: univ.region,
        city: univ.city,
        group: univ.medicalGroup ?? univ.groups[0],
        track: '의약학',
        quota2026: 32,
        mockApplicantsCount: 156,
        expectedCompetition: univ.medicalGroup === '다군' ? 16.4 : 4.9,
        turnoverRate: univ.medicalGroup === '다군' ? 245 : 75,
        weights: univ.scienceWeights,
        recommendedSubjectsNote: '최상위권 의학계열 · 미적분/기하 및 과탐 가산점 영향 큼',
        yearlyResults: buildYearlyResults(`${univ.code}-med`, mCut, 32, 4.9, 75, univ.medicalGroup ?? univ.groups[0]),
      });
    }

    if (univ.hasDental) {
      const dCut = (univ.medicalCut ?? 98.2) - 1.4;
      const g = univ.groups[0];
      departments.push({
        id: `${univ.code}-dent`,
        university: univ.university,
        department: '치의예과',
        region: univ.region,
        city: univ.city,
        group: g,
        track: '의약학',
        quota2026: 22,
        mockApplicantsCount: 98,
        expectedCompetition: 5.4,
        turnoverRate: 88,
        weights: univ.scienceWeights,
        recommendedSubjectsNote: '치의예 선발 · 과탐 및 수학 비중 높음',
        yearlyResults: buildYearlyResults(`${univ.code}-dent`, dCut, 22, 5.4, 88, g),
      });
    }

    if (univ.hasOriental) {
      const oCut = (univ.medicalCut ?? 98.0) - 2.3;
      const g = univ.groups[1] ?? univ.groups[0];
      departments.push({
        id: `${univ.code}-oriental`,
        university: univ.university,
        department: '한의예과',
        region: univ.region,
        city: univ.city,
        group: g,
        track: '의약학',
        quota2026: 18,
        mockApplicantsCount: 88,
        expectedCompetition: 6.2,
        turnoverRate: 92,
        weights: univ.humanitiesWeights,
        recommendedSubjectsNote: '한의예과 · 인문/자연 교차 지원 가능 대학 다수',
        yearlyResults: buildYearlyResults(`${univ.code}-oriental`, oCut, 18, 6.2, 92, g),
      });
    }

    if (univ.hasPharmacy) {
      const pCut = Math.max(94.5, univ.baseCut >= 90 ? 96.4 : 95.6);
      const g = univ.groups[1] ?? univ.groups[0];
      departments.push({
        id: `${univ.code}-pharm`,
        university: univ.university,
        department: '약학과',
        region: univ.region,
        city: univ.city,
        group: g,
        track: '의약학',
        quota2026: 24,
        mockApplicantsCount: 118,
        expectedCompetition: 6.1,
        turnoverRate: 102,
        weights: univ.scienceWeights,
        recommendedSubjectsNote: '6년제 약학부 · 과탐/수학 반영비율 우수',
        yearlyResults: buildYearlyResults(`${univ.code}-pharm`, pCut, 24, 6.1, 102, g),
      });
    }

    if (univ.hasVet) {
      const vCut = univ.code === 'snu' ? 97.6 : univ.code === 'konkuk' ? 95.8 : 93.8;
      const g = univ.groups[0];
      departments.push({
        id: `${univ.code}-vet`,
        university: univ.university,
        department: '수의예과',
        region: univ.region,
        city: univ.city,
        group: g,
        track: '의약학',
        quota2026: 18,
        mockApplicantsCount: 86,
        expectedCompetition: 5.8,
        turnoverRate: 88,
        weights: univ.scienceWeights,
        recommendedSubjectsNote: '전국 10개 수의예과 중 하나 · 충원율 양호',
        yearlyResults: buildYearlyResults(`${univ.code}-vet`, vCut, 18, 5.8, 88, g),
      });
    }

    if (univ.hasNursing) {
      const nCut = Math.min(93.8, univ.baseCut + 2.4);
      const g = univ.groups[univ.groups.length - 1];
      departments.push({
        id: `${univ.code}-nursing`,
        university: univ.university,
        department: '간호학과',
        region: univ.region,
        city: univ.city,
        group: g,
        track: '의약학',
        quota2026: 36,
        mockApplicantsCount: 116,
        expectedCompetition: g === '다군' ? 9.4 : 5.1,
        turnoverRate: g === '다군' ? 160 : 82,
        weights: univ.scienceWeights,
        recommendedSubjectsNote: '부속병원·보건의료 취업 강점 · 인문/자연 교차 가능',
        yearlyResults: buildYearlyResults(`${univ.code}-nursing`, nCut, 36, 5.1, 82, g),
      });
    }

    // Standard departments
    const seenNames = new Set(departments.filter((d) => d.university === univ.university).map((d) => d.department));
    for (const tpl of templates) {
      if (seenNames.has(tpl.name)) continue;
      seenNames.add(tpl.name);

      const group = univ.groups[tpl.groupOffset % univ.groups.length];
      const cut = round1(univ.baseCut + tpl.cutOffset);
      const weights =
        tpl.track === '자연' ? univ.scienceWeights : univ.humanitiesWeights;
      const isDa = group === '다군';
      const comp = Number(
        (tpl.competitionBase + (isDa ? 4.8 : 0)).toFixed(1)
      );
      const turn = tpl.turnoverBase + (isDa ? 95 : 0);
      const id = `${univ.code}-${tpl.name.replace(/[^a-zA-Z0-9가-힣]/g, '')}`;

      departments.push({
        id,
        university: univ.university,
        department: tpl.name,
        region: univ.region,
        city: univ.city,
        group,
        track: tpl.track,
        quota2026: tpl.quota,
        mockApplicantsCount: Math.round(tpl.quota * (comp * 0.75)),
        expectedCompetition: comp,
        turnoverRate: turn,
        weights,
        recommendedSubjectsNote:
          tpl.note ??
          (tpl.track === '자연'
            ? '수학·탐구 반영비율 확인 및 미적분/과탐 가산점 체크 권장'
            : '국어·수학·영어 영역별 반영비율에 따른 유불리 확인 권장'),
        yearlyResults: buildYearlyResults(
          id,
          cut,
          tpl.quota,
          tpl.competitionBase,
          tpl.turnoverBase,
          group
        ),
      });
    }
  }

  return departments;
}

export const UNIVERSITIES_DATA: Department[] = buildAllDepartments();
