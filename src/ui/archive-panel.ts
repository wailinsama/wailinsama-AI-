import type { ArchiveEntry, QuestionKind, Topic } from '../core/types.ts';
import { buildMarkdown, copyText, downloadMarkdown, exportFilename } from './export.ts';
import { guardScrollLayer } from './scroll-guard.ts';

const KIND_LABEL: Record<QuestionKind, string> = {
  concept: '概念',
  term: '术语',
  code: '代码',
  fact: '事实',
};

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

export class ArchivePanel {
  #root: HTMLElement;
  #el: HTMLElement | null = null;
  #cleanupScroll: (() => void) | null = null;
  #onClose: () => void;

  constructor(root: HTMLElement, onClose: () => void) {
    this.#root = root;
    this.#onClose = onClose;
  }

  get isOpen(): boolean {
    return this.#el !== null;
  }

  open(
    anchor: DOMRect,
    archives: readonly ArchiveEntry[],
    topics: readonly Topic[],
    onOpen: (entry: ArchiveEntry) => void,
    onDelete?: (entry: ArchiveEntry) => Promise<void> | void,
  ): void {
    this.close();

    let items = archives.slice();
    const groups = new Map<string, ArchiveEntry[]>();
    for (const archive of items) {
      const list = groups.get(archive.topicId);
      if (list) list.push(archive);
      else groups.set(archive.topicId, [archive]);
    }

    const topicName = (topicId: string): string =>
      topics.find((topic) => topic.id === topicId)?.name ??
      KIND_LABEL[topicId as QuestionKind] ??
      topicId;

    const el = document.createElement('div');
    el.className = 'qa-panel';
    el.innerHTML = `
      <div class="qa-panel__head">
        <strong>学习档案</strong>
        <span class="qa-panel__n">${archives.length} 条</span>
        <button class="qa-panel__export" type="button">导出</button>
        <button class="qa-panel__close" type="button" aria-label="关闭">×</button>
      </div>
      <div class="qa-panel__exportbar">
        <span class="qa-panel__sel-n">已选 0</span>
        <button class="qa-panel__copy" type="button">复制</button>
        <button class="qa-panel__download" type="button">下载 .md</button>
        <button class="qa-panel__cancel" type="button">取消</button>
      </div>
      <input class="qa-panel__search" type="search" placeholder="搜索标题、内容、标签，或分类如「代码」" />
      <div class="qa-panel__chips">
        <button class="qa-chip is-on" type="button" data-kind="all">全部</button>
        ${(['concept', 'term', 'code', 'fact'] as QuestionKind[])
          .map((k) => `<button class="qa-chip" type="button" data-kind="${k}">${KIND_LABEL[k]}</button>`)
          .join('')}
      </div>
      <div class="qa-panel__scroll">
        ${[...groups.entries()]
          .map(
            ([topicId, entries]) => `
          <div class="qa-panel__group">
            <div class="qa-panel__group-name">${escapeHtml(topicName(topicId))}</div>
            ${entries
              .map((entry) => {
                const mastery = Math.max(0, Math.min(3, entry.mastery));
                const text = `${entry.title} ${entry.content} ${entry.tags.join(' ')} ${KIND_LABEL[entry.kind]} ${entry.kind} ${topicName(entry.topicId)}`;
                return `
              <button class="qa-entry" type="button" data-archive-id="${entry.id}" data-kind="${entry.kind}" data-text="${escapeHtml(text)}">
                <span class="qa-entry__top">
                  <span class="qa-entry__title">${escapeHtml(entry.title)}</span>
                  <span class="qa-entry__del" data-del="${entry.id}" role="button" aria-label="删除这条" title="删除这条">
                    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h12M5.5 4V2.5h5V4M6.5 6.5v5M9.5 6.5v5M3.5 4l.7 9a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9l.7-9"/></svg>
                  </span>
                </span>
                <span class="qa-entry__meta">
                  <span class="qa-entry__tag">${KIND_LABEL[entry.kind]}</span>
                  <span class="qa-entry__dots">${'●'.repeat(mastery)}${'○'.repeat(3 - mastery)}</span>
                </span>
                <span class="qa-entry__check" aria-hidden="true"></span>
              </button>`;
              })
              .join('')}
          </div>`,
          )
          .join('')}
        <div class="qa-panel__empty" hidden>没有匹配的档案</div>
      </div>
    `;

    this.#root.appendChild(el);
    this.#el = el;

    const width = el.offsetWidth || 340;
    const height = el.offsetHeight || 440;
    const railReserve = window.matchMedia('(max-width: 900px)').matches ? 150 : 186;
    const left = Math.max(
      12,
      Math.min(
        anchor.right - width,
        window.innerWidth - railReserve - width,
        window.innerWidth - width - 12,
      ),
    );
    let top = anchor.bottom + 8;
    if (top + height > window.innerHeight - 12) {
      top = Math.max(12, anchor.top - height - 8);
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;

    el.querySelector('.qa-panel__close')?.addEventListener('click', () => {
      this.close();
      this.#onClose();
    });

    const search = el.querySelector<HTMLInputElement>('.qa-panel__search');
    const scroll = el.querySelector<HTMLElement>('.qa-panel__scroll');
    const empty = el.querySelector<HTMLElement>('.qa-panel__empty');

    const minimap = document.createElement('div');
    minimap.className = 'qa-panel__minimap';
    minimap.innerHTML =
      '<span class="qa-panel__mini-track"></span><span class="qa-panel__mini-thumb"></span>';
    el.appendChild(minimap);

    if (search && scroll && empty) {
      // —— 导出：进入勾选模式，复制或下载选中条目 ——
      const selected = new Set<string>();
      const selCount = el.querySelector<HTMLElement>('.qa-panel__sel-n');
      const exportBtn = el.querySelector<HTMLButtonElement>('.qa-panel__export');
      const copyBtn = el.querySelector<HTMLButtonElement>('.qa-panel__copy');
      const downloadBtn = el.querySelector<HTMLButtonElement>('.qa-panel__download');
      const cancelBtn = el.querySelector<HTMLButtonElement>('.qa-panel__cancel');

      const setSelectMode = (on: boolean): void => {
        el.classList.toggle('is-select', on);
        selected.clear();
        scroll.querySelectorAll('.qa-entry.is-checked').forEach((entry) => {
          entry.classList.remove('is-checked');
        });
        if (selCount) selCount.textContent = '已选 0';
      };
      const picked = (): ArchiveEntry[] =>
        items.filter((entry) => selected.has(entry.id));

      exportBtn?.addEventListener('click', () => setSelectMode(true));
      cancelBtn?.addEventListener('click', () => setSelectMode(false));
      copyBtn?.addEventListener('click', async () => {
        const entries = picked();
        if (!entries.length || !copyBtn) return;
        const ok = await copyText(buildMarkdown(entries));
        copyBtn.textContent = ok ? '已复制' : '复制失败';
        window.setTimeout(() => {
          copyBtn.textContent = '复制';
        }, 1200);
      });
      downloadBtn?.addEventListener('click', () => {
        const entries = picked();
        if (!entries.length) return;
        downloadMarkdown(exportFilename(), buildMarkdown(entries));
      });

      const thumb = minimap.querySelector<HTMLElement>('.qa-panel__mini-thumb');
      const updateMini = (): void => {
        const max = scroll.scrollHeight - scroll.clientHeight;
        minimap.classList.toggle('is-scrollable', max > 1);
        if (max <= 0 || !thumb) return;
        const travel = Math.max(0, minimap.clientHeight - 28);
        thumb.style.transform = `translateY(${((scroll.scrollTop / max) * travel).toFixed(1)}px)`;
      };

      const ratioFrom = (event: PointerEvent): number => {
        const rect = minimap.getBoundingClientRect();
        const travel = Math.max(1, rect.height - 28);
        return Math.min(1, Math.max(0, (event.clientY - rect.top - 14) / travel));
      };
      const applyRatio = (ratio: number): void => {
        scroll.scrollTop = ratio * (scroll.scrollHeight - scroll.clientHeight);
      };

      let dragging = false;
      minimap.addEventListener('pointerdown', (event) => {
        if (!minimap.classList.contains('is-scrollable')) return;
        dragging = true;
        minimap.setPointerCapture(event.pointerId);
        applyRatio(ratioFrom(event));
        event.preventDefault();
      });
      minimap.addEventListener('pointermove', (event) => {
        if (dragging) applyRatio(ratioFrom(event));
      });
      minimap.addEventListener('pointerup', () => {
        dragging = false;
      });
      minimap.addEventListener('pointercancel', () => {
        dragging = false;
      });

      scroll.addEventListener('scroll', updateMini, { passive: true });
      let activeKind = 'all';
      const applyFilter = (): void => {
        const keyword = search.value.trim().toLowerCase();
        let visible = 0;
        scroll.querySelectorAll<HTMLElement>('.qa-entry').forEach((entry) => {
          const kindOk = activeKind === 'all' || entry.dataset.kind === activeKind;
          const textOk =
            keyword === '' || (entry.dataset.text ?? '').toLowerCase().includes(keyword);
          const matched = kindOk && textOk;
          entry.hidden = !matched;
          if (matched) visible += 1;
        });
        // 组内没有可见条目时，整组（含组名）一起隐藏
        scroll.querySelectorAll<HTMLElement>('.qa-panel__group').forEach((group) => {
          group.hidden = group.querySelector('.qa-entry:not([hidden])') === null;
        });
        empty.hidden = visible > 0;
        updateMini();
      };
      search.addEventListener('input', applyFilter);
      el.querySelectorAll<HTMLButtonElement>('.qa-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          activeKind = chip.dataset.kind ?? 'all';
          el.querySelectorAll('.qa-chip').forEach((c) => c.classList.toggle('is-on', c === chip));
          applyFilter();
        });
      });
      // 条目点击：勾选模式下切换选中，否则二次点开查看解释
      scroll.addEventListener('click', (event) => {
        // 优先处理删除：点垃圾桶不进入勾选/打开逻辑
        const delBtn = (event.target as HTMLElement).closest<HTMLElement>('.qa-entry__del');
        if (delBtn) {
          event.stopPropagation();
          const host = delBtn.closest<HTMLElement>('.qa-entry');
          const target = items.find((item) => item.id === delBtn.dataset.del);
          if (host && target && onDelete) {
            void Promise.resolve(onDelete(target)).then(() => {
              items = items.filter((item) => item.id !== target.id);
              host.remove();
              const n = el.querySelector('.qa-panel__n');
              if (n) n.textContent = `${items.length} 条`;
              applyFilter();
            });
          }
          return;
        }
        const btn = (event.target as HTMLElement).closest<HTMLElement>('.qa-entry');
        if (!btn) return;
        const entry = items.find((item) => item.id === btn.dataset.archiveId);
        if (!entry) return;
        if (el.classList.contains('is-select')) {
          if (selected.has(entry.id)) {
            selected.delete(entry.id);
            btn.classList.remove('is-checked');
          } else {
            selected.add(entry.id);
            btn.classList.add('is-checked');
          }
          if (selCount) selCount.textContent = `已选 ${selected.size}`;
          return;
        }
        onOpen(entry);
      });
      this.#cleanupScroll = guardScrollLayer(scroll);
      updateMini();
    }
  }

  close(): void {
    this.#cleanupScroll?.();
    this.#cleanupScroll = null;
    this.#el?.remove();
    this.#el = null;
  }
}
