import { useCallback, useState } from 'react';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { TopBar } from './components/TopBar';
import { BUILTIN_AUDIT_CASES } from './data/auditCases';
import type { AppView, AuditQuizItem, QuizOrderMode } from './types/audit';

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuizSet(order: QuizOrderMode): {
  questions: AuditQuizItem[];
  label: string;
} {
  if (order === 'shuffled') {
    return {
      questions: shuffle(BUILTIN_AUDIT_CASES),
      label: '총 5문제 (순서 섞기)',
    };
  }
  return {
    questions: [...BUILTIN_AUDIT_CASES],
    label: '총 5문제 (기본 순서)',
  };
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');

  const [activeQuiz, setActiveQuiz] = useState<{
    questions: AuditQuizItem[];
    label: string;
    key: number;
  }>(() => {
    const initial = buildQuizSet('ordered');
    return { ...initial, key: 1 };
  });

  const handleNavigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartQuiz = useCallback((order: QuizOrderMode) => {
    const built = buildQuizSet(order);
    setActiveQuiz((prev) => ({
      questions: built.questions,
      label: built.label,
      key: prev.key + 1,
    }));
    setActiveView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRestartSameQuiz = useCallback(() => {
    setActiveQuiz((prev) => ({
      ...prev,
      key: prev.key + 1,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#111C2D]">
      <TopBar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            questions={BUILTIN_AUDIT_CASES}
            onStartQuiz={handleStartQuiz}
          />
        )}

        {activeView === 'quiz' && (
          <QuizView
            questions={activeQuiz.questions}
            modeLabel={activeQuiz.label}
            sessionKey={activeQuiz.key}
            onStartQuiz={handleStartQuiz}
            onRestartSameQuiz={handleRestartSameQuiz}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE3EC] bg-white mt-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>
            감사사례 OX 퀴즈 · 수록된 해설은 실무 학습 참고용이며, 최신 개정 법령 및 자치법규를 함께 확인하세요.
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#111C2D] whitespace-nowrap"
            >
              홈
            </button>
            <button
              type="button"
              onClick={() => handleStartQuiz('ordered')}
              className="hover:text-[#111C2D] whitespace-nowrap"
            >
              5문제 풀기
            </button>
            <button
              type="button"
              onClick={() => handleStartQuiz('shuffled')}
              className="hover:text-[#111C2D] whitespace-nowrap"
            >
              순서 섞어 풀기
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
