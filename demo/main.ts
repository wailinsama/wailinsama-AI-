import { MemoryStorage, StudyArchive } from '../src/core/store.ts';
import type { QuestionKind } from '../src/core/types.ts';
import { createStudyUi } from '../src/ui/app.ts';

interface DemoMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  quote?: string;
}

interface Seed {
  messageId: string;
  quote: string;
  question: string;
  summary: string;
  kind: QuestionKind;
  explanation: string;
}

const conversation: DemoMessage[] = [
  { id: 'm1', role: 'user', text: '缓存穿透、击穿、雪崩到底怎么区分？' },
  {
    id: 'm2',
    role: 'ai',
    text: '缓存穿透是查询一个数据库里必然不存在的 key，每次请求都绕过缓存直击数据库。缓存击穿是某个热点 key 过期瞬间，大量请求同时打到数据库。缓存雪崩是大量 key 在同一时间集中过期。',
    quote: '缓存穿透',
  },
  { id: 'm3', role: 'user', text: '布隆过滤器为什么能挡住穿透？' },
  {
    id: 'm4',
    role: 'ai',
    text: '布隆过滤器用多个哈希函数把 key 映射到位数组的多个位置。只要有一个位是 0，这个 key 一定不存在，请求直接被拦下。',
    quote: '布隆过滤器',
  },
  { id: 'm5', role: 'user', text: '那它会有误判吗？' },
  {
    id: 'm6',
    role: 'ai',
    text: '会。布隆过滤器只能说「可能存在」或「一定不存在」，不存在漏判，但存在误判。误判率随插入量上升，需要按容量和哈希个数控制。',
    quote: '误判率',
  },
  { id: 'm7', role: 'user', text: '击穿和雪崩分别怎么防？' },
  {
    id: 'm8',
    role: 'ai',
    text: '击穿用互斥锁或逻辑过期，保证只有一个请求回源；雪崩用过期时间加随机抖动，再配合多级缓存和熔断降级。',
    quote: '互斥锁',
  },
  { id: 'm9', role: 'user', text: '逻辑过期具体怎么实现？' },
  {
    id: 'm10',
    role: 'ai',
    text: '逻辑过期不设置 Redis 的 TTL，而是在 value 里存一个 expireAt。读取时发现过期，先返回旧值，再由后台线程异步重建缓存。',
    quote: '逻辑过期',
  },
  { id: 'm11', role: 'user', text: '多级缓存的一致性怎么保证？' },
  {
    id: 'm12',
    role: 'ai',
    text: '本地缓存和 Redis 之间通常用失效通知或短 TTL 兜底。强一致做不到，只能把不一致窗口压到可接受范围。',
    quote: '多级缓存',
  },
  { id: 'm13', role: 'user', text: '熔断和降级有什么区别？' },
  {
    id: 'm14',
    role: 'ai',
    text: '熔断是依赖持续失败后主动切断调用，降级是切断后返回兜底结果。熔断负责「不再打」，降级负责「打不了给什么」。',
    quote: '熔断',
  },
  { id: 'm15', role: 'user', text: '热点 key 怎么发现？' },
  {
    id: 'm16',
    role: 'ai',
    text: '可以用 Redis 的 hotkeys 采样、代理层统计，或在业务侧对 key 访问计数。发现后做本地缓存或 key 拆分。',
    quote: '热点 key',
  },
  { id: 'm17', role: 'user', text: '布隆过滤器能删除元素吗？' },
  {
    id: 'm18',
    role: 'ai',
    text: '标准布隆过滤器不能删除，因为多个 key 共享位。需要删除时用计数布隆过滤器或布谷鸟过滤器。',
    quote: '计数布隆过滤器',
  },
  { id: 'm19', role: 'user', text: '缓存和数据库的双写顺序呢？' },
  {
    id: 'm20',
    role: 'ai',
    text: '常用做法是先更新数据库再删除缓存，配合延迟双删。强一致场景要加分布式锁或订阅 binlog。',
    quote: '延迟双删',
  },
];

