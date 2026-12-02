import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { UNIVERSITIES_DATA } from '../data/universities';
import {
  AcademicTrack,
  AdmissionEvaluation,
  AdmissionGroup,
  MockApplications,
  RegionCategory,
  StudentScores,
} from '../types/admission';
import {
  analyzePortfolio,
  evaluateDepartment,
  getCoreAveragePercentile,
  getJudgmentStyle,
  getRecommendedEvaluations,
} from '../utils/calculator';

interface UniversityExplorerProps {
  scores: StudentScores;
  mockApps: MockApplications;
  onEditScores: () => void;
  onSelectDepartment: (evaluation: AdmissionEvaluation) => void;
  onApplyGroup: (group: AdmissionGroup, evaluation: AdmissionEvaluation) => void;
  onRemoveGroup: (group: AdmissionGroup) => void;
  onOpenMockBoard: () => void;
}

type RegionTab = '전체' | RegionCategory;
type GroupFilter = '전체' | AdmissionGroup;
type TrackFilter = '전체' | AcademicTrack;
type SortOption = 'recommended' | 'cutoff' | 'probability' | 'advantage' | 'competition';

const REGION_TABS: RegionTab[] = [
  '전체',
  '서울권',
  '수도권',
  '지방거점국립대',
  '충청·강원권',
  '영남·호남권',
];

const GROUP_FILTERS: GroupFilter[] = ['전체', '가군', '나군', '다군'];
const TRACK_FILTERS: TrackFilter[] = ['전체', '인문', '자연', '의약학', '자유전공'];
const PAGE_SIZE = 40;

