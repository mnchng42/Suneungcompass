import {
  AdmissionEvaluation,
  AdmissionGroup,
  AdvantageItem,
  Department,
  MockApplications,
  PassJudgment,
  SimulationRoundOutcome,
  StudentScores,
} from '../types/admission';

/**
 * 백분위 -> 수능 등급 변환 (상대평가/절대평가 근사 기준)
 */
export function percentileToGrade(percentile: number): number {
  if (percentile >= 96) return 1;
  if (percentile >= 89) return 2;
  if (percentile >= 77) return 3;
  if (percentile >= 60) return 4;
  if (percentile >= 40) return 5;
  if (percentile >= 23) return 6;
  if (percentile >= 11) return 7;
  if (percentile >= 4) return 8;
  return 9;
}

/**
 * 등급 -> 대표 백분위 변환
 */
export function gradeToRepresentativePercentile(grade: number): number {
  const map: Record<number, number> = {
    1: 98,
    2: 92,
    3: 82,
    4: 68,
    5: 50,
    6: 31,
    7: 17,
    8: 7,
    9: 2,
  };
  return map[grade] ?? 50;
}

/**
 * 학생의 국·수·탐 단순 평균 백분위 계산
 */
export function getCoreAveragePercentile(scores: StudentScores): number {
  const inqAvg = (scores.inquiry1Percentile + scores.inquiry2Percentile) / 2;
  return Number(
    ((scores.koreanPercentile + scores.mathPercentile + inqAvg) / 3).toFixed(1)
  );
}

/**
 * 학생 성적과 학과 반영비율·가산점 조합에 따른 개인화된 유불리 포인트 생성
 */
