import test from 'node:test';
import assert from 'node:assert/strict';

import {
  canFollowUp,
  createQuestion,
  nextQuestionIndex,
  recordFollowUp,
} from '../src/core/questions.ts';
import { toSummary } from '../src/core/summarize.ts';

const anchor = {
  messageId: 'm1',
  rangeStart: 2,
  rangeEnd: 6,
  quotedText: '缓存穿透',
};

test('问题编号按会话自增', () => {
  const existing = [
    createQuestion({
      sessionId: 's1',
      anchor,
      body: '第一个问题',
      existing: [],
    }),
  ];

  assert.equal(nextQuestionIndex(existing, 's1'), 2);
  assert.equal(nextQuestionIndex(existing, 's2'), 1);
});

test('新建问题自动截取概括', () => {
  const question = createQuestion({
    sessionId: 's1',
    anchor,
    body: '缓存穿透和缓存击穿怎么区分？',
    existing: [],
  });

  assert.equal(question.summary, '缓存穿透和缓…');
  assert.equal(question.status, 'pending');
  assert.equal(question.followUpCount, 0);
});

test('追问上限为 1，第二次直接拒绝', () => {
  const question = createQuestion({
    sessionId: 's1',
    anchor,
    body: '什么是布隆过滤器',
    existing: [],
  });

  const once = recordFollowUp(question);
  assert.equal(once.followUpCount, 1);
  assert.equal(canFollowUp(once), false);
  assert.throws(() => recordFollowUp(once), RangeError);
});

test('概括裁掉结尾标点', () => {
  assert.equal(toSummary('什么是布隆过滤器？', 6), '什么是布隆过…');
  assert.equal(toSummary('  短问题  '), '短问题');
});