const seeds: Seed[] = [
  {
    messageId: 'm2',
    quote: '缓存穿透',
    question: '穿透和击穿的区别是什么？',
    summary: '穿透与击穿',
    kind: 'concept',
    explanation:
      '穿透是查一个根本不存在的 key，缓存永远不会命中，请求每次都落到数据库。击穿是 key 本来存在，只是在过期的一瞬间被大量并发请求同时打到数据库。一个防的是「假的」，一个防的是「真的过期了」。',
  },
  {
    messageId: 'm4',
    quote: '布隆过滤器',
    question: '布隆过滤器为什么能防穿透？',
    summary: '布隆防穿透',
    kind: 'concept',
    explanation:
      '它把 key 经过多个哈希映射到位数组的若干位。只要有一位是 0，就说明这个 key 一定没写入过，可以直接拦掉；全是 1 才放行去查缓存和数据库。',
  },
  {
    messageId: 'm6',
    quote: '误判率',
    question: '误判率怎么控制？',
    summary: '误判率控制',
    kind: 'term',
    explanation:
      '误判率主要由位数组长度、哈希函数个数和已插入元素数决定。容量规划时按预估元素量的 1.5 到 2 倍申请位数组，再用公式反推哈希个数，通常能压到 1% 以下。',
  },
  {
    messageId: 'm8',
    quote: '互斥锁',
    question: '互斥锁和逻辑过期怎么选？',
    summary: '击穿方案',
    kind: 'concept',
    explanation:
      '互斥锁保证同一时刻只有一个请求回源，实现简单，但会让其他请求等待，吞吐下降。逻辑过期让所有请求先拿旧值，后台异步重建，延迟更稳，代价是短时间内读到旧数据。',
  },
  {
    messageId: 'm10',
    quote: '逻辑过期',
    question: '逻辑过期具体怎么实现？',
    summary: '逻辑过期',
    kind: 'code',
    explanation:
      'value 里带一个 expireAt 字段，Redis 层不设 TTL。读到数据先判断 expireAt：没过期直接返回；过期则返回旧值，同时投递一个异步任务去重建缓存并刷新 expireAt。',
  },
  {
    messageId: 'm12',
    quote: '多级缓存',
    question: '本地缓存怎么保持一致？',
    summary: '多级一致性',
    kind: 'concept',
    explanation:
      '常见做法是 Redis 更新后发一条失效消息，各实例收到后删本地缓存；消息不可靠时再用 1 到 3 秒的短 TTL 兜底。强一致要靠分布式锁或版本号，成本很高。',
  },
  {
    messageId: 'm14',
    quote: '熔断',
    question: '熔断和降级的区别？',
    summary: '熔断与降级',
    kind: 'term',
    explanation:
      '熔断是策略，依赖错误率超过阈值后直接切断调用一段时间；降级是结果，调用被切断或失败时返回兜底数据。熔断决定「还打不打」，降级决定「不打之后给什么」。',
  },
  {
    messageId: 'm16',
    quote: '热点 key',
    question: '热点 key 怎么发现？',
    summary: '热点 key',
    kind: 'fact',
    explanation:
      'Redis 4.0 之后可以用 redis-cli --hotkeys 抽样，代理层可以统计 key 访问频次，业务侧也能自己计数。发现后一般做本地缓存、key 拆分，或者给热点单独限流。',
  },
  {
    messageId: 'm18',
    quote: '计数布隆过滤器',
    question: '布隆过滤器能删除吗？',
    summary: '布隆删除',
    kind: 'concept',
    explanation:
      '标准布隆过滤器不能删，因为一个位会被多个 key 共享，清掉会误伤别人。计数布隆把每个位换成计数器，删除时减一；布谷鸟过滤器则通过踢出重排支持删除，空间效率更高。',
  },
  {
    messageId: 'm20',
    quote: '延迟双删',
    question: '双写顺序怎么定？',
    summary: '双写顺序',
    kind: 'code',
    explanation:
      '优先「先更新数据库，再删除缓存」。删除后延迟几百毫秒再删一次，清掉并发读回填的旧值。强一致场景再加分布式锁，或订阅 binlog 异步失效。',
  },
];

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

const chat = document.getElementById('chat') as HTMLElement;
const railHost = document.getElementById('rail') as HTMLElement;

chat.innerHTML = conversation
  .map((message) => {
    let body = escapeHtml(message.text);
    if (message.quote) {
      const quote = escapeHtml(message.quote);
      body = body.replace(quote, `<mark class="qa-hl">${quote}</mark>`);
    }
    return `<div class="msg msg--${message.role}" data-message-id="${message.id}"><div class="bubble">${body}</div></div>`;
  })
  .join('');

const archive = await StudyArchive.open(new MemoryStorage());

for (const seed of seeds) {
  const message = conversation.find((item) => item.id === seed.messageId);
  if (!message) continue;
  const rangeStart = Math.max(0, message.text.indexOf(seed.quote));
  const question = await archive.addQuestion({
    sessionId: 'demo',
    anchor: {
      messageId: seed.messageId,
      rangeStart,
      rangeEnd: rangeStart + seed.quote.length,
      quotedText: seed.quote,
    },
    body: seed.question,
    kind: seed.kind,
    summary: seed.summary,
  });
  await archive.recordAnswer(question.id, {
    explanation: seed.explanation,
    kind: seed.kind,
    summary: seed.summary,
  });
  await archive.setStatus(question.id, 'collapsed');
}

const ui = createStudyUi({
  archive,
  sessionId: 'demo',
  chat,
  railHost,
  explain: ({ text }) => ({
    question: `这段是什么意思：${text}`,
    explanation: `「${text}」在这段对话里是围绕缓存治理的一个关键概念。放回上下文看，重点在于它解决的问题，以及为此付出的代价。`,
    kind: 'term',
    summary: text,
  }),
});

const toggle = document.getElementById('record-toggle') as HTMLInputElement;
toggle.checked = archive.settings.recordEnabled;
toggle.addEventListener('change', async () => {
  await archive.updateSettings({ recordEnabled: toggle.checked });
  const opened = ui.popover.questionId;
  if (opened) ui.openQuestion(opened);
});
