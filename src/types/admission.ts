export type KoreanSubject = '화법과 작문' | '언어와 매체';
export type MathSubject = '확률과 통계' | '미적분' | '기하';

export type InquiryCategory = '사회탐구' | '과학탐구';

export interface StudentScores {
  koreanSubject: KoreanSubject;
  koreanPercentile: number;
  mathSubject: MathSubject;
  mathPercentile: number;
  englishPercentile: number;
  englishGrade: number;
  historyPercentile: number;
  historyGrade: number;
  inquiry1Name: string;
  inquiry1Category: InquiryCategory;
  inquiry1Percentile: number;
  inquiry2Name: string;
  inquiry2Category: InquiryCategory;
  inquiry2Percentile: number;
}

export type AdmissionGroup = '가군' | '나군' | '다군';

export type RegionCategory =
  | '서울권'
  | '수도권'
  | '지방거점국립대'
  | '충청·강원권'
  | '영남·호남권';

export type AcademicTrack = '인문' | '자연' | '의약학' | '자유전공';

export interface YearlyCutResult {
  year: number; // e.g. 2024, 2025, 2026
  quota: number; // 모집인원
  competitionRate: number; // 경쟁률
  additionalPassRank: number; // 충원합격 최종 예비순위
  cut70Percentile: number; // 최종등록자 70% 컷 (국수탐 평균 백분위)
  avgPercentile: number; // 최종등록자 평균 백분위
  minPercentile: number; // 추합 최종등록 최저 백분위
}

export interface ScoreWeights {
  korean: number; // percentage weight e.g. 30
  math: number; // e.g. 35
  inquiry: number; // e.g. 25
  english: number; // e.g. 10 (or penalty weight)
  englishPenaltyPerGrade: number; // percentile-equivalent deduction per grade below 1
  historyPenaltyStartGrade: number; // e.g. 4 means deduction starts at grade 5
  historyPenaltyPerGrade: number; // deduction per grade past start
  mathCalculusBonus?: number; // extra percentile-equivalent bonus for 미적분/기하
  scienceInquiryBonus?: number; // extra percentile-equivalent bonus per 과학탐구 subject
  inquiryCount: 1 | 2; // reflects top 1 or avg of 2
}

export interface Department {
  id: string;
  university: string;
  department: string;
  region: RegionCategory;
  city: string;
  group: AdmissionGroup;
  track: AcademicTrack;
  quota2026: number;
  mockApplicantsCount: number; // simulated live mock applicants pool
  expectedCompetition: number;
  turnoverRate: number; // 충원율 (%) e.g. 85 means 85% of quota gets additional passes
  weights: ScoreWeights;
  recommendedSubjectsNote: string;
  yearlyResults: [YearlyCutResult, YearlyCutResult, YearlyCutResult]; // 2024, 2025, 2026(예상/최근)
}

export type PassJudgment = '안정' | '적정' | '소신' | '상향' | '위험';

export interface AdvantageItem {
  type: 'advantage' | 'caution';
  shortLabel: string;
  detail: string;
}

export interface AdmissionEvaluation {
  department: Department;
  userConvertedPercentile: number; // Weighted percentile with bonuses/penalties
  targetCut70: number; // Baseline 70% cut from recent 3-year trend
  targetMinCut: number; // Baseline final additional pass cut
  scoreDiff: number; // userConvertedPercentile - targetCut70
  probability: number; // 1 ~ 99%
  judgment: PassJudgment;
  simulatedRank: number; // Simulated rank among mockApplicantsCount + 1
  simulatedTotalApplicants: number;
  advantages: AdvantageItem[];
  subjectBreakdown: {
    koreanContrib: number;
    mathContrib: number;
    inquiryContrib: number;
    englishImpact: number;
    historyImpact: number;
    bonusImpact: number;
  };
}

export interface MockApplications {
  가군: Department | null;
  나군: Department | null;
  다군: Department | null;
}

export type RoundOutcomeStatus = '최초합격' | '추가합격' | '불합격';

export interface SimulationRoundOutcome {
  group: AdmissionGroup;
  evaluation: AdmissionEvaluation;
  status: RoundOutcomeStatus;
  waitlistNumber?: number; // e.g., 예비 12번
  finalPassRound?: string; // e.g., 1차 충원, 최종 충원
}
