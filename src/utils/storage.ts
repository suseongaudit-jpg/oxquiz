export function getGradeSummary(score: number, total: number): {
  title: string;
  description: string;
} {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) {
    return {
      title: '5문제 모두 정답입니다',
      description: '주요 감사 기준과 포인트를 정확하게 이해하고 있습니다.',
    };
  }
  if (ratio >= 0.8) {
    return {
      title: '우수한 이해도입니다',
      description: '대부분의 사례를 정확히 판단했습니다. 틀린 1문제의 해설만 가볍게 확인해 보세요.',
    };
  }
  if (ratio >= 0.6) {
    return {
      title: '핵심 원칙을 잘 알고 있습니다',
      description: '예외 규정이나 기한 기준을 아래 해설에서 다시 확인해 보세요.',
    };
  }
  return {
    title: '해설을 확인하고 다시 도전해 보세요',
    description: '각 문항의 정답 해설을 읽어본 뒤 다시 5문제를 풀어볼 수 있습니다.',
  };
}
