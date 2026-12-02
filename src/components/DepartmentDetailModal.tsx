import React, { useEffect } from 'react';
import { AlertCircle, Check, Plus, RefreshCw, X } from 'lucide-react';
import {
  AdmissionEvaluation,
  AdmissionGroup,
  MockApplications,
} from '../types/admission';
import { getJudgmentStyle } from '../utils/calculator';

interface DepartmentDetailModalProps {
  evaluation: AdmissionEvaluation | null;
  mockApps: MockApplications;
  onClose: () => void;
  onApply: (group: AdmissionGroup, evaluation: AdmissionEvaluation) => void;
}

export const DepartmentDetailModal: React.FC<DepartmentDetailModalProps> = ({
  evaluation,
  mockApps,
  onClose,
  onApply,
}) => {
  useEffect(() => {
    if (!evaluation) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [evaluation, onClose]);

  if (!evaluation) return null;

  const { department: dept } = evaluation;
  const style = getJudgmentStyle(evaluation.judgment);
  const currentInGroup = mockApps[dept.group];
  const isAlreadySelected = currentInGroup?.id === dept.id;
  const hasOtherInGroup =
    currentInGroup !== null && currentInGroup.id !== dept.id;

  // SVG 3-year trend chart scaling
  const years = dept.yearlyResults;
  const allValues = [
    ...years.flatMap((y) => [y.avgPercentile, y.cut70Percentile, y.minPercentile]),
    evaluation.userConvertedPercentile,
  ];
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const yMin = Math.max(0, Math.floor(rawMin - 2));
  const yMax = Math.min(100, Math.ceil(rawMax + 1.5));
  const ySpan = Math.max(4, yMax - yMin);

  const chartW = 540;
  const chartH = 210;
  const padL = 44;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const xForIdx = (idx: number) => padL + (idx / 2) * plotW;
  const yForVal = (val: number) =>
    padT + ((yMax - val) / ySpan) * plotH;

  const avgPoints = years
    .map((y, i) => `${xForIdx(i)},${yForVal(y.avgPercentile)}`)
    .join(' ');
  const cut70Points = years
    .map((y, i) => `${xForIdx(i)},${yForVal(y.cut70Percentile)}`)
    .join(' ');
  const minPoints = years
    .map((y, i) => `${xForIdx(i)},${yForVal(y.minPercentile)}`)
    .join(' ');

  const userY = yForVal(evaluation.userConvertedPercentile);

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) =>
    Number((yMin + t * ySpan).toFixed(1))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dept-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{dept.region}</span>
              <span aria-hidden="true">·</span>
              <span>{dept.city}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-blue-700">{dept.group}</span>
              <span aria-hidden="true">·</span>
              <span>{dept.track}</span>
            </div>
            <h2
              id="dept-modal-title"
              className="mt-1 text-xl sm:text-2xl font-bold text-slate-900"
            >
              {dept.university} {dept.department}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* 4-Column KPI Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="text-xs text-slate-500">예상 합격 가능성</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono-num text-slate-900">
                  {evaluation.probability}%
                </span>
                <span
                  className={`text-xs font-semibold px-1.5 py-0.5 rounded border ${style.bg} ${style.text} ${style.border}`}
                >
                  {evaluation.judgment}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">내 환산 백분위</div>
              <div className="mt-1 text-2xl font-bold font-mono-num text-blue-700">
                {evaluation.userConvertedPercentile.toFixed(1)}
              </div>
              <div className="text-[11px] font-mono-num text-slate-500">
                70%컷 대비{' '}
                <span
                  className={
                    evaluation.scoreDiff >= 0
                      ? 'text-emerald-700 font-semibold'
                      : 'text-rose-700 font-semibold'
                  }
                >
                  {evaluation.scoreDiff >= 0 ? '+' : ''}
                  {evaluation.scoreDiff.toFixed(2)}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">모의지원 예상 등수</div>
              <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900">
                {evaluation.simulatedRank}
                <span className="text-sm font-normal text-slate-500">
                  /{evaluation.simulatedTotalApplicants}명
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                모집 {dept.quota2026}명 · 충원율 {dept.turnoverRate}%
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500">2026 예상 경쟁률</div>
              <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900">
                {dept.expectedCompetition.toFixed(1)}
                <span className="text-sm font-normal text-slate-500">:1</span>
              </div>
              <div className="text-[11px] text-slate-500">
                예상 충원 {Math.round((dept.quota2026 * dept.turnoverRate) / 100)}명
              </div>
            </div>
          </div>

          {/* 3-Year Cut-off Trend Chart */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  최근 3개년 입결 추이 및 내 성적 위치
                </h3>
                <p className="text-xs text-slate-500">
                  최종등록자 평균 · 70% 컷 · 추합 최저 백분위 기준
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-slate-400 inline-block" />
                  평균 백분위
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-slate-900 inline-block" />
                  70% 컷
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-blue-600 border-b border-dashed border-blue-600 inline-block" />
                  내 환산 ({evaluation.userConvertedPercentile.toFixed(1)})
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full min-w-[420px] h-48"
                role="img"
                aria-label="최근 3개년 입결 백분위 추이 차트"
              >
                {/* Horizontal grid lines */}
                {gridTicks.map((tick) => {
                  const y = yForVal(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeWidth={1}
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono-num"
                      >
                        {tick.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Shaded band between avg and min */}
                <polygon
                  points={`${avgPoints} ${years
                    .slice()
                    .reverse()
                    .map(
                      (y, revI) =>
                        `${xForIdx(2 - revI)},${yForVal(y.minPercentile)}`
                    )
                    .join(' ')}`}
                  fill="rgba(148, 163, 184, 0.14)"
                />

                {/* Min line */}
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  points={minPoints}
                />

                {/* Avg line */}
                <polyline
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={1.5}
                  points={avgPoints}
                />

                {/* 70% Cut line */}
                <polyline
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                  points={cut70Points}
                />

                {/* User Converted Score Reference Line */}
                <line
                  x1={padL}
                  x2={chartW - padR}
                  y1={userY}
                  y2={userY}
                  stroke="#1d4ed8"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
                <rect
                  x={chartW - padR - 86}
                  y={Math.max(4, userY - 20)}
                  width={84}
                  height={18}
                  rx={4}
                  fill="#1d4ed8"
                />
                <text
                  x={chartW - padR - 44}
                  y={Math.max(16, userY - 8)}
                  textAnchor="middle"
                  className="fill-white text-[10px] font-semibold font-mono-num"
                >
                  내 성적 {evaluation.userConvertedPercentile.toFixed(1)}
                </text>

                {/* Year data points & X labels */}
                {years.map((y, idx) => {
                  const x = xForIdx(idx);
                  const cy70 = yForVal(y.cut70Percentile);
                  return (
                    <g key={y.year}>
                      <circle
                        cx={x}
                        cy={cy70}
                        r={4.5}
                        fill="#ffffff"
                        stroke="#0f172a"
                        strokeWidth={2.5}
                      />
                      <text
                        x={x}
                        y={cy70 - 10}
                        textAnchor="middle"
                        className="fill-slate-900 text-[11px] font-bold font-mono-num"
                      >
                        {y.cut70Percentile.toFixed(1)}
                      </text>
                      <text
                        x={x}
                        y={chartH - 10}
                        textAnchor="middle"
                        className="fill-slate-600 text-[11px] font-medium"
                      >
                        {y.year}학년도{y.year === 2026 ? ' (예측)' : ''}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* 3-Year Detailed Data Table */}
          <section>
            <h3 className="text-base font-bold text-slate-900 mb-3">
              최근 3개년 상세 입시결과
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">학년도</th>
                    <th className="py-3 px-4 text-right">모집인원</th>
                    <th className="py-3 px-4 text-right">경쟁률</th>
                    <th className="py-3 px-4 text-right">충원합격</th>
                    <th className="py-3 px-4 text-right">평균 백분위</th>
                    <th className="py-3 px-4 text-right">70% 컷</th>
                    <th className="py-3 px-4 text-right">추합 최저</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dept.yearlyResults.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {row.year}학년도
                        {row.year === 2026 && (
                          <span className="ml-1.5 text-xs font-normal text-blue-700">
                            예상
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {row.quota}명
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {row.competitionRate.toFixed(1)}:1
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        예비 {row.additionalPassRank}번
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700">
                        {row.avgPercentile.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-slate-900">
                        {row.cut70Percentile.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-600">
                        {row.minPercentile.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Personalized Advantages & Cautions */}
          {evaluation.advantages.length > 0 && (
            <section className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                내 성적 기준 이 학과 지원 시 유불리 포인트
              </h3>
              <ul className="space-y-2">
                {evaluation.advantages.map((item) => (
                  <li
                    key={item.shortLabel}
                    className="flex items-start gap-2.5 text-xs sm:text-sm"
                  >
                    {item.type === 'advantage' ? (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span
                        className={`font-semibold ${
                          item.type === 'advantage'
                            ? 'text-emerald-800'
                            : 'text-amber-800'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                      <span className="text-slate-600 ml-2">{item.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Subject Weighting & Strategic Notes */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-4">
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                영역별 반영비율 및 내 환산 기여도
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">
                    국어 ({dept.weights.korean}%)
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    기여 {evaluation.subjectBreakdown.koreanContrib.toFixed(1)}점
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">
                    수학 ({dept.weights.math}%)
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    기여 {evaluation.subjectBreakdown.mathContrib.toFixed(1)}점
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">
                    탐구 {dept.weights.inquiryCount}과목 ({dept.weights.inquiry}%)
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    기여 {evaluation.subjectBreakdown.inquiryContrib.toFixed(1)}점
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600">영어 · 한국사 감점</span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {(
                      evaluation.subjectBreakdown.englishImpact +
                      evaluation.subjectBreakdown.historyImpact
                    ).toFixed(2)}
                    점
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-600">미적분·과탐 가산점</span>
                  <span className="font-mono-num font-semibold text-blue-700">
                    +{evaluation.subjectBreakdown.bonusImpact.toFixed(2)}점
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  학과 전형 특징
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {dept.recommendedSubjectsNote}
                </p>
                {hasOtherInGroup && currentInGroup && (
                  <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                    현재 <strong>{dept.group}</strong>에{' '}
                    <strong>
                      {currentInGroup.university} {currentInGroup.department}
                    </strong>
                    가 모의지원되어 있습니다. 지원 시 해당 학과로 교체됩니다.
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  닫기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply(dept.group, evaluation);
                    onClose();
                  }}
                  disabled={isAlreadySelected}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    isAlreadySelected
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-blue-700 hover:bg-blue-800 text-white'
                  }`}
                >
                  {isAlreadySelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {dept.group} 모의지원 완료
                    </>
                  ) : hasOtherInGroup ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      {dept.group} 지원 대학 교체하기
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      {dept.group} 모의지원 담기
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
