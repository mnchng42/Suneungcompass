import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { INQUIRY_SUBJECTS, UNIVERSITIES_DATA } from '../data/universities';
import { KoreanSubject, MathSubject, StudentScores } from '../types/admission';
import {
  evaluateDepartment,
  getCoreAveragePercentile,
  getRecommendedEvaluations,
  gradeToRepresentativePercentile,
  percentileToGrade,
} from '../utils/calculator';

interface ScoreInputScreenProps {
  scores: StudentScores;
  onChange: (updated: StudentScores) => void;
  onComplete: () => void;
}

const DEFAULT_RESET_SCORES: StudentScores = {
  koreanSubject: '화법과 작문',
  koreanPercentile: 90,
  mathSubject: '확률과 통계',
  mathPercentile: 88,
  englishPercentile: 92,
  englishGrade: 2,
  historyPercentile: 90,
  historyGrade: 2,
  inquiry1Name: '생활과 윤리',
  inquiry1Category: '사회탐구',
  inquiry1Percentile: 89,
  inquiry2Name: '사회·문화',
  inquiry2Category: '사회탐구',
  inquiry2Percentile: 86,
};

function clampPercentile(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export const ScoreInputScreen: React.FC<ScoreInputScreenProps> = ({
  scores,
  onChange,
  onComplete,
}) => {
  const coreAvg = useMemo(() => getCoreAveragePercentile(scores), [scores]);

  // Real-time count of peer-matched recommended departments
  const reachableSummary = useMemo(() => {
    const evals = UNIVERSITIES_DATA.map((dept) => evaluateDepartment(dept, scores));
    const recommended = getRecommendedEvaluations(evals);
    const stable = recommended.filter((e) => e.probability >= 80).length;
    const fit = recommended.filter((e) => e.probability >= 55 && e.probability < 80).length;
    const challenge = recommended.filter((e) => e.probability >= 30 && e.probability < 55).length;
    return {
      totalRecommended: recommended.length,
      stable,
      fit,
      challenge,
    };
  }, [scores]);

  const handlePercentileChange = (
    field:
      | 'koreanPercentile'
      | 'mathPercentile'
      | 'englishPercentile'
      | 'historyPercentile'
      | 'inquiry1Percentile'
      | 'inquiry2Percentile',
    rawValue: string
  ) => {
    const num = clampPercentile(rawValue === '' ? 0 : Number(rawValue));
    if (field === 'englishPercentile') {
      onChange({
        ...scores,
        englishPercentile: num,
        englishGrade: percentileToGrade(num),
      });
    } else if (field === 'historyPercentile') {
      onChange({
        ...scores,
        historyPercentile: num,
        historyGrade: percentileToGrade(num),
      });
    } else {
      onChange({
        ...scores,
        [field]: num,
      });
    }
  };

  const handleGradeSelect = (
    subject: 'english' | 'history',
    grade: number
  ) => {
    const repPercentile = gradeToRepresentativePercentile(grade);
    if (subject === 'english') {
      onChange({
        ...scores,
        englishGrade: grade,
        englishPercentile: repPercentile,
      });
    } else {
      onChange({
        ...scores,
        historyGrade: grade,
        historyPercentile: repPercentile,
      });
    }
  };

  const handleInquirySubjectChange = (
    slot: 1 | 2,
    subjectName: string
  ) => {
    const found = INQUIRY_SUBJECTS.find((s) => s.name === subjectName);
    if (!found) return;
    if (slot === 1) {
      onChange({
        ...scores,
        inquiry1Name: found.name,
        inquiry1Category: found.category,
      });
    } else {
      onChange({
        ...scores,
        inquiry2Name: found.name,
        inquiry2Category: found.category,
      });
    }
  };

  const handleReset = () => {
    onChange(DEFAULT_RESET_SCORES);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Intro Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">
            2026학년도 대학수학능력시험 정시 모의지원
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            수능 백분위 성적 입력
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            국어, 수학, 영어, 한국사, 탐구1, 탐구2 백분위를 입력하세요. 입력한 성적을 대학별 반영비율로 환산해 권역별 지원 가능 대학과 3개년 입결을 분석해 드립니다.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          기본값 초기화
        </button>
      </div>

      {/* 6-Subject Score Input Grid */}
      <section className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. 국어 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">국어 영역</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  표준 백분위 0 ~ 100
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 font-mono-num">
                추정 {percentileToGrade(scores.koreanPercentile)}등급
              </span>
            </div>

            <div className="mt-4 flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(['화법과 작문', '언어와 매체'] as KoreanSubject[]).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => onChange({ ...scores, koreanSubject: subj })}
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    scores.koreanSubject === subj
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-korean"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-korean"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.koreanPercentile}
                  onChange={(e) =>
                    handlePercentileChange('koreanPercentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.koreanPercentile}
              onChange={(e) =>
                handlePercentileChange('koreanPercentile', e.target.value)
              }
              aria-label="국어 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>

        {/* 2. 수학 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">수학 영역</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  미적분/기하 선택 시 자연계 가산 반영
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 font-mono-num">
                추정 {percentileToGrade(scores.mathPercentile)}등급
              </span>
            </div>

            <div className="mt-4 flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['확률과 통계', '미적분', '기하'] as MathSubject[]).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => onChange({ ...scores, mathSubject: subj })}
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    scores.mathSubject === subj
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-math"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-math"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.mathPercentile}
                  onChange={(e) =>
                    handlePercentileChange('mathPercentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.mathPercentile}
              onChange={(e) =>
                handlePercentileChange('mathPercentile', e.target.value)
              }
              aria-label="수학 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>

        {/* 3. 영어 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">영어 영역</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  백분위 입력 또는 등급 빠른 선택
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700 font-mono-num">
                환산 {scores.englishGrade}등급
              </span>
            </div>

            {/* Grade Quick Buttons 1~9 */}
            <div className="mt-4">
              <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                절대평가 등급 빠른 선택
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeSelect('english', g)}
                    className={`py-1.5 text-xs font-medium rounded-md border transition-colors ${
                      scores.englishGrade === g
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {g}등급
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {[6, 7, 8, 9].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeSelect('english', g)}
                    className={`py-1 text-xs font-medium rounded-md border transition-colors ${
                      scores.englishGrade === g
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {g}등급
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-english"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-english"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.englishPercentile}
                  onChange={(e) =>
                    handlePercentileChange('englishPercentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.englishPercentile}
              onChange={(e) =>
                handlePercentileChange('englishPercentile', e.target.value)
              }
              aria-label="영어 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>

        {/* 4. 한국사 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">한국사 영역</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  백분위 입력 또는 등급 빠른 선택
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700 font-mono-num">
                환산 {scores.historyGrade}등급
              </span>
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                절대평가 등급 빠른 선택
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeSelect('history', g)}
                    className={`py-1.5 text-xs font-medium rounded-md border transition-colors ${
                      scores.historyGrade === g
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {g}등급
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {[6, 7, 8, 9].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeSelect('history', g)}
                    className={`py-1 text-xs font-medium rounded-md border transition-colors ${
                      scores.historyGrade === g
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {g}등급
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-history"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-history"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.historyPercentile}
                  onChange={(e) =>
                    handlePercentileChange('historyPercentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.historyPercentile}
              onChange={(e) =>
                handlePercentileChange('historyPercentile', e.target.value)
              }
              aria-label="한국사 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>

        {/* 5. 탐구 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">탐구 1</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {scores.inquiry1Category} · 표준 백분위
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 font-mono-num">
                추정 {percentileToGrade(scores.inquiry1Percentile)}등급
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="select-inq1"
                className="block text-[11px] font-medium text-slate-500 mb-1"
              >
                응시 과목 선택
              </label>
              <select
                id="select-inq1"
                value={scores.inquiry1Name}
                onChange={(e) => handleInquirySubjectChange(1, e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {INQUIRY_SUBJECTS.map((subj) => (
                  <option
                    key={subj.name}
                    value={subj.name}
                    disabled={subj.name === scores.inquiry2Name}
                  >
                    [{subj.category === '사회탐구' ? '사탐' : '과탐'}] {subj.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-inq1"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-inq1"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.inquiry1Percentile}
                  onChange={(e) =>
                    handlePercentileChange('inquiry1Percentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.inquiry1Percentile}
              onChange={(e) =>
                handlePercentileChange('inquiry1Percentile', e.target.value)
              }
              aria-label="탐구1 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>

        {/* 6. 탐구 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">탐구 2</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {scores.inquiry2Category} · 표준 백분위
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 font-mono-num">
                추정 {percentileToGrade(scores.inquiry2Percentile)}등급
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="select-inq2"
                className="block text-[11px] font-medium text-slate-500 mb-1"
              >
                응시 과목 선택
              </label>
              <select
                id="select-inq2"
                value={scores.inquiry2Name}
                onChange={(e) => handleInquirySubjectChange(2, e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {INQUIRY_SUBJECTS.map((subj) => (
                  <option
                    key={subj.name}
                    value={subj.name}
                    disabled={subj.name === scores.inquiry1Name}
                  >
                    [{subj.category === '사회탐구' ? '사탐' : '과탐'}] {subj.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="input-inq2"
                className="text-xs font-medium text-slate-600"
              >
                백분위 점수
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="input-inq2"
                  type="number"
                  min={0}
                  max={100}
                  value={scores.inquiry2Percentile}
                  onChange={(e) =>
                    handlePercentileChange('inquiry2Percentile', e.target.value)
                  }
                  className="w-20 px-2.5 py-1.5 text-right text-lg font-bold font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <span className="text-xs font-medium text-slate-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scores.inquiry2Percentile}
              onChange={(e) =>
                handlePercentileChange('inquiry2Percentile', e.target.value)
              }
              aria-label="탐구2 백분위 조절"
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Bottom Summary & Primary CTA */}
      <section className="mt-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
          <div>
            <div className="text-xs text-slate-500">국·수·탐 평균 백분위</div>
            <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900">
              {coreAvg.toFixed(1)}
              <span className="text-sm font-normal text-slate-500 ml-0.5">%</span>
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">영어 · 한국사 등급</div>
            <div className="mt-1 text-lg font-bold font-mono-num text-slate-900">
              영 {scores.englishGrade}등급 · 한 {scores.historyGrade}등급
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">비슷한 성적대 추천 학과</div>
            <div className="mt-1 text-lg font-bold font-mono-num text-blue-700">
              {reachableSummary.totalRecommended}개 학과
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">판정 분포 (안정/적정/소신)</div>
            <div className="mt-1 text-sm font-semibold font-mono-num text-slate-700">
              안정 {reachableSummary.stable} · 적정 {reachableSummary.fit} · 소신 {reachableSummary.challenge}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          성적 입력 완료 · 지원 가능 대학 보기
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </main>
  );
};
