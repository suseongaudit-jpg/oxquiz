import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Shuffle, X } from 'lucide-react';
import type {
  AppView,
  AuditQuizItem,
  OxAnswer,
  QuizAnswerRecord,
  QuizOrderMode,
} from '../types/audit';
import { getGradeSummary } from '../utils/storage';

interface QuizViewProps {
  questions: AuditQuizItem[];
  modeLabel: string;
  sessionKey: number;
  onStartQuiz: (order: QuizOrderMode) => void;
  onRestartSameQuiz: () => void;
  onNavigate: (view: AppView) => void;
}

export function QuizView({
  questions,
  modeLabel,
  sessionKey,
  onStartQuiz,
  onRestartSameQuiz,
  onNavigate,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers([]);
    setIsFinished(false);
    setExpandedReviewIds({});
  }, [sessionKey]);

  const currentQuestion = questions[currentIndex] ?? null;
  const currentAnswer = currentQuestion
    ? answers.find((a) => a.questionId === currentQuestion.id) ?? null
    : null;

  const handleSelectAnswer = useCallback(
    (choice: OxAnswer) => {
      if (!currentQuestion || currentAnswer || isFinished) return;
      const isCorrect = choice === currentQuestion.answer;
      const record: QuizAnswerRecord = {
        questionId: currentQuestion.id,
        caseNo: currentQuestion.caseNo,
        category: currentQuestion.category,
        title: currentQuestion.title,
        statement: currentQuestion.statement,
        correctAnswer: currentQuestion.answer,
        selectedAnswer: choice,
        isCorrect,
      };
      setAnswers((prev) => [...prev, record]);
    },
    [currentQuestion, currentAnswer, isFinished]
  );

  const handleNext = useCallback(() => {
    if (!currentAnswer) return;
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
      const defaultExpanded: Record<string, boolean> = {};
      answers.forEach((a) => {
        if (!a.isCorrect) defaultExpanded[a.questionId] = true;
      });
      setExpandedReviewIds(defaultExpanded);
    }
  }, [currentAnswer, currentIndex, questions.length, answers]);

  useEffect(() => {
    if (isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!currentAnswer) {
        if (e.key === 'o' || e.key === 'O' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleSelectAnswer('O');
        } else if (e.key === 'x' || e.key === 'X' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleSelectAnswer('X');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFinished, currentAnswer, handleSelectAnswer, handleNext]);

  const correctCount = useMemo(
    () => answers.filter((a) => a.isCorrect).length,
    [answers]
  );

  // RESULTS & FULL EXPLANATION VIEW
  if (isFinished) {
    const scorePct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const grade = getGradeSummary(correctCount, questions.length);
    const allExpanded = questions.every((q) => expandedReviewIds[q.id]);

    return (
      <div className="mx-auto max-w-[880px] px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-10">
        <section className="bg-white border border-[#DCE3EC] rounded-xl p-7 sm:p-10 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-7 border-b border-[#DCE3EC]">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span>퀴즈 결과</span>
                <span aria-hidden="true">·</span>
                <span>{modeLabel}</span>
              </div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#111C2D] text-balance">
                {grade.title}
              </h1>
              <p className="text-sm sm:text-base text-[#43536B] max-w-[50ch]">
                {grade.description}
              </p>
            </div>

            <div className="flex items-baseline gap-3 shrink-0 sm:text-right">
              <span className="font-mono text-5xl font-semibold text-[#13294B] tabular-nums tracking-tight">
                {correctCount}/{questions.length}
              </span>
              <span className="font-mono text-base font-medium text-[#64748B] tabular-nums">
                {scorePct}점
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRestartSameQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#13294B] hover:bg-[#1D3B6B] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>처음부터 다시 풀기</span>
            </button>

            <button
              type="button"
              onClick={() => onStartQuiz('shuffled')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111C2D] border border-[#C3CEDD] hover:bg-[#EEF2F7] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Shuffle className="w-4 h-4" />
              <span>순서 섞어 다시 풀기</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="ml-auto text-sm font-medium text-[#43536B] hover:text-[#111C2D] px-2 py-2 whitespace-nowrap shrink-0"
            >
              홈으로
            </button>
          </div>
        </section>

        {/* 5-Question Answer & Explanation Review */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#111C2D]">
                5문항 정답 및 해설
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                문항을 눌러 상세 해설을 확인할 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next: Record<string, boolean> = {};
                if (!allExpanded) {
                  questions.forEach((q) => {
                    next[q.id] = true;
                  });
                }
                setExpandedReviewIds(next);
              }}
              className="text-xs font-semibold text-[#13294B] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {allExpanded ? '해설 모두 접기' : '해설 모두 펼치기'}
            </button>
          </div>

          <div className="bg-white border border-[#DCE3EC] rounded-xl divide-y divide-[#DCE3EC]">
            {questions.map((item, idx) => {
              const rec = answers.find((a) => a.questionId === item.id);
              const isExpanded = Boolean(expandedReviewIds[item.id]);

              return (
                <div key={item.id} className="px-6 py-5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedReviewIds((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-xs font-medium text-[#64748B] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          {item.category.trim() && <span>{item.category}</span>}
                          {rec && (
                            <>
                              {item.category.trim() && <span aria-hidden="true">·</span>}
                              <span className="font-mono tabular-nums">
                                내 답 {rec.selectedAnswer} / 정답 {item.answer}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-base font-semibold text-[#111C2D] mt-1 break-keep">
                          {item.title.trim() || item.statement}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {rec?.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                          <Check className="w-3.5 h-3.5" />
                          <span>정답</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE123C]">
                          <X className="w-3.5 h-3.5" />
                          <span>오답</span>
                        </span>
                      )}
                      <span className="text-xs text-[#64748B] ml-2">
                        {isExpanded ? '접기' : '해설 보기'}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-[#EEF2F7] space-y-3 sm:pl-7">
                      <p className="text-sm font-medium text-[#111C2D] leading-relaxed break-keep">
                        &ldquo;{item.statement}&rdquo;
                      </p>
                      <p className="text-sm text-[#43536B] leading-relaxed break-keep">
                        {item.explanation.trim() || '입력된 해설이 없습니다.'}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-4">
      <div className="flex items-center justify-between text-xs text-[#64748B] px-1">
        <span>{modeLabel}</span>
        <span className="font-mono tabular-nums">
          현재 정답 {correctCount} / {answers.length}
        </span>
      </div>

      <section
        aria-live="polite"
        className="bg-white border border-[#DCE3EC] rounded-xl overflow-hidden"
      >
        <div className="grid grid-cols-5 gap-1.5 px-6 pt-6 sm:px-9 sm:pt-8">
          {questions.map((q, idx) => {
            const rec = answers.find((a) => a.questionId === q.id);
            const isCurrent = idx === currentIndex;
            let barColor = 'bg-[#E2E8F0]';
            if (rec) {
              barColor = rec.isCorrect ? 'bg-[#047857]' : 'bg-[#BE123C]';
            } else if (isCurrent) {
              barColor = 'bg-[#13294B]';
            }
            return (
              <div
                key={q.id}
                aria-hidden="true"
                className={`h-1.5 rounded-full transition-colors duration-200 ${barColor}`}
              />
            );
          })}
        </div>

        <div className="p-6 sm:p-9 space-y-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#111C2D] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(questions.length).padStart(2, '0')}
            </span>
            {currentQuestion.category.trim() && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#111C2D]">
                  {currentQuestion.category}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>난이도 {currentQuestion.difficulty}</span>
          </div>

          <div className="space-y-3">
            {currentQuestion.title.trim() && (
              <p className="text-sm font-medium text-[#43536B] break-keep">
                {currentQuestion.title}
              </p>
            )}
            <h1 className="text-xl sm:text-[1.55rem] font-semibold leading-[1.55] text-[#111C2D] text-balance break-keep">
              {currentQuestion.statement}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {(['O', 'X'] as OxAnswer[]).map((symbol) => {
              const isO = symbol === 'O';
              const label = isO ? '맞다 · 적정' : '틀리다 · 부적정';
              const isSelected = currentAnswer?.selectedAnswer === symbol;
              const isCorrectSymbol = currentQuestion.answer === symbol;

              let stateClasses =
                'bg-white border-[#C3CEDD] hover:border-[#13294B] hover:bg-[#F6F8FB] text-[#111C2D]';
              let markColor = isO ? 'text-[#047857]' : 'text-[#BE123C]';
              let subTag: string | null = null;

              if (currentAnswer) {
                if (isCorrectSymbol) {
                  stateClasses = 'bg-[#ECFDF5] border-[#047857] text-[#064E3B]';
                  markColor = 'text-[#047857]';
                  subTag = isSelected ? '정답 · 선택함' : '정답';
                } else if (isSelected) {
                  stateClasses = 'bg-[#FFF1F2] border-[#BE123C] text-[#881337]';
                  markColor = 'text-[#BE123C]';
                  subTag = '오답 · 선택함';
                } else {
                  stateClasses =
                    'bg-[#F6F8FB] border-[#DCE3EC] text-[#94A3B8] opacity-70';
                  markColor = 'text-[#94A3B8]';
                }
              }

              return (
                <button
                  key={symbol}
                  type="button"
                  disabled={Boolean(currentAnswer)}
                  onClick={() => handleSelectAnswer(symbol)}
                  className={`relative rounded-xl border p-6 min-h-[116px] flex flex-col items-start justify-between text-left transition-all duration-150 ${
                    !currentAnswer ? 'active:scale-[0.99]' : 'cursor-default'
                  } ${stateClasses}`}
                >
                  <div className="w-full flex items-start justify-between">
                    <span
                      className={`font-mono text-4xl font-semibold leading-none ${markColor}`}
                    >
                      {symbol}
                    </span>
                    {subTag ? (
                      <span className="text-xs font-semibold whitespace-nowrap">
                        {subTag}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-[#64748B]">
                        키 {symbol}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 text-sm font-semibold">{label}</div>
                </button>
              );
            })}
          </div>

          {currentAnswer && (
            <div className="pt-7 mt-2 border-t border-[#DCE3EC] space-y-6">
              <div
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-semibold ${
                  currentAnswer.isCorrect
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                }`}
              >
                {currentAnswer.isCorrect ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <X className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {currentAnswer.isCorrect ? '정답입니다' : '오답입니다'} · 정답{' '}
                  {currentQuestion.answer} (
                  {currentQuestion.answer === 'O' ? '맞다 · 적정' : '틀리다 · 부적정'})
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-semibold text-[#64748B]">정답 해설</h2>
                <p className="text-[15px] leading-[1.7] text-[#111C2D] break-keep">
                  {currentQuestion.explanation.trim() || '입력된 해설이 없습니다.'}
                </p>
              </div>

              <div className="pt-4 border-t border-[#DCE3EC] flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#13294B] hover:bg-[#1D3B6B] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>
                    {currentIndex + 1 < questions.length
                      ? '다음 문제'
                      : '결과 및 전체 해설 보기'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="px-1 text-[11px] text-[#64748B] flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          <strong className="font-mono text-[#43536B]">O / ←</strong> 맞다
        </span>
        <span>
          <strong className="font-mono text-[#43536B]">X / →</strong> 틀리다
        </span>
        <span>
          <strong className="font-mono text-[#43536B]">Enter</strong> 다음 문제
        </span>
      </div>
    </div>
  );
}