function buildAdvantages(
  dept: Department,
  scores: StudentScores,
  englishImpact: number,
  bonusImpact: number
): AdvantageItem[] {
  const w = dept.weights;
  const items: AdvantageItem[] = [];
  const inqAvg = (scores.inquiry1Percentile + scores.inquiry2Percentile) / 2;
  const coreAvg = (scores.koreanPercentile + scores.mathPercentile + inqAvg) / 3;

  const sciCount =
    (scores.inquiry1Category === '과학탐구' ? 1 : 0) +
    (scores.inquiry2Category === '과학탐구' ? 1 : 0);

  // 1. 미적분/기하 가산점
  if (w.mathCalculusBonus && w.mathCalculusBonus > 0) {
    if (scores.mathSubject === '미적분' || scores.mathSubject === '기하') {
      items.push({
        type: 'advantage',
        shortLabel: `${scores.mathSubject} 가산점 유리`,
        detail: `${scores.mathSubject} 선택 가산점(+${w.mathCalculusBonus.toFixed(1)}점)이 적용되어 유리합니다.`,
      });
    } else if (dept.track === '자연' || dept.track === '의약학') {
      items.push({
        type: 'caution',
        shortLabel: '미적/기하 가산점 미적용',
        detail: `확률과 통계 응시로 미적분·기하 가산점(+${w.mathCalculusBonus.toFixed(1)}점)을 받지 못합니다.`,
      });
    }
  }

  // 2. 과학탐구 가산점
  if (w.scienceInquiryBonus && w.scienceInquiryBonus > 0) {
    if (sciCount > 0) {
      const gained = Number(((sciCount / 2) * w.scienceInquiryBonus).toFixed(2));
      items.push({
        type: 'advantage',
        shortLabel: '과탐 가산점 유리',
        detail: `과학탐구 ${sciCount}과목 응시 가산점(+${gained}점) 덕분에 경쟁력이 올라갑니다.`,
      });
    } else if (dept.track === '자연' || dept.track === '의약학') {
      items.push({
        type: 'caution',
        shortLabel: '과탐 가산점 미적용',
        detail: `사회탐구만 응시하여 과학탐구 가산점(+${w.scienceInquiryBonus.toFixed(1)}점)이 적용되지 않습니다.`,
      });
    }
  }

  // 3. 영어 성적 유불리
  if (scores.englishGrade <= 2) {
    if (w.english >= 15 || w.englishPenaltyPerGrade >= 1.1) {
      items.push({
        type: 'advantage',
        shortLabel: `영어 ${scores.englishGrade}등급 고반영 유리`,
        detail: `영어 반영비율(${w.english}%) 및 등급 간 점수 차가 커서 영어 ${scores.englishGrade}등급 성적이 매우 유리합니다.`,
      });
    } else if (scores.englishGrade === 1 && w.english >= 10) {
      items.push({
        type: 'advantage',
        shortLabel: '영어 1등급 감점 없음',
        detail: '영어 1등급 만점 반영으로 감점 없이 온전한 점수를 확보합니다.',
      });
    }
  } else if (scores.englishGrade >= 3) {
    if (w.englishPenaltyPerGrade <= 0.7 || w.english === 0) {
      items.push({
        type: 'advantage',
        shortLabel: `영어 ${scores.englishGrade}등급 감점 적어 유리`,
        detail: `영어 등급 간 감점 폭(${w.englishPenaltyPerGrade}점/등급)이 작아 영어 ${scores.englishGrade}등급 부담을 줄일 수 있습니다.`,
      });
    } else if (w.english >= 20 || w.englishPenaltyPerGrade >= 1.2) {
      items.push({
        type: 'caution',
        shortLabel: `영어 ${scores.englishGrade}등급 감점 주의`,
        detail: `영어 비중이 높아 ${scores.englishGrade}등급 기준 ${englishImpact.toFixed(1)}점 감점이 발생합니다.`,
      });
    }
  }

  // 4. 탐구 1과목 반영 유리
  const inqDiff = Math.abs(scores.inquiry1Percentile - scores.inquiry2Percentile);
  if (w.inquiryCount === 1) {
    if (inqDiff >= 4) {
      const bestInq = Math.max(scores.inquiry1Percentile, scores.inquiry2Percentile);
      items.push({
        type: 'advantage',
        shortLabel: '탐구 1과목만 반영 유리',
        detail: `탐구 중 높은 1과목(${bestInq}%)만 반영하므로 탐구 과목 간 편차 보완에 크게 유리합니다.`,
      });
    } else {
      items.push({
        type: 'advantage',
        shortLabel: '탐구 우수 1과목 반영',
        detail: '탐구 두 과목 중 상위 1과목만 반영하는 유리한 전형 구조입니다.',
      });
    }
  }

  // 5. 국어·수학·탐구 고비중 강점 / 저비중 약점 보완
  if (w.math >= 35 && scores.mathPercentile >= coreAvg + 2.5) {
    items.push({
      type: 'advantage',
      shortLabel: '수학 고비중 강점 유리',
      detail: `수학 반영비율(${w.math}%)이 높아 수학 ${scores.mathPercentile}% 강점이 크게 살아납니다.`,
    });
  } else if (w.math <= 25 && scores.mathPercentile <= coreAvg - 3) {
    items.push({
      type: 'advantage',
      shortLabel: '수학 비중 낮아 보완 유리',
      detail: `수학 비중이 ${w.math}%로 낮아 상대적으로 아쉬운 수학 점수를 만회하기 좋습니다.`,
    });
  }

  if (w.korean >= 33 && scores.koreanPercentile >= coreAvg + 2.5) {
    items.push({
      type: 'advantage',
      shortLabel: '국어 고비중 강점 유리',
      detail: `국어 반영비율(${w.korean}%)이 높아 국어 ${scores.koreanPercentile}% 고득점이 유리하게 작용합니다.`,
    });
  } else if (w.korean <= 22 && scores.koreanPercentile <= coreAvg - 3) {
    items.push({
      type: 'advantage',
      shortLabel: '국어 비중 낮아 보완 유리',
      detail: `국어 비중이 ${w.korean}%로 낮아 국어 점수 부담을 줄일 수 있습니다.`,
    });
  }

  if (w.inquiry >= 28 && inqAvg >= coreAvg + 2.5) {
    items.push({
      type: 'advantage',
      shortLabel: '탐구 고비중 강점 유리',
      detail: `탐구 반영비율(${w.inquiry}%)이 높아 탐구 성적이 빛을 발하는 학과입니다.`,
    });
  }

  // 6. 한국사 만점/무감점
  if (scores.historyGrade <= w.historyPenaltyStartGrade && scores.historyGrade >= 3) {
    items.push({
      type: 'advantage',
      shortLabel: `한국사 ${scores.historyGrade}등급 감점 없음`,
      detail: `한국사 ${w.historyPenaltyStartGrade}등급까지 감점이 없어 불이익이 없습니다.`,
    });
  }

  // Ensure bonusImpact isn't unused if neither math/sci matched cleanly
  if (items.length === 0 && bonusImpact > 0) {
    items.push({
      type: 'advantage',
      shortLabel: '선택과목 가산점 적용',
      detail: `선택과목 가산점(+${bonusImpact.toFixed(1)}점)이 반영됩니다.`,
    });
  }

  return items;
}

