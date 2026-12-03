import type { StudyArchive } from '../core/store.ts';
import type { ArchiveEntry, QuestionEntry, QuestionKind } from '../core/types.ts';
import { ArchivePanel } from './archive-panel.ts';
import { backupFilename, downloadJson } from './export.ts';
import { ExplainPopover } from './popover.ts';
import { QuestionRail } from './rail.ts';

export interface ExplainRequest {
  text: string;
  messageId: string;
  rangeStart: number;
  /** 选中片段所在消息的上下文，供模型理解 */
  context?: string;
  /** 追问原文；有值时模型回答追问而不是重新解释 */
  question?: string;
}

export interface ExplainResult {
  question?: string;
  explanation: string;
  kind?: QuestionKind;
  summary?: string;
}

export interface StudyUiOptions {
  archive: StudyArchive;
  sessionId: string;
  chat: HTMLElement;
  railHost: HTMLElement;
  explain: (request: ExplainRequest) => Promise<ExplainResult> | ExplainResult;
}

export interface StudyUi {
  rail: QuestionRail;
  popover: ExplainPopover;
  panel: ArchivePanel;
  refresh: () => void;
  openQuestion: (questionId: string) => void;
  destroy: () => void;
}

/**
 * 把 core 与三块 UI 接起来。
 * 宿主只负责给出对话容器、轨道容器和解释函数，其余行为一致。
 */
