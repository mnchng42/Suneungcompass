import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { UNIVERSITIES_DATA } from '../data/universities';
import {
  AdmissionEvaluation,
  AdmissionGroup,
  MockApplications,
  SimulationRoundOutcome,
  StudentScores,
} from '../types/admission';
import {
  analyzePortfolio,
  evaluateDepartment,
  getJudgmentStyle,
  simulateAdmissionResults,
} from '../utils/calculator';

interface MockApplicationBoardProps {
  scores: StudentScores;
  mockApps: MockApplications;
  onApplyGroup: (group: AdmissionGroup, evaluation: AdmissionEvaluation) => void;
  onRemoveGroup: (group: AdmissionGroup) => void;
  onResetAll: () => void;
  onSelectDepartment: (evaluation: AdmissionEvaluation) => void;
  onBackToExplorer: () => void;
}

const GROUPS: AdmissionGroup[] = ['가군', '나군', '다군'];

export const MockApplicationBoard: React.FC<MockApplicationBoardProps> = ({
  scores,
  mockApps,
  onApplyGroup,
  onRemoveGroup,
  onResetAll,
  onSelectDepartment,
  onBackToExplorer,
}) => {
  const [applicantName, setApplicantName] = useState<string>('수험생');
  const [simulationOutcomes, setSimulationOutcomes] = useState<
    SimulationRoundOutcome[] | null
  >(null);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  const portfolio = useMemo(
    () => analyzePortfolio(mockApps, scores),
    [mockApps, scores]
  );

  // Recommend top 3 realistic departments per group for empty slots
  const recommendationsByGroup = useMemo(() => {
    const result: Record<AdmissionGroup, AdmissionEvaluation[]> = {
      가군: [],
      나군: [],
      다군: [],
    };
    for (const group of GROUPS) {
      const candidates = UNIVERSITIES_DATA.filter((d) => d.group === group)
        .map((d) => evaluateDepartment(d, scores))
        .filter((ev) => ev.probability >= 20 && ev.probability <= 95)
        .sort(
          (a, b) =>
            Math.abs(a.probability - 65) - Math.abs(b.probability - 65)
        );
      result[group] = candidates.slice(0, 3);
      if (result[group].length === 0) {
        result[group] = UNIVERSITIES_DATA.filter((d) => d.group === group)
          .map((d) => evaluateDepartment(d, scores))
          .sort((a, b) => b.probability - a.probability)
          .slice(0, 3);
      }
    }
    return result;
  }, [scores]);

  const handleRunSimulation = () => {
    if (portfolio.appliedCount === 0) return;
    const outcomes = simulateAdmissionResults(mockApps, scores);
    setSimulationOutcomes(outcomes);
    const now = new Date();
    setSubmittedAt(
      `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    );
  };

  const passCount = simulationOutcomes
    ? simulationOutcomes.filter((o) => o.status !== '불합격').length
    : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={onBackToExplorer}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            권역별 대학 탐색으로 돌아가기
          </button>
          <h1 className="text-2xl font-bold text-slate-900">
            가·나·다군 실전 정시 모의지원함
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            군별 1개씩 총 3개 대학을 배치하고 실제 정시 원서접수 및 최초·추가합격 발표를 시뮬레이션해보세요.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {portfolio.appliedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setSimulationOutcomes(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              지원함 비우기
            </button>
          )}
        </div>
      </div>

      {/* 3-Slot Application Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {GROUPS.map((group) => {
          const ev = portfolio.evaluations[group];
          const recs = recommendationsByGroup[group];

          if (!ev) {
            return (
              <div
                key={group}
                className="bg-white border border-dashed border-slate-300 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-base font-bold text-slate-900">
                      {group} 원서 슬롯
                    </span>
                    <span className="text-xs text-slate-400">미지원</span>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    내 성적 기준 {group} 추천 학과를 바로 담거나 대학 탐색에서 선택할 수 있습니다.
                  </p>

                  <div className="mt-4 space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500">
                      {group} 추천 지원처
                    </div>
                    {recs.map((rec) => {
                      const recStyle = getJudgmentStyle(rec.judgment);
                      return (
                        <div
                          key={rec.department.id}
                          className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDepartment(rec)}
                            className="text-left min-w-0 flex-1 group"
                          >
                            <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                              {rec.department.university} {rec.department.department}
                            </div>
                            <div className="text-[11px] font-mono-num text-slate-500">
                              <span className={recStyle.text}>
                                {rec.judgment} {rec.probability}%
                              </span>{' '}
                              · 70%컷 {rec.targetCut70.toFixed(1)}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onApplyGroup(group, rec);
                              setSimulationOutcomes(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-md transition-colors shrink-0"
                          >
                            <Plus className="w-3 h-3" />
                            담기
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onBackToExplorer}
                  className="mt-4 w-full py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {group} 전체 학과 찾아보기
                </button>
              </div>
            );
          }

          const { department: dept } = ev;
          const style = getJudgmentStyle(ev.judgment);

          return (
            <div
              key={group}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-blue-700">
                      {group}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-500">
                      {dept.region} · {dept.track}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveGroup(group);
                      setSimulationOutcomes(null);
                    }}
                    aria-label={`${group} 원서 취소`}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    취소
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDepartment(ev)}
                  className="mt-4 text-left w-full group focus-visible:outline-none"
                >
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {dept.university}
                  </h2>
                  <p className="text-sm font-semibold text-slate-700">
                    {dept.department}
                  </p>
                </button>

                {/* Probability Bar */}
                <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="flex items-baseline justify-between">
                    <span className={`text-xs font-bold ${style.text}`}>
                      {ev.judgment} 판정
                    </span>
                    <span className="text-xl font-bold font-mono-num text-slate-900">
                      {ev.probability}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.bar}`}
                      style={{ width: `${ev.probability}%` }}
                    />
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">내 환산 vs 70%컷</span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {ev.userConvertedPercentile.toFixed(1)} / {ev.targetCut70.toFixed(1)}{' '}
                      <span
                        className={
                          ev.scoreDiff >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }
                      >
                        ({ev.scoreDiff >= 0 ? '+' : ''}
                        {ev.scoreDiff.toFixed(1)})
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">실시간 모의지원 등수</span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {ev.simulatedRank}등 / {ev.simulatedTotalApplicants}명 (모집 {dept.quota2026}명)
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">예상 경쟁률 · 충원율</span>
                    <span className="font-mono-num text-slate-700">
                      {dept.expectedCompetition.toFixed(1)}:1 · 충원 {dept.turnoverRate}%
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectDepartment(ev)}
                className="mt-4 w-full py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
              >
                3개년 입결 상세 보기
              </button>
            </div>
          );
        })}
      </section>

      {/* Portfolio Diagnosis & Application Submission Console */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                {portfolio.strategyTitle}
              </h2>
              <span className="text-xs font-mono-num font-semibold text-blue-700">
                지원 완료 {portfolio.appliedCount}/3군
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-3xl">
              {portfolio.strategyComment}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6 text-xs">
              <div>
                <span className="text-slate-500">적어도 1곳 이상 최종 합격 확률</span>
                <span className="ml-2 text-base font-bold font-mono-num text-slate-900">
                  {portfolio.atLeastOnePassProb}%
                </span>
              </div>
              <div>
                <span className="text-slate-500">예상 전형료 (참고)</span>
                <span className="ml-2 text-sm font-semibold font-mono-num text-slate-700">
                  {(portfolio.appliedCount * 45000).toLocaleString()}원
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <label
                htmlFor="applicant-name"
                className="text-xs font-medium text-slate-500 whitespace-nowrap"
              >
                수험생명
              </label>
              <input
                id="applicant-name"
                type="text"
                maxLength={12}
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                className="w-28 px-3 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={handleRunSimulation}
              disabled={portfolio.appliedCount === 0}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                portfolio.appliedCount === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              <Play className="w-4 h-4" />
              {simulationOutcomes
                ? '합격 발표 다시 시뮬레이션'
                : '모의 원서 접수 및 발표 확인'}
            </button>
          </div>
        </div>

        {/* Simulation Output Panel */}
        {simulationOutcomes && (
          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-700" />
                <h3 className="text-base font-bold text-slate-900">
                  {applicantName.trim() || '수험생'}님의 2026학년도 정시 모의지원 최종 결과
                </h3>
              </div>
              <div className="text-xs font-mono-num text-slate-500">
                접수일시 {submittedAt} · 총 {simulationOutcomes.length}개 군 중{' '}
                <strong className="text-slate-900">{passCount}곳 합격</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {simulationOutcomes.map((outcome) => {
                const { department: dept } = outcome.evaluation;
                const isPass = outcome.status !== '불합격';

                return (
                  <div
                    key={outcome.group}
                    className={`p-4 rounded-xl border ${
                      outcome.status === '최초합격'
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : outcome.status === '추가합격'
                          ? 'bg-blue-50/60 border-blue-200'
                          : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        {outcome.group}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          outcome.status === '최초합격'
                            ? 'text-emerald-700'
                            : outcome.status === '추가합격'
                              ? 'text-blue-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {isPass ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {outcome.status}
                      </span>
                    </div>

                    <div className="mt-2 text-base font-bold text-slate-900">
                      {dept.university}
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      {dept.department}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs text-slate-700">
                      {outcome.status === '최초합격' && (
                        <span>
                          정원 내 최초합격자 명단에 포함되었습니다. (지원 합격률 {outcome.evaluation.probability}%)
                        </span>
                      )}
                      {outcome.status === '추가합격' && (
                        <span>
                          최초 발표 시{' '}
                          <strong className="font-mono-num">
                            예비 {outcome.waitlistNumber}번
                          </strong>
                          을 부여받았으며,{' '}
                          <strong>{outcome.finalPassRound}</strong>으로 최종 합격했습니다.
                        </span>
                      )}
                      {outcome.status === '불합격' && (
                        <span>
                          <strong className="font-mono-num">
                            예비 {outcome.waitlistNumber}번
                          </strong>
                          에서 충원 마감되어 미등록 처리되었습니다.
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