/**
 * 대학별 반영비율 및 가산점을 적용하여 학과별 환산 백분위와 합격 가능성(%) 계산
 */
export function evaluateDepartment(
  dept: Department,
  scores: StudentScores
): AdmissionEvaluation {
  const w = dept.weights;
  const inqScore =
    w.inquiryCount === 1
      ? Math.max(scores.inquiry1Percentile, scores.inquiry2Percentile)
      : (scores.inquiry1Percentile + scores.inquiry2Percentile) / 2;

  const coreWeightSum = w.korean + w.math + w.inquiry;
  const koreanContrib = (scores.koreanPercentile * w.korean) / coreWeightSum;
  const mathContrib = (scores.mathPercentile * w.math) / coreWeightSum;
  const inquiryContrib = (inqScore * w.inquiry) / coreWeightSum;

  const baseWeighted = koreanContrib + mathContrib + inquiryContrib;

  // English impact: 1등급은 기준점(0), 2등급 이하부터 대학별 감점
  const engGradeDiff = Math.max(0, scores.englishGrade - 1);
  const englishImpact = -Number((engGradeDiff * w.englishPenaltyPerGrade).toFixed(2));

  // History impact: 감점 시작 등급 초과 시 감점
  const histExcess = Math.max(0, scores.historyGrade - w.historyPenaltyStartGrade);
  const historyImpact = -Number((histExcess * w.historyPenaltyPerGrade).toFixed(2));

  // Math / Science bonuses
  let bonusImpact = 0;
  if (
    w.mathCalculusBonus &&
    (scores.mathSubject === '미적분' || scores.mathSubject === '기하')
  ) {
    bonusImpact += w.mathCalculusBonus;
  }
  if (w.scienceInquiryBonus) {
    const sciCount =
      (scores.inquiry1Category === '과학탐구' ? 1 : 0) +
      (scores.inquiry2Category === '과학탐구' ? 1 : 0);
    bonusImpact += (sciCount / 2) * w.scienceInquiryBonus;
  }
  bonusImpact = Number(bonusImpact.toFixed(2));

  const rawConverted = baseWeighted + englishImpact + historyImpact + bonusImpact;
  const userConvertedPercentile = Number(
    Math.min(100, Math.max(0, rawConverted)).toFixed(2)
  );

  // Target cutoffs from 3-year trend (weighted toward most recent year)
  const [y24, y25, y26] = dept.yearlyResults;
  const targetCut70 = Number(
    (y24.cut70Percentile * 0.2 + y25.cut70Percentile * 0.35 + y26.cut70Percentile * 0.45).toFixed(2)
  );
  const targetMinCut = Number(
    (y24.minPercentile * 0.2 + y25.minPercentile * 0.35 + y26.minPercentile * 0.45).toFixed(2)
  );

  const scoreDiff = Number((userConvertedPercentile - targetCut70).toFixed(2));

  const spread = Math.max(1.1, (targetCut70 - targetMinCut) * 1.45);
  const z = (userConvertedPercentile - (targetCut70 - 0.65)) / spread;
  const logistic = 1 / (1 + Math.exp(-z * 1.55));
  const probability = Math.min(99, Math.max(1, Math.round(logistic * 100)));

  let judgment: PassJudgment;
  if (probability >= 80) judgment = '안정';
  else if (probability >= 55) judgment = '적정';
  else if (probability >= 30) judgment = '소신';
  else if (probability >= 12) judgment = '상향';
  else judgment = '위험';

  const effectivePassSeats = Math.round(
    dept.quota2026 * (1 + dept.turnoverRate / 100)
  );
  const simulatedTotalApplicants = dept.mockApplicantsCount + 1;
  const relativeRatio = Math.max(0.02, Math.min(0.98, 1 - probability / 100));
  const estimatedPosition = Math.round(
    effectivePassSeats * 0.85 * relativeRatio +
      (simulatedTotalApplicants - effectivePassSeats) * Math.max(0, relativeRatio - 0.35)
  );
  const simulatedRank = Math.max(
    1,
    Math.min(simulatedTotalApplicants, estimatedPosition)
  );

  const advantages = buildAdvantages(dept, scores, englishImpact, bonusImpact);

  return {
    department: dept,
    userConvertedPercentile,
    targetCut70,
    targetMinCut,
    scoreDiff,
    probability,
    judgment,
    simulatedRank,
    simulatedTotalApplicants,
    advantages,
    subjectBreakdown: {
      koreanContrib: Number(koreanContrib.toFixed(1)),
      mathContrib: Number(mathContrib.toFixed(1)),
      inquiryContrib: Number(inquiryContrib.toFixed(1)),
      englishImpact,
      historyImpact,
      bonusImpact,
    },
  };
}

