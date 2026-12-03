import test from 'node:test';
import assert from 'node:assert/strict';

import { MemoryStorage, StudyArchive } from '../src/core/store.ts';

const anchor = {
  messageId: 'm1',
  rangeStart: 0,
  rangeEnd: 4,
  quotedText: '缓存穿透',
};

const input = {
  sessionId: 's1',
  anchor,
  body: '缓存穿透和缓存击穿怎么区分？',
};

test('记录开关打开时，解释自动写入档案', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const question = await archive.addQuestion(input);
  const result = await archive.recordAnswer(question.id, {
    explanation: '缓存穿透是查询数据库里必然不存在的 key。',
    kind: 'concept',
  });

  assert.ok(result.archive);
  assert.equal(result.question.archived, true);
  assert.equal(result.question.archiveId, result.archive.id);
  assert.equal(archive.listArchives('s1').length, 1);
  assert.deepEqual(archive.state.profile.topTopics, [
    { topicId: 'concept', count: 1 },
  ]);
  assert.equal(archive.state.topics[0].name, '概念');
});

test('记录开关关闭时只更新问题，不写档案', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  await archive.updateSettings({ recordEnabled: false });
  const question = await archive.addQuestion(input);
  const result = await archive.recordAnswer(question.id, {
    explanation: '只展示，不记录。',
  });

  assert.equal(result.archive, undefined);
  assert.equal(result.question.archived, false);
  assert.equal(archive.listArchives('s1').length, 0);
  assert.equal(archive.state.profile.stats.totalArchives, 0);
});

test('追问保存问答，超过上限后拒绝', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const question = await archive.addQuestion(input);
  const updated = await archive.appendFollowUp(question.id, '再举一个例子', '例如按位数组判断。');

  assert.equal(updated.followUpCount, 1);
  assert.deepEqual(updated.followUps, [
    { question: '再举一个例子', answer: '例如按位数组判断。' },
  ]);
  await assert.rejects(
    () => archive.appendFollowUp(question.id, '还能再问吗', '不能'),
    /上限/,
  );
});

test('状态持久化后可重新打开', async () => {
  const storage = new MemoryStorage();
  const first = await StudyArchive.open(storage);
  const question = await first.addQuestion(input);
  await first.recordAnswer(question.id, { explanation: '解释' });

  const second = await StudyArchive.open(storage);
  assert.equal(second.listQuestions('s1')[0].id, question.id);
  assert.equal(second.listArchives('s1').length, 1);
});

test('删除问题会清掉来源档案', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const question = await archive.addQuestion(input);
  await archive.recordAnswer(question.id, { explanation: '解释' });
  await archive.removeQuestion(question.id);

  assert.equal(archive.listQuestions('s1').length, 0);
  assert.equal(archive.listArchives('s1').length, 0);
  assert.equal(archive.state.profile.stats.totalArchives, 0);
});

test('追问第二次抛错', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const question = await archive.addQuestion(input);
  await archive.followUp(question.id);
  await assert.rejects(() => archive.followUp(question.id), RangeError);
});

test('问题编号在会话内连续', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const first = await archive.addQuestion(input);
  const second = await archive.addQuestion(input);

  assert.equal(first.index, 1);
  assert.equal(second.index, 2);
});

test('删除档案会清掉问题的归档标记，但保留问题本身', async () => {
  const archive = await StudyArchive.open(new MemoryStorage());
  const question = await archive.addQuestion(input);
  const result = await archive.recordAnswer(question.id, { explanation: '解释' });
  const archiveId = result.archive!.id;

  await archive.removeArchive(archiveId);

  assert.equal(archive.listArchives('s1').length, 0);
  const questions = archive.listQuestions('s1');
  assert.equal(questions.length, 1);
  assert.equal(questions[0].archived, false);
  assert.equal(questions[0].archiveId, undefined);
  assert.equal(archive.state.profile.stats.totalArchives, 0);
});