export function createStudyUi(options: StudyUiOptions): StudyUi {
  const { archive, sessionId, chat, railHost } = options;

  const popoverRoot = document.createElement('div');
  const panelRoot = document.createElement('div');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'qa-trigger';
  trigger.textContent = '解释这段';
  trigger.hidden = true;
  document.body.append(popoverRoot, panelRoot, trigger);

  let pending: { messageId: string; text: string; rangeStart: number; context: string } | null = null;
  let alignFrame = 0;

  // 点 X 后附着在引用语段侧面的最小化胶囊
  const chipRoot = document.createElement('div');
  chipRoot.className = 'qa-chip-layer';
  document.body.appendChild(chipRoot);
  const chips = new Map<string, HTMLButtonElement>();

  const panel = new ArchivePanel(panelRoot, () => {});
  const popover = new ExplainPopover(popoverRoot, chat, {
    onArchive: (anchor) => openPanel(anchor),
    onFollowUp: async (questionId, text) => {
      const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
      if (!question) throw new Error('问题不存在');
      const result = await options.explain({
        text: question.anchor.quotedText,
        messageId: question.anchor.messageId,
        rangeStart: question.anchor.rangeStart,
        context: question.explanation,
        question: text,
      });
      const updated = await archive.appendFollowUp(questionId, text, result.explanation);
      return { answer: result.explanation, count: updated.followUpCount };
    },
    onClose: (questionId) => showChip(questionId),
  });

  const rail = new QuestionRail(railHost, chat, {
    onSelect: (questionId) => openQuestion(questionId),
    onOpenAll: () => {
      const all = railHost.querySelector('.qa-rail__all');
      if (all) openPanel(all.getBoundingClientRect());
    },
  });
  // 右侧轨道不再展示，改为每个问题在语段左侧的胶囊
  railHost.style.display = 'none';

  function openQuestion(questionId: string): void {
    hideChip(questionId);
    const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
    if (!question) return;
    popover.show(question, {
      archiveCount: archive.listArchives(sessionId).length,
      recordEnabled: archive.settings.recordEnabled,
      followUpLimit: archive.settings.followUpLimit,
    });
  }

  function openPanel(anchor: DOMRect): void {
    panel.open(anchor, archive.listArchives(sessionId), archive.state.topics, {
      onOpen: openArchiveEntry,
      onDelete: async (entry) => {
        await archive.removeArchive(entry.id);
      },
      onUpdate: async (id, patch) => {
        await archive.updateArchive(id, patch);
      },
      onReview: async (id, known) => {
        await archive.reviewArchive(id, known);
      },
      onBackup: () => {
        downloadJson(backupFilename(), archive.exportState());
      },
      onImport: async (text) => {
        await archive.importState(JSON.parse(text));
        refresh();
        openPanel(anchor);
      },
    });
  }

  /** 全局档案面板由 client.ts 独立挂载；这里只接收它选中的条目 */
  const onOpenEntry = (event: Event): void => {
    const entry = (event as CustomEvent<{ entry?: ArchiveEntry }>).detail?.entry;
    if (entry) openArchiveEntry(entry);
  };

  /** 档案条目二次点开：优先回到源问题（含追问），源问题已删则用档案内容只读展示 */
  function openArchiveEntry(entry: ArchiveEntry): void {
    panel.close();
    const source = entry.sourceQuestionId
      ? archive.listQuestions(sessionId).find((item) => item.id === entry.sourceQuestionId)
      : undefined;
    if (source) {
      openQuestion(source.id);
      return;
    }
    const readonly: QuestionEntry = {
      id: entry.id,
      sessionId,
      index: 0,
      anchor: { messageId: '', rangeStart: 0, rangeEnd: 0, quotedText: '' },
      summary: entry.title,
      body: entry.title,
      kind: entry.kind,
      status: 'shown',
      isFollowUp: false,
      followUpCount: 0,
      archived: true,
      archiveId: entry.id,
      explanation: entry.content,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
    popover.show(readonly, {
      archiveCount: archive.listArchives(sessionId).length,
      recordEnabled: archive.settings.recordEnabled,
      followUpLimit: 0,
    });
  }

  function refresh(): void {
    const questions = archive.listQuestions(sessionId);
    rail.setQuestions(questions);
    // 每个问题在各自选中语段左侧常驻一个胶囊
    for (const question of questions) showChip(question.id);
    for (const id of [...chips.keys()]) {
      if (!questions.some((question) => question.id === id)) hideChip(id);
    }
  }

  function hideTrigger(): void {
    pending = null;
    trigger.hidden = true;
    stopAlign();
  }

  /** DSH 自带「引用文本」的浮动工具条；可见时把「解释这段」对齐到它同一行 */
  const findSurface = (): HTMLElement | null => {
    const el = document.querySelector<HTMLElement>('[data-text-interaction-surface]');
    if (!el || el.getAttribute('aria-hidden') === 'true') return null;
    const rect = el.getBoundingClientRect();
    return rect.width >= 2 && rect.height >= 2 ? el : null;
  };

  const defaultTriggerPos = (rect: DOMRect): void => {
    trigger.style.left = `${Math.min(
      Math.max(8, rect.left + rect.width / 2 - 40),
      window.innerWidth - 100,
    )}px`;
    trigger.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 44)}px`;
  };

  const alignTrigger = (): void => {
    if (trigger.hidden) return;
    const surface = findSurface();
    if (surface) {
      const s = surface.getBoundingClientRect();
      const w = trigger.offsetWidth || 88;
      const h = trigger.offsetHeight || 26;
      // 放在「引用文本」左侧并垂直居中，保持同一行；左侧贴边则放右侧
      let left = s.left - w - 8;
      if (left < 8) left = s.right + 8;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      const top = Math.max(8, Math.min(s.top + (s.height - h) / 2, window.innerHeight - h - 8));
      trigger.style.left = `${left}px`;
      trigger.style.top = `${top}px`;
    }
    alignFrame = requestAnimationFrame(alignTrigger);
  };

  function startAlign(): void {
    cancelAnimationFrame(alignFrame);
    alignFrame = requestAnimationFrame(alignTrigger);
  }

  function stopAlign(): void {
    cancelAnimationFrame(alignFrame);
    alignFrame = 0;
  }

  /** 在消息 DOM 内按字符偏移取语段矩形，用于把胶囊贴到引用语段侧面 */
  function locateRange(root: HTMLElement, start: number, end: number): DOMRect | null {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let pos = 0;
    let startNode: Text | null = null;
    let startOff = 0;
    let endNode: Text | null = null;
    let endOff = 0;
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node as Text;
      const len = text.data.length;
      if (!startNode && pos + len > start) {
        startNode = text;
        startOff = start - pos;
      }
      if (pos + len >= end) {
        endNode = text;
        endOff = end - pos;
        break;
      }
      pos += len;
    }
    if (!startNode || !endNode) return null;
    const range = document.createRange();
    try {
      range.setStart(startNode, Math.max(0, Math.min(startOff, startNode.data.length)));
      range.setEnd(endNode, Math.max(0, Math.min(endOff, endNode.data.length)));
    } catch {
      return null;
    }
    const rect = range.getBoundingClientRect();
    return rect.width || rect.height ? rect : null;
  }

  /**
   * 从锚点向上找「包含选中文字、且有实际尺寸」的最小祖先 = 该条消息的正文容器。
   * DSH 正文没有 data-message-id，只有 actions 区的 .qa-anchor 带 id；
   * 用 quotedText 反向收敛，比按文本长度猜消息根更准。
   */
  function messageScopeFor(anchor: HTMLElement, quote: string): HTMLElement | null {
    let current = anchor.parentElement;
    while (current && current !== chat) {
      const rect = current.getBoundingClientRect();
      if (rect.height > 40 && rect.width > 80 && (current.textContent ?? '').includes(quote)) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  /** 在一段文本里找 quote 的所有出现，取最接近 preferred 偏移的那个 */
  function nearestQuoteIndex(full: string, quote: string, preferred: number): number {
    let idx = full.indexOf(quote);
    if (idx < 0) return -1;
    let best = idx;
    let bestDist = Math.abs(idx - preferred);
    while (true) {
      idx = full.indexOf(quote, idx + 1);
      if (idx < 0) break;
      const dist = Math.abs(idx - preferred);
      if (dist < bestDist) {
        best = idx;
        bestDist = dist;
      }
    }
    return best;
  }

  function rectForQuestion(question: QuestionEntry): DOMRect | null {
    const quote = question.anchor.quotedText;
    if (!quote) return null;
    // 优先限定在 question 对应消息的正文容器内，避免整段 chat 里撞到重复文本
    const anchor = chat.querySelector<HTMLElement>(
      `.qa-anchor[data-message-id="${question.anchor.messageId}"]`,
    );
    const scope = anchor ? messageScopeFor(anchor, quote) ?? chat : chat;
    const full = scope.textContent ?? '';
    const index = nearestQuoteIndex(full, quote, question.anchor.rangeStart);
    if (index < 0) return null;
    return locateRange(scope, index, index + quote.length);
  }

  function positionChip(el: HTMLButtonElement, rect: DOMRect): void {
    const w = el.offsetWidth || 30;
    const h = el.offsetHeight || 22;
    // 锁死：只贴在选中语段左侧
    const left = Math.max(4, Math.min(rect.left - w - 6, window.innerWidth - w - 4));
    const top = Math.max(
      8,
      Math.min(rect.top + rect.height / 2 - h / 2, window.innerHeight - h - 8),
    );
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  /** 输入框卡片的矩形：从可编辑区向上找「宽度占满、高度像输入框」的容器 */
  function composerRect(): DOMRect | null {
    const editable = Array.from(
      document.querySelectorAll<HTMLElement>('[contenteditable="true"]'),
    ).find((el) => el.getBoundingClientRect().height > 0);
    if (!editable) return null;
    let node: HTMLElement | null = editable;
    let best: HTMLElement = editable;
    while (node) {
      const r = node.getBoundingClientRect();
      if (r.height > 400) break; // 比输入框还高的容器就不是输入框了
      if (r.width >= window.innerWidth * 0.5 && r.height >= 40) best = node;
      node = node.parentElement;
    }
    return best.getBoundingClientRect();
  }

  /** 定位胶囊；胶囊靠近/进入输入框（含下半段工具行）就提前隐去 */
  function placeChip(el: HTMLElement, rect: DOMRect, box: DOMRect | null): void {
    positionChip(el, rect);
    const chip = el.getBoundingClientRect();
    const boundary = box ? box.top : chat.getBoundingClientRect().bottom;
    // 提前 8px 相交即隐，避免任何穿模
    el.style.display = chip.bottom > boundary - 8 ? 'none' : 'block';
  }

  function updateChips(): void {
    const questions = archive.listQuestions(sessionId);
    const box = composerRect();
    for (const [id, el] of [...chips]) {
      const question = questions.find((item) => item.id === id);
      const rect = question ? rectForQuestion(question) : null;
      // 语段滚出视口就隐藏，避免被夹到顶部/底部造成穿模
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
        el.style.display = 'none';
        continue;
      }
      placeChip(el, rect, box);
    }
  }

  let chipFrame = 0;

  /** 滚动时每帧最多重算一次胶囊位置，避免每个 scroll 事件都全量扫描文本 */
  function scheduleChips(): void {
    if (chipFrame) return;
    chipFrame = requestAnimationFrame(() => {
      chipFrame = 0;
      updateChips();
    });
  }

  function showChip(questionId: string): void {
    if (chips.has(questionId)) return;
    const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
    if (!question) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'qa-chip-anchor';
    el.textContent = `Q${question.index}`;
    el.title = question.summary;
    el.addEventListener('click', () => openQuestion(questionId));
    chipRoot.appendChild(el);
    chips.set(questionId, el);
    const rect = rectForQuestion(question);
    if (rect && rect.bottom >= 0 && rect.top <= window.innerHeight) placeChip(el, rect, composerRect());
    else el.style.display = 'none';
  }

  function hideChip(questionId: string): void {
    const el = chips.get(questionId);
    if (!el) return;
    el.remove();
    chips.delete(questionId);
  }

  /** DSH 的消息容器是哈希类名，靠锚点反查所属消息 */
  const findAnchoredMessage = (element: Element | null): HTMLElement | null => {
    let current: Element | null = element;
    while (current && current !== chat) {
      if (current.querySelector('.qa-anchor[data-message-id]')) return current as HTMLElement;
      current = current.parentElement;
    }
    return null;
  };

  const onMouseUp = (): void => {
    window.setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        hideTrigger();
        return;
      }
      const text = selection.toString().trim();
      if (!text) {
        hideTrigger();
        return;
      }

      const range = selection.getRangeAt(0);
      const node = range.commonAncestorContainer;
      const element =
        node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
      const message =
        element?.closest<HTMLElement>('.msg') ?? findAnchoredMessage(element);
      const messageId =
        message?.dataset.messageId ??
        message?.querySelector<HTMLElement>('.qa-anchor[data-message-id]')?.dataset.messageId ??
        '';
      if (!message || !chat.contains(message) || !messageId) {
        hideTrigger();
        return;
      }

      pending = {
        messageId,
        text,
        rangeStart: Math.max(0, (message.textContent ?? '').indexOf(text)),
        context: (message.textContent ?? '').trim().slice(0, 1500),
      };

      defaultTriggerPos(range.getBoundingClientRect());
      trigger.hidden = false;
      startAlign();
    }, 0);
  };

  const onMouseDown = (): void => {
    popover.hide();
    hideTrigger();
  };

  const onScroll = (): void => {
    hideTrigger();
    popover.reposition();
    scheduleChips();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    if (panel.isOpen) {
      panel.close();
      return;
    }
    if (popover.isExpanded) {
      popover.collapse();
      return;
    }
    if (popover.isOpen) {
      popover.hide();
      return;
    }
    hideTrigger();
  };

  const onTrigger = async (): Promise<void> => {
    if (!pending) return;
    const { messageId, text, rangeStart, context } = pending;
    pending = null;
    // 立刻给出可见反馈，避免"点了没反应"
    trigger.disabled = true;
    trigger.textContent = '解释中…';

    let result: ExplainResult;
    try {
      result = await options.explain({ text, messageId, rangeStart, context });
    } catch (error) {
      result = {
        explanation: `解释失败：${(error as Error)?.message ?? '未知错误'}`,
        kind: 'term',
        summary: text.slice(0, 12),
      };
    }

    try {
      const question = await archive.addQuestion({
        sessionId,
        anchor: {
          messageId,
          rangeStart,
          rangeEnd: rangeStart + text.length,
          quotedText: text,
        },
        body: result.question ?? `这段是什么意思：${text}`,
        kind: result.kind ?? 'term',
        summary: result.summary ?? text,
      });
      await archive.recordAnswer(question.id, {
        explanation: result.explanation,
        kind: result.kind,
        summary: result.summary,
      });
      await archive.setStatus(question.id, 'collapsed');
      refresh();
      openQuestion(question.id);
    } catch {
      // 存档失败也不能吞掉解释结果，用临时条目直接展示
      const now = Date.now();
      const draft: QuestionEntry = {
        id: `draft_${now}`,
        sessionId,
        index: archive.listQuestions(sessionId).length + 1,
        anchor: {
          messageId,
          rangeStart,
          rangeEnd: rangeStart + text.length,
          quotedText: text,
        },
        summary: result.summary ?? text,
        body: result.question ?? `这段是什么意思：${text}`,
        kind: result.kind ?? 'term',
        status: 'collapsed',
        isFollowUp: false,
        followUpCount: 0,
        archived: false,
        explanation: result.explanation,
        createdAt: now,
        updatedAt: now,
      };
      popover.show(draft, {
        archiveCount: archive.listArchives(sessionId).length,
        recordEnabled: archive.settings.recordEnabled,
        followUpLimit: 0,
      });
    } finally {
      trigger.disabled = false;
      trigger.textContent = '解释这段';
      trigger.hidden = true;
      stopAlign();
    }
  };

  chat.addEventListener('mouseup', onMouseUp);
  chat.addEventListener('mousedown', onMouseDown);
  chat.addEventListener('scroll', onScroll);
  trigger.addEventListener('click', onTrigger);
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', scheduleChips);
  window.addEventListener('study-archive:open-entry', onOpenEntry);

  // 输入框变高会挤压聊天区，导致胶囊相对输入框的位置变化，需要重算
  const chipResize = new ResizeObserver(scheduleChips);
  chipResize.observe(chat);

  refresh();

  return {
    rail,
    popover,
    panel,
    refresh,
    openQuestion,
    destroy() {
      chat.removeEventListener('mouseup', onMouseUp);
      chat.removeEventListener('mousedown', onMouseDown);
      chat.removeEventListener('scroll', onScroll);
      trigger.removeEventListener('click', onTrigger);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', scheduleChips);
      window.removeEventListener('study-archive:open-entry', onOpenEntry);
      stopAlign();
      chipResize.disconnect();
      cancelAnimationFrame(chipFrame);
      chips.clear();
      chipRoot.remove();
      rail.destroy();
      popover.hide();
      panel.close();
      popoverRoot.remove();
      panelRoot.remove();
      trigger.remove();
    },
  };
}