export const UniversityExplorer: React.FC<UniversityExplorerProps> = ({
  scores,
  mockApps,
  onEditScores,
  onSelectDepartment,
  onApplyGroup,
  onRemoveGroup,
  onOpenMockBoard,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<RegionTab>('전체');
  const [selectedGroup, setSelectedGroup] = useState<GroupFilter>('전체');
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>('전체');
  const [selectedUniv, setSelectedUniv] = useState<string>('전체');
  const [onlyRecommended, setOnlyRecommended] = useState<boolean>(true);
  const [onlyAdvantaged, setOnlyAdvantaged] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const coreAvg = useMemo(() => getCoreAveragePercentile(scores), [scores]);

  const allEvaluations = useMemo(() => {
    return UNIVERSITIES_DATA.map((dept) => evaluateDepartment(dept, scores));
  }, [scores]);

  const recommendedEvaluations = useMemo(() => {
    return getRecommendedEvaluations(allEvaluations);
  }, [allEvaluations]);

  const basePool = useMemo(() => {
    return onlyRecommended ? recommendedEvaluations : allEvaluations;
  }, [onlyRecommended, recommendedEvaluations, allEvaluations]);

  const regionCounts = useMemo(() => {
    const counts: Record<RegionTab, number> = {
      전체: basePool.length,
      서울권: 0,
      수도권: 0,
      지방거점국립대: 0,
      '충청·강원권': 0,
      '영남·호남권': 0,
    };
    for (const ev of basePool) {
      counts[ev.department.region] += 1;
    }
    return counts;
  }, [basePool]);

  // University dropdown list dynamically scoped by selected region
  const universityOptions = useMemo(() => {
    const univSet = new Set<string>();
    for (const ev of basePool) {
      if (
        selectedRegion === '전체' ||
        ev.department.region === selectedRegion
      ) {
        univSet.add(ev.department.university);
      }
    }
    return Array.from(univSet).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [basePool, selectedRegion]);

  const filteredList = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const list = basePool.filter((ev) => {
      if (selectedRegion !== '전체' && ev.department.region !== selectedRegion) {
        return false;
      }
      if (selectedUniv !== '전체' && ev.department.university !== selectedUniv) {
        return false;
      }
      if (selectedGroup !== '전체' && ev.department.group !== selectedGroup) {
        return false;
      }
      if (selectedTrack !== '전체' && ev.department.track !== selectedTrack) {
        return false;
      }
      if (onlyAdvantaged) {
        const hasAdv = ev.advantages.some((a) => a.type === 'advantage');
        if (!hasAdv) return false;
      }
      if (tokens.length > 0) {
        const text =
          `${ev.department.university} ${ev.department.department} ${ev.department.city} ${ev.department.region}`.toLowerCase();
        if (!tokens.every((t) => text.includes(t))) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'recommended') {
        const aDist = Math.abs(a.scoreDiff - 0.5);
        const bDist = Math.abs(b.scoreDiff - 0.5);
        if (Math.abs(aDist - bDist) > 0.15) return aDist - bDist;
        return b.probability - a.probability;
      }
      if (sortBy === 'probability') {
        return b.probability - a.probability;
      }
      if (sortBy === 'advantage') {
        const aAdv = a.advantages.filter((x) => x.type === 'advantage').length;
        const bAdv = b.advantages.filter((x) => x.type === 'advantage').length;
        if (bAdv !== aAdv) return bAdv - aAdv;
        return b.scoreDiff - a.scoreDiff;
      }
      if (sortBy === 'competition') {
        return a.department.expectedCompetition - b.department.expectedCompetition;
      }
      return b.targetCut70 - a.targetCut70;
    });
  }, [
    basePool,
    selectedRegion,
    selectedUniv,
    selectedGroup,
    selectedTrack,
    onlyAdvantaged,
    searchQuery,
    sortBy,
  ]);

  const visibleList = useMemo(
    () => filteredList.slice(0, visibleCount),
    [filteredList, visibleCount]
  );

  const portfolio = useMemo(
    () => analyzePortfolio(mockApps, scores),
    [mockApps, scores]
  );

  const handleRegionChange = (region: RegionTab) => {
    setSelectedRegion(region);
    setSelectedUniv('전체');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Compact Score Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <span className="text-xs text-slate-500 block">국·수·탐 평균</span>
            <span className="text-lg font-bold font-mono-num text-slate-900">
              {coreAvg.toFixed(1)}%
            </span>
          </div>
          <div className="h-7 w-px bg-slate-200 hidden sm:block" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-700 font-mono-num">
            <span>
              <strong className="font-semibold text-slate-900">국어</strong>{' '}
              {scores.koreanPercentile}%
            </span>
            <span>
              <strong className="font-semibold text-slate-900">수학</strong>{' '}
              {scores.mathSubject} {scores.mathPercentile}%
            </span>
            <span>
              <strong className="font-semibold text-slate-900">영어</strong>{' '}
              {scores.englishGrade}등급
            </span>
            <span>
              <strong className="font-semibold text-slate-900">한국사</strong>{' '}
              {scores.historyGrade}등급
            </span>
            <span>
              <strong className="font-semibold text-slate-900">
                {scores.inquiry1Name}
              </strong>{' '}
              {scores.inquiry1Percentile}%
            </span>
            <span>
              <strong className="font-semibold text-slate-900">
                {scores.inquiry2Name}
              </strong>{' '}
              {scores.inquiry2Percentile}%
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditScores}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5" />
          성적 다시 입력
        </button>
      </section>

      {/* Main Layout */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Regional University Explorer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {onlyRecommended
                    ? '비슷한 성적대 합격 추천 학과'
                    : '권역별 4년제 대학 전체 학과'}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {onlyRecommended ? (
                    <>
                      내 성적대와 최근 3개년 실제 합격선이 일치하는{' '}
                      <strong className="font-mono-num text-slate-800">
                        {filteredList.length}개
                      </strong>{' '}
                      추천 학과 (전체 {allEvaluations.length}개 중)
                    </>
                  ) : (
                    <>
                      현재 조건 검색 결과{' '}
                      <strong className="font-mono-num text-slate-800">
                        {filteredList.length}개
                      </strong>{' '}
                      학과 (전체 {allEvaluations.length}개 4년제 학과)
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setOnlyRecommended(true);
                    setSortBy('recommended');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    onlyRecommended
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  추천대학 ({recommendedEvaluations.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyRecommended(false);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    !onlyRecommended
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  전체 대학 ({allEvaluations.length})
                </button>
              </div>
            </div>

            {/* Region Segmented Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {REGION_TABS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => handleRegionChange(region)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {region}{' '}
                    <span
                      className={`font-mono-num ${
                        active ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {regionCounts[region]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Secondary Filters: Group, Track, Advantage Toggle */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                  {GROUP_FILTERS.map((group) => (
                    <button
                      key={group}
                      type="button"
                      onClick={() => {
                        setSelectedGroup(group);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        selectedGroup === group
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {group}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg">
                  {TRACK_FILTERS.map((track) => (
                    <button
                      key={track}
                      type="button"
                      onClick={() => {
                        setSelectedTrack(track);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        selectedTrack === track
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {track}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOnlyAdvantaged((v) => !v);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  onlyAdvantaged
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                내 성적 유리 학과만
              </button>
            </div>

            {/* University Dropdown, Multi-keyword Search, Sort */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-4">
                <select
                  value={selectedUniv}
                  onChange={(e) => {
                    setSelectedUniv(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  aria-label="특정 대학 선택"
                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="전체">
                    전체 4년제 대학 ({universityOptions.length}개교)
                  </option>
                  {universityOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-5 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="예: 간호, 컴퓨터, 서울대 경제"
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="정렬 기준"
                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                >
                  <option value="recommended">비슷한 성적대 추천순</option>
                  <option value="cutoff">합격선 높은순</option>
                  <option value="probability">합격 확률순</option>
                  <option value="advantage">내 성적 유리한순</option>
                  <option value="competition">경쟁률 낮은순</option>
                </select>
              </div>
            </div>
          </div>

          {/* University Rows List */}
          {filteredList.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-semibold text-slate-900">
                현재 조건에 해당하는 추천 학과가 없습니다
              </p>
              <p className="mt-1 text-xs text-slate-500">
                권역·대학 필터를 넓히거나 &lsquo;전체 대학&rsquo; 보기로 전환해 모든 학과의 합격 가능성을 확인해보세요.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                {onlyRecommended && (
                  <button
                    type="button"
                    onClick={() => setOnlyRecommended(false)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                  >
                    전체 대학 보기
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRegion('전체');
                    setSelectedUniv('전체');
                    setSelectedGroup('전체');
                    setSelectedTrack('전체');
                    setOnlyAdvantaged(false);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  필터 초기화
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                {visibleList.map((ev) => {
                  const { department: dept } = ev;
                  const style = getJudgmentStyle(ev.judgment);
                  const selectedInSlot = mockApps[dept.group]?.id === dept.id;
                  const posAdvantages = ev.advantages.filter(
                    (a) => a.type === 'advantage'
                  );
                  const cautions = ev.advantages.filter(
                    (a) => a.type === 'caution'
                  );

                  return (
                    <div
                      key={dept.id}
                      className="p-4 sm:px-5 sm:py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      {/* Left: Dept info + Personalized Advantages */}
                      <button
                        type="button"
                        onClick={() => onSelectDepartment(ev)}
                        className="text-left flex-1 min-w-0 group focus-visible:outline-none"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-semibold text-blue-700">
                            {dept.group}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{dept.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{dept.track}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            모집 {dept.quota2026}명 · 경쟁{' '}
                            {dept.expectedCompetition.toFixed(1)}:1
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                            {dept.university} {dept.department}
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>

                        <div className="mt-1 text-xs text-slate-500 font-mono-num">
                          내 환산 {ev.userConvertedPercentile.toFixed(1)} · 3개년
                          70%컷 {ev.targetCut70.toFixed(1)} (
                          <span
                            className={
                              ev.scoreDiff >= 0
                                ? 'text-emerald-700 font-semibold'
                                : 'text-rose-700 font-semibold'
                            }
                          >
                            {ev.scoreDiff >= 0 ? '+' : ''}
                            {ev.scoreDiff.toFixed(1)}
                          </span>
                          )
                        </div>

                        {/* Personalized Advantages / Cautions */}
                        {(posAdvantages.length > 0 || cautions.length > 0) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            {posAdvantages.slice(0, 2).map((adv) => (
                              <span
                                key={adv.shortLabel}
                                className="inline-flex items-center gap-1 font-medium text-emerald-700"
                              >
                                <Check className="w-3 h-3 shrink-0" />
                                {adv.shortLabel}
                              </span>
                            ))}
                            {posAdvantages.length < 2 &&
                              cautions.slice(0, 1).map((caut) => (
                                <span
                                  key={caut.shortLabel}
                                  className="inline-flex items-center gap-1 font-medium text-amber-700"
                                >
                                  <AlertCircle className="w-3 h-3 shrink-0" />
                                  {caut.shortLabel}
                                </span>
                              ))}
                          </div>
                        )}
                      </button>

                      {/* Right: Probability bar + Apply Button */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectDepartment(ev)}
                          className="text-right w-32 focus-visible:outline-none"
                          title="클릭하여 3개년 입결 상세 보기"
                        >
                          <div className="flex items-baseline justify-end gap-1.5">
                            <span
                              className={`text-xs font-semibold ${style.text}`}
                            >
                              {style.label}
                            </span>
                            <span className="text-base font-bold font-mono-num text-slate-900">
                              {ev.probability}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${style.bar}`}
                              style={{ width: `${ev.probability}%` }}
                            />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            selectedInSlot
                              ? onRemoveGroup(dept.group)
                              : onApplyGroup(dept.group, ev)
                          }
                          className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            selectedInSlot
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-white border-slate-300 text-slate-800 hover:border-blue-600 hover:text-blue-700'
                          }`}
                        >
                          {selectedInSlot ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {dept.group} 지원됨
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              {dept.group} 지원
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleCount < filteredList.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="w-full py-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  학과 더 보기 ({visibleList.length} / {filteredList.length}개 표시 중)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Sticky 가·나·다군 Live Mock Application Cart */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  가·나·다군 모의지원 현황
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  군별 1개씩 총 3개 원서 모의지원
                </p>
              </div>
              <span className="text-sm font-bold font-mono-num text-blue-700">
                {portfolio.appliedCount} / 3
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {(['가군', '나군', '다군'] as AdmissionGroup[]).map((group) => {
                const ev = portfolio.evaluations[group];
                if (!ev) {
                  return (
                    <div
                      key={group}
                      className="p-3.5 border border-dashed border-slate-300 rounded-lg bg-slate-50/50 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-700">
                          {group}
                        </span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          미지원 (목록에서 {group} 대학 선택)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGroup(group);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded transition-colors whitespace-nowrap"
                      >
                        {group} 찾기
                      </button>
                    </div>
                  );
                }

                const style = getJudgmentStyle(ev.judgment);
                return (
                  <div
                    key={group}
                    className="p-3.5 border border-slate-200 rounded-lg bg-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectDepartment(ev)}
                        className="text-left min-w-0 flex-1 group"
                      >
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-bold text-blue-700">
                            {group}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            모의등수 {ev.simulatedRank}/{ev.simulatedTotalApplicants}
                          </span>
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-slate-900 group-hover:text-blue-700 truncate">
                          {ev.department.university} {ev.department.department}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveGroup(group)}
                        aria-label={`${group} 지원 취소`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className={`font-semibold ${style.text}`}>
                        {ev.judgment} 판정
                      </span>
                      <span className="font-bold font-mono-num text-slate-900">
                        합격확률 {ev.probability}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-500">
                  1개 이상 최종 합격 확률
                </span>
                <span className="text-lg font-bold font-mono-num text-slate-900">
                  {portfolio.atLeastOnePassProb}%
                </span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-slate-800">
                {portfolio.strategyTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                {portfolio.strategyComment}
              </p>

              <button
                type="button"
                onClick={onOpenMockBoard}
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                가·나·다군 원서접수 시뮬레이션
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
