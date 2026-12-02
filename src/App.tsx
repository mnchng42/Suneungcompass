import { useEffect, useState } from 'react';
import { DepartmentDetailModal } from './components/DepartmentDetailModal';
import { ActiveView, Header } from './components/Header';
import { MockApplicationBoard } from './components/MockApplicationBoard';
import { ScoreInputScreen } from './components/ScoreInputScreen';
import { UniversityExplorer } from './components/UniversityExplorer';
import {
  AdmissionEvaluation,
  AdmissionGroup,
  MockApplications,
  StudentScores,
} from './types/admission';

const DEFAULT_SCORES: StudentScores = {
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

const STORAGE_KEY_SCORES = 'jeongsi_scores_v1';
const STORAGE_KEY_APPS = 'jeongsi_mock_apps_v1';

export default function App() {
  const [scores, setScores] = useState<StudentScores>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SCORES);
      if (saved) return JSON.parse(saved) as StudentScores;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SCORES;
  });

  const [mockApps, setMockApps] = useState<MockApplications>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_APPS);
      if (saved) return JSON.parse(saved) as MockApplications;
    } catch {
      // ignore storage errors
    }
    return { 가군: null, 나군: null, 다군: null };
  });

  // Always start on the score input screen on first entry as requested
  const [activeView, setActiveView] = useState<ActiveView>('score-input');
  const [hasConfirmedScores, setHasConfirmedScores] = useState<boolean>(false);
  const [selectedEvaluation, setSelectedEvaluation] =
    useState<AdmissionEvaluation | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCORES, JSON.stringify(scores));
    } catch {
      // ignore storage errors
    }
  }, [scores]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_APPS, JSON.stringify(mockApps));
    } catch {
      // ignore storage errors
    }
  }, [mockApps]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const appliedCount = (['가군', '나군', '다군'] as AdmissionGroup[]).filter(
    (g) => mockApps[g] !== null
  ).length;

  const handleCompleteScores = () => {
    setHasConfirmedScores(true);
    setActiveView('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyGroup = (
    group: AdmissionGroup,
    evaluation: AdmissionEvaluation
  ) => {
    const prev = mockApps[group];
    const nextDept = evaluation.department;
    setMockApps((curr) => ({
      ...curr,
      [group]: nextDept,
    }));

    if (prev && prev.id !== nextDept.id) {
      setToastMessage(
        `${group} 지원 대학을 ${prev.university}에서 ${nextDept.university} ${nextDept.department}(으)로 변경했습니다.`
      );
    } else {
      setToastMessage(
        `${group}에 ${nextDept.university} ${nextDept.department} 모의지원을 담았습니다.`
      );
    }
  };

  const handleRemoveGroup = (group: AdmissionGroup) => {
    const prev = mockApps[group];
    setMockApps((curr) => ({
      ...curr,
      [group]: null,
    }));
    if (prev) {
      setToastMessage(
        `${group} (${prev.university} ${prev.department}) 모의지원을 취소했습니다.`
      );
    }
  };

  const handleResetAllApps = () => {
    setMockApps({ 가군: null, 나군: null, 다군: null });
    setToastMessage('가·나·다군 모의지원 내역을 모두 초기화했습니다.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeView={activeView}
        hasConfirmedScores={hasConfirmedScores}
        appliedCount={appliedCount}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSimulator={() => {
          setActiveView('mock-board');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <div className="flex-1">
        {activeView === 'score-input' && (
          <ScoreInputScreen
            scores={scores}
            onChange={setScores}
            onComplete={handleCompleteScores}
          />
        )}

        {activeView === 'explorer' && (
          <UniversityExplorer
            scores={scores}
            mockApps={mockApps}
            onEditScores={() => setActiveView('score-input')}
            onSelectDepartment={setSelectedEvaluation}
            onApplyGroup={handleApplyGroup}
            onRemoveGroup={handleRemoveGroup}
            onOpenMockBoard={() => {
              setActiveView('mock-board');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'mock-board' && (
          <MockApplicationBoard
            scores={scores}
            mockApps={mockApps}
            onApplyGroup={handleApplyGroup}
            onRemoveGroup={handleRemoveGroup}
            onResetAll={handleResetAllApps}
            onSelectDepartment={setSelectedEvaluation}
            onBackToExplorer={() => {
              setActiveView('explorer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      {/* 3-Year Cut-off & Department Detail Modal */}
      <DepartmentDetailModal
        evaluation={selectedEvaluation}
        mockApps={mockApps}
        onClose={() => setSelectedEvaluation(null)}
        onApply={handleApplyGroup}
      />

      {/* Non-blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-medium rounded-lg shadow-lg max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}

      <footer className="mt-12 border-t border-slate-200 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>정시나침반 · 2026 정시 모의지원 시뮬레이터</span>
          <span>
            안내되는 3개년 입결 및 합격 가능성은 대학별 반영비율 기반 모의 예측 참고 지표입니다.
          </span>
        </div>
      </footer>
    </div>
  );
}