export function getJudgmentStyle(judgment: PassJudgment) {
  switch (judgment) {
    case '안정':
      return {
        text: 'text-emerald-700',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        bar: 'bg-emerald-600',
        label: '안정',
      };
    case '적정':
      return {
        text: 'text-blue-700',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        bar: 'bg-blue-600',
        label: '적정',
      };
    case '소신':
      return {
        text: 'text-amber-700',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        bar: 'bg-amber-500',
        label: '소신',
      };
    case '상향':
      return {
        text: 'text-rose-700',
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        bar: 'bg-rose-600',
        label: '상향',
      };
    case '위험':
      return {
        text: 'text-slate-600',
        bg: 'bg-slate-100',
        border: 'border-slate-300',
        bar: 'bg-slate-500',
        label: '위험',
      };
  }
}

export interface PortfolioDiagnosis {
  appliedCount: number;
  atLeastOnePassProb: number;
  strategyTitle: string;
  strategyComment: string;
  evaluations: Record<AdmissionGroup, AdmissionEvaluation | null>;
}

export function analyzePortfolio(
  apps: MockApplications,
  scores: StudentScores
): PortfolioDiagnosis {
  const groups: AdmissionGroup[] = ['가군', '나군', '다군'];
  const evaluations: Record<AdmissionGroup, AdmissionEvaluation | null> = {
    가군: apps.가군 ? evaluateDepartment(apps.가군, scores) : null,
    나군: apps.나군 ? evaluateDepartment(apps.나군, scores) : null,
    다군: apps.다군 ? evaluateDepartment(apps.다군, scores) : null,
  };

  const activeEvals = groups
    .map((g) => evaluations[g])
    .filter((e): e is AdmissionEvaluation => e !== null);

  if (activeEvals.length === 0) {
    return {
      appliedCount: 0,
      atLeastOnePassProb: 0,
      strategyTitle: '모의지원 카드를 구성해주세요',
      strategyComment:
        '가군 · 나군 · 다군에 각각 1개씩 총 3개 대학까지 정시 원서를 모의지원할 수 있습니다.',
      evaluations,
    };
  }

  const failAllProb = activeEvals.reduce(
    (acc, ev) => acc * (1 - ev.probability / 100),
    1
  );
  const atLeastOnePassProb = Math.min(99, Math.round((1 - failAllProb) * 100));

  const stableCount = activeEvals.filter((e) => e.probability >= 75).length;
  const fitCount = activeEvals.filter(
    (e) => e.probability >= 45 && e.probability < 75
  ).length;
  const reachCount = activeEvals.filter((e) => e.probability < 45).length;

  let strategyTitle = '균형 잡힌 정시 포트폴리오';
  let strategyComment =
    '안정과 적정, 소신 카드가 조화롭게 배치되어 재수 리스크를 낮추면서도 목표 대학을 노릴 수 있습니다.';

  if (activeEvals.length < 3) {
    strategyTitle = `${activeEvals.length}개 군 지원 완료 (남은 군 추가 권장)`;
    strategyComment =
      '정시는 가·나·다군 최대 3번의 기회가 주어집니다. 비어 있는 군에 전략 카드를 추가해 합격 가능성을 극대화하세요.';
  } else if (reachCount === 3) {
    strategyTitle = '3상향 공격적 조합 (미등록 주의)';
    strategyComment =
      '세 군 모두 합격 확률이 45% 미만입니다. 최소 1개 군에는 75% 이상 안정 또는 적정 대학을 배치하는 것을 권장합니다.';
  } else if (stableCount === 3) {
    strategyTitle = '3안정 보수적 조합 (상향 여력 있음)';
    strategyComment =
      '전원 합격 가능성이 매우 높지만, 성적 여력이 남아 있습니다. 1~2개 군은 소신·적정 대학으로 상향 지원을 고려해보세요.';
  } else if (stableCount >= 1 && (fitCount >= 1 || reachCount >= 1)) {
    strategyTitle = '1안정 + 적정·소신 정석 조합';
    strategyComment =
      '확실한 합격 카드(안정)를 확보한 상태에서 상위 대학에 도전하는 이상적인 정시 3카드 전략입니다.';
  }

  return {
    appliedCount: activeEvals.length,
    atLeastOnePassProb,
    strategyTitle,
    strategyComment,
    evaluations,
  };
}

