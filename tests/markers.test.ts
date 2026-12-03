import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeFade,
  groupQuestionsForRail,
  nearestMarkerIndex,
  resolveMarkerTops,
  sliderValueFromRatio,
} from '../src/core/markers.ts';
import type { QuestionEntry } from '../src/core/types.ts';

function makeQuestion(
  id: string,
  index: number,
  messageId: string,
  summary = '概括',
): QuestionEntry {
  return {
    id,
    sessionId: 's1',
    index,
    anchor: {
      messageId,
      rangeStart: 0,
      rangeEnd: 4,
      quotedText: '原文',
    },
    summary,
    body: '问题正文',
    kind: 'concept',
    status: 'collapsed',
    isFollowUp: false,
    followUpCount: 0,
    archived: false,
    createdAt: 0,
    updatedAt: 0,
  };
}

test('同一条消息的多个问题合并成一个标记', () => {
  const markers = groupQuestionsForRail([
    makeQuestion('q3', 3, 'm1'),
    makeQuestion('q1', 1, 'm1'),
    makeQuestion('q2', 2, 'm2'),
  ]);

  assert.equal(markers.length, 2);
  assert.equal(markers[0].label, 'Q1·3');
  assert.equal(markers[0].count, 2);
  assert.equal(markers[1].label, 'Q2');
});

test('渐隐随边缘距离线性变化，出界后卸载', () => {
  assert.deepEqual(computeFade(0), { opacity: 0, translateY: 8, visible: true });
  assert.deepEqual(computeFade(24), { opacity: 0.5, translateY: 4, visible: true });
  assert.deepEqual(computeFade(48), { opacity: 1, translateY: 0, visible: true });
  assert.equal(computeFade(-1).visible, false);
});

test('标记避让保持最小间距', () => {
  assert.deepEqual(resolveMarkerTops([100, 104, 140], 24), [100, 124, 148]);
});

test('滑块吸附到最近刻度并夹紧两端', () => {
  assert.equal(nearestMarkerIndex([0, 100, 200], 140), 1);
  assert.equal(nearestMarkerIndex([], 10), -1);
  assert.equal(sliderValueFromRatio(0.5, 5), 2);
  assert.equal(sliderValueFromRatio(2, 5), 4);
  assert.equal(sliderValueFromRatio(-1, 5), 0);
  assert.equal(sliderValueFromRatio(0.5, 0), -1);
});
