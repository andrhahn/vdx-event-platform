import type {
  TicketmasterEvent,
  ScoredEvent,
  ScoreBreakdown,
  SessionAnswer,
  QuestionConfig,
} from '@vdx/shared';

interface ScoringContext {
  questions: QuestionConfig[];
  answers: SessionAnswer[];
}

function scoreEventAgainstAnswer(
  event: TicketmasterEvent,
  question: QuestionConfig,
  answer: SessionAnswer
): ScoreBreakdown {
  const base: Omit<ScoreBreakdown, 'matched' | 'contribution'> = {
    questionId: question.id,
    label: question.label,
    weight: 0,
  };

  if (question.type === 'single_select' && question.options) {
    const selectedOption = question.options.find(
      (o: { value: string }) => o.value === answer.value
    );
    if (!selectedOption) return { ...base, matched: false, contribution: 0 };

    const weight = selectedOption.scoreWeight ?? 0;

    // Radius question: always count as matched (TM API already filtered by radius)
    if (question.id === 'travel-distance') {
      return { ...base, weight, matched: true, contribution: weight };
    }

    // Category/segment match
    const segmentId = event.classifications?.[0]?.segment?.id;
    const matched = segmentId === selectedOption.ticketmasterParam;
    return { ...base, weight, matched, contribution: matched ? weight : 0 };
  }

  if (question.type === 'text') {
    const text = typeof answer.value === 'string' ? answer.value.toLowerCase() : '';
    if (!text) return { ...base, matched: false, contribution: 0 };
    const weight = question.scoreWeight ?? 0;

    // City is used as a TM API filter — all returned events are already in the city
    if (question.id === 'city') {
      return { ...base, weight, matched: true, contribution: weight };
    }

    const matched = event.name.toLowerCase().includes(text);
    return { ...base, weight, matched, contribution: matched ? weight : 0 };
  }

  if (question.type === 'range') {
    const rangeVal = answer.value as { min: number; max: number } | undefined;
    if (!rangeVal || typeof rangeVal !== 'object')
      return { ...base, matched: false, contribution: 0 };
    const weight = question.scoreWeight ?? 0;

    // Price range
    if (question.id === 'budget') {
      const priceRanges = event.priceRanges;
      if (!priceRanges || priceRanges.length === 0)
        return { ...base, weight, matched: false, contribution: 0 };
      const minPrice = Math.min(...priceRanges.map((p: { min: number }) => p.min));
      const matched = minPrice >= rangeVal.min && minPrice <= rangeVal.max;
      return { ...base, weight, matched, contribution: matched ? weight : 0 };
    }

    // Date range — min/max are day offsets from now
    if (question.id === 'date-range') {
      const eventDate = event.dates.start.dateTime ?? event.dates.start.localDate;
      if (!eventDate) return { ...base, weight, matched: false, contribution: 0 };
      const eventTs = new Date(eventDate).getTime();
      const now = Date.now();
      const startTs = now + rangeVal.min * 86400000;
      const endTs = now + rangeVal.max * 86400000;
      const matched = eventTs >= startTs && eventTs <= endTs;
      return { ...base, weight, matched, contribution: matched ? weight : 0 };
    }
  }

  return { ...base, matched: false, contribution: 0 };
}

export function scoreEvents(events: TicketmasterEvent[], ctx: ScoringContext): ScoredEvent[] {
  const { questions, answers } = ctx;

  const maxPossibleScore = questions.reduce((sum, q) => {
    if (!answers.some((a) => a.questionId === q.id)) return sum;
    if (q.type === 'single_select' && q.options) {
      const maxWeight = Math.max(
        ...q.options.map((o: { scoreWeight?: number }) => o.scoreWeight ?? 0)
      );
      return sum + maxWeight;
    }
    if (q.type === 'text') return sum + (q.scoreWeight ?? 0);
    if (q.type === 'range') return sum + (q.scoreWeight ?? 0);
    return sum;
  }, 0);

  return events
    .map((event) => {
      const scoreBreakdown: ScoreBreakdown[] = [];
      let rawScore = 0;

      for (const answer of answers) {
        const question = questions.find((q) => q.id === answer.questionId);
        if (!question) continue;

        const breakdown = scoreEventAgainstAnswer(event, question, answer);
        scoreBreakdown.push(breakdown);
        rawScore += breakdown.contribution;
      }

      const relevanceScore =
        maxPossibleScore > 0 ? Math.round((rawScore / maxPossibleScore) * 100) : 0;

      return { ...event, relevanceScore, scoreBreakdown };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}