/**
 * 실제 정시 발표(최초합 -> 충원합격 -> 최종결과) 시뮬레이션
 */
export function simulateAdmissionResults(
  apps: MockApplications,
  scores: StudentScores
): SimulationRoundOutcome[] {
  const groups: AdmissionGroup[] = ['가군', '나군', '다군'];
  const outcomes: SimulationRoundOutcome[] = [];

  for (const group of groups) {
    const dept = apps[group];
    if (!dept) continue;

    const evaluation = evaluateDepartment(dept, scores);
    const prob = evaluation.probability;
    const roll = Math.random() * 100;

    const initialPassThreshold = prob * 0.72;

    if (roll <= initialPassThreshold) {
      outcomes.push({
        group,
        evaluation,
        status: '최초합격',
      });
    } else if (roll <= prob) {
      const maxWait = Math.max(
        3,
        Math.round((dept.quota2026 * dept.turnoverRate) / 100)
      );
      const ratio =
        (roll - initialPassThreshold) / Math.max(1, prob - initialPassThreshold);
      const waitlistNumber = Math.max(1, Math.round(ratio * maxWait * 0.85));
      const roundLabel =
        ratio < 0.35
          ? '1차 추가합격'
          : ratio < 0.7
            ? '2차 추가합격'
            : '최종 전화찬스 추합';

      outcomes.push({
        group,
        evaluation,
        status: '추가합격',
        waitlistNumber,
        finalPassRound: roundLabel,
      });
    } else {
      const maxWait = Math.max(
        5,
        Math.round((dept.quota2026 * dept.turnoverRate) / 100)
      );
      const excessWait = Math.round(maxWait + ((roll - prob) / 100) * 28 + 2);
      outcomes.push({
        group,
        evaluation,
        status: '불합격',
        waitlistNumber: excessWait,
      });
    }
  }

  return outcomes;
}

/**
 * 내 성적대와 비슷한 수험생들이 최근 3개년 실제 합격한 추천 학과 필터링
 * (합격선 대비 -2.5점 ~ +3.8점 또는 합격률 32% ~ 92% 구간)
 */
export function getRecommendedEvaluations(
  evaluations: AdmissionEvaluation[]
): AdmissionEvaluation[] {
  const matched = evaluations.filter(
    (ev) =>
      (ev.scoreDiff >= -2.5 && ev.scoreDiff <= 3.8) ||
      (ev.probability >= 32 && ev.probability <= 92)
  );

  if (matched.length >= 18) {
    return matched;
  }

  // 극최상위권/극하위권 성적대일 경우 가장 근접한 45개 학과를 추천
  return [...evaluations]
    .sort((a, b) => Math.abs(a.scoreDiff - 0.5) - Math.abs(b.scoreDiff - 0.5))
    .slice(0, 45);
}

