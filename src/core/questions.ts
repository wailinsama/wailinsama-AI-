import { createId } from './ids.ts';
import { toSummary } from './summarize.ts';
import type {
  QuestionEntry,
  QuestionKind,
  QuestionStatus,
  TextAnchor,
} from './types.ts';

/** 单条问题的追问上限，产品固定为 1 */
export const FOLLOW_UP_LIMIT = 1;

/** 会话内下一个问题编号，从 1 开始 */
export function nextQuestionIndex(
  questions: readonly QuestionEntry[],
  sessionId: string,
): number {
  let max = 0;
  for (const question of questions) {
    if (question.sessionId === sessionId && question.index > max) {
      max = question.index;
    }
  }
  return max + 1;
}

export interface NewQuestionInput {
  sessionId: string;
  anchor: TextAnchor;
  /** 用户实际问的内容 */
  body: string;
  kind?: QuestionKind;
  /** 不传则从正文自动截取 */
  summary?: string;
  existing: readonly QuestionEntry[];
  now?: number;
}

export function createQuestion(input: NewQuestionInput): QuestionEntry {
  const now = input.now ?? Date.now();
  return {
    id: createId('q'),
    sessionId: input.sessionId,
    index: nextQuestionIndex(input.existing, input.sessionId),
    anchor: input.anchor,
    summary: toSummary(input.summary ?? input.body),
    body: input.body,
    kind: input.kind ?? 'concept',
    status: 'pending',
    isFollowUp: false,
    followUpCount: 0,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function setQuestionStatus(
  question: QuestionEntry,
  status: QuestionStatus,
  now = Date.now(),
): QuestionEntry {
  return { ...question, status, updatedAt: now };
}

export function canFollowUp(
  question: QuestionEntry,
  limit = FOLLOW_UP_LIMIT,
): boolean {
  return !question.isFollowUp && question.followUpCount < limit;
}

/** 记录一次追问；超限直接抛错，由调用方决定提示文案 */
export function recordFollowUp(
  question: QuestionEntry,
  limit = FOLLOW_UP_LIMIT,
  now = Date.now(),
): QuestionEntry {
  if (!canFollowUp(question, limit)) {
    throw new RangeError(`追问次数已达上限 ${limit}`);
  }
  return {
    ...question,
    followUpCount: question.followUpCount + 1,
    updatedAt: now,
  };
}
