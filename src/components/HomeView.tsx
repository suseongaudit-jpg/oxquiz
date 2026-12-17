import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { AuditQuizItem, QuizOrderMode } from '../types/audit';

const HERO_IMAGE_SRC = '/src/assets/images/audit_editorial_desk_1796433902235.jpg';

interface HomeViewProps {
  questions: AuditQuizItem[];
  onStartQuiz: (order: QuizOrderMode) => void;
}

export function HomeView({ questions, onStartQuiz }: HomeViewProps) {
  const [heroImageError, setHeroImageError] = useState(false);
  const [orderMode, setOrderMode] = useState<QuizOrderMode>('ordered');

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      {/* Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#DCE3EC] rounded-xl p-7 sm:p-10">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B]">
              <span>감사사례 OX 퀴즈</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">총 {questions.length}문제</span>
              <span aria-hidden="true">·</span>
              <span>정답 및 해설</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#111C2D] leading-[1.24] text-balance">
              핵심 감사사례 5문제 OX 퀴즈
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-[#43536B] max-w-[52ch]">
              5개의 OX 문제를 풀어보고 각 문항의 정답과 해설을 바로 확인할 수 있습니다.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#DCE3EC] space-y-5">
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#64748B]">
                문항 순서
              </span>
              <div
                role="group"
                aria-label="문항 순서"
                className="inline-flex items-center gap-1 p-1 bg-[#EEF2F7] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setOrderMode('ordered')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    orderMode === 'ordered'
                      ? 'bg-white text-[#111C2D] shadow-xs'
                      : 'text-[#43536B] hover:text-[#111C2D]'
                  }`}
                >
                  기본 순서
                </button>
                <button
                  type="button"
                  onClick={() => setOrderMode('shuffled')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    orderMode === 'shuffled'
                      ? 'bg-white text-[#111C2D] shadow-xs'
                      : 'text-[#43536B] hover:text-[#111C2D]'
                  }`}
                >
                  순서 섞기
                </button>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onStartQuiz(orderMode)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#13294B] hover:bg-[#1D3B6B] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
              >
                <span>5문제 풀기 시작</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Hero Visual Column */}
        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#DCE3EC] bg-[#EEF2F7] min-h-[260px] lg:min-h-0">
          {!heroImageError ? (
            <img
              src={HERO_IMAGE_SRC}
              alt="정돈된 감사사례 기록철과 남색 법령집, 만년필이 놓인 책상"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="w-full h-full object-cover object-center lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#EEF2F7] to-[#DCE3EC]">
              <BookOpen className="w-10 h-10 text-[#13294B] mb-3" />
              <p className="font-editorial text-lg font-bold text-[#111C2D]">감사사례 OX 퀴즈</p>
              <p className="text-xs text-[#43536B] mt-1">총 5문제 · 정답 및 해설</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
