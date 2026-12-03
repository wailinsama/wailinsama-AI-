import type { QuestionEntry, QuestionKind } from './types.ts';

/** 边界渐隐带宽度 */
export const FADE_DISTANCE = 48;
/** 渐隐时的最大位移 */
export const FADE_TRAVEL = 8;
/** 标记之间的最小垂直间距 */
export const MIN_MARKER_GAP = 24;

/** 一条消息在轨道上的标记；同消息多问会合并 */
export interface RailMarker {
  messageId: string;
  questionIds: string[];
  indices: number[];
  /** `Q2·3` */
  label: string;
  /** 常驻概括，取第一条 */
  summary: string;
  count: number;
  kind: QuestionKind;
}

/**
 * 按消息合并问题，顺序沿用问题编号。
 * 同一条消息里问了 Q2、Q3，只产出一个 `Q2·3` 标记。
 */
export function groupQuestionsForRail(
  questions: readonly QuestionEntry[],
): RailMarker[] {
  const ordered = [...questions].sort((a, b) => a.index - b.index);
  const byMessage = new Map<string, RailMarker>();

  for (const question of ordered) {
    const existing = byMessage.get(question.anchor.messageId);
    if (!existing) {
      byMessage.set(question.anchor.messageId, {
        messageId: question.anchor.messageId,
        questionIds: [question.id],
        indices: [question.index],
        label: `Q${question.index}`,
        summary: question.summary,
        count: 1,
        kind: question.kind,
      });
      continue;
    }
    existing.questionIds.push(question.id);
    existing.indices.push(question.index);
    existing.label = `Q${existing.indices.join('·')}`;
    existing.count += 1;
  }

  return [...byMessage.values()];
}

export interface FadeState {
  opacity: number;
  translateY: number;
  visible: boolean;
}

/**
 * 按标记到视口边缘的距离算渐隐。
 * distanceToEdge < 0 表示已完全出界，可以卸载。
 * 返回值里的 translateY 以「向下为正」，上边缘调用方取负。
 */
export function computeFade(
  distanceToEdge: number,
  fadeDistance = FADE_DISTANCE,
): FadeState {
  if (distanceToEdge < 0) {
    return { opacity: 0, translateY: 0, visible: false };
  }
  if (distanceToEdge >= fadeDistance) {
    return { opacity: 1, translateY: 0, visible: true };
  }
  const t = distanceToEdge / fadeDistance;
  return { opacity: t, translateY: (1 - t) * FADE_TRAVEL, visible: true };
}

/** 视口外再留一个渐隐带，保证入场前已挂载 */
export function isMarkerInView(
  center: number,
  viewportTop: number,
  viewportBottom: number,
  margin = FADE_DISTANCE,
): boolean {
  return center >= viewportTop - margin && center <= viewportBottom + margin;
}

/**
 * 按最小间距向下避让。
 * desiredTops 需按视觉顺序传入；返回数组与入参等长。
 */
export function resolveMarkerTops(
  desiredTops: readonly number[],
  minGap = MIN_MARKER_GAP,
): number[] {
  const resolved: number[] = [];
  desiredTops.forEach((top, i) => {
    const previous = resolved[i - 1];
    resolved.push(previous === undefined ? top : Math.max(top, previous + minGap));
  });
  return resolved;
}

/** 滑块位置吸附到最近的问题刻度 */
export function nearestMarkerIndex(
  positions: readonly number[],
  value: number,
): number {
  if (positions.length === 0) return -1;
  let best = 0;
  let bestDistance = Math.abs(positions[0] - value);
  for (let i = 1; i < positions.length; i += 1) {
    const distance = Math.abs(positions[i] - value);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  return best;
}

/** 拖拽比例 → 问题索引，两端夹紧 */
export function sliderValueFromRatio(ratio: number, count: number): number {
  if (count <= 0) return -1;
  const clamped = Math.min(1, Math.max(0, ratio));
  return Math.min(count - 1, Math.round(clamped * (count - 1)));
}
