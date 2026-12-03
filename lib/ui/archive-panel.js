                                                                          
import { ArchiveEditor } from './archive-editor.js';
import { buildMarkdown, copyText, downloadMarkdown, exportFilename } from './export.js';
import { ReviewSession } from './review.js';
import { guardScrollLayer } from './scroll-guard.js';

const KIND_LABEL                               = {
  concept: '概念',
  term: '术语',
  code: '代码',
  fact: '事实',
};

function escapeHtml(value        )         {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

/** 自定义危险操作确认框（原生 confirm 在部分环境会被自动跳过，故自绘） */
function confirmDanger(message        )                   {
  return new Promise((resolve) => {
    const mask = document.createElement('div');
    mask.className = 'qa-editor-mask';
    mask.innerHTML = `
      <div class="qa-confirm" role="alertdialog" aria-label="确认删除">
        <p class="qa-confirm__msg"></p>
        <div class="qa-confirm__foot">
          <button class="qa-confirm__cancel" type="button">取消</button>
          <button class="qa-confirm__ok" type="button">删除</button>
        </div>
      </div>`;
    mask.querySelector('.qa-confirm__msg') .textContent = message;
    const done = (value         )       => {
      mask.remove();
      resolve(value);
    };
    mask.querySelector('.qa-confirm__cancel')?.addEventListener('click', () => done(false));
    mask.querySelector('.qa-confirm__ok')?.addEventListener('click', () => done(true));
    mask.addEventListener('click', (event) => {
      if (event.target === mask) done(false);
    });
    document.body.appendChild(mask);
    mask.querySelector                   ('.qa-confirm__ok')?.focus();
  });
}

                               
                                        
                                                           
                        
              
               
                                                              
                            
             
                                                                  
                          
                        
                                     
                                                        
 

export class ArchivePanel {
  #root             ;
  #el                     = null;
  #cleanupScroll                      = null;
  #onClose            ;
  #editor = new ArchiveEditor();
  #review = new ReviewSession();

  constructor(root             , onClose            ) {
    this.#root = root;
    this.#onClose = onClose;
  }

  get isOpen()          {
    return this.#el !== null;
  }

  open(
    anchor         ,
    archives                         ,
    topics                  ,
    actions              ,
  )       {
    this.close();

    const { onOpen, onDelete, onUpdate, onReview, onBackup, onImport } = actions;
    let items = archives.slice();
    const groups = new Map                        ();
    for (const archive of items) {
      const list = groups.get(archive.topicId);
      if (list) list.push(archive);
      else groups.set(archive.topicId, [archive]);
    }

    const topicName = (topicId        )         =>
      topics.find((topic) => topic.id === topicId)?.name ??
      KIND_LABEL[topicId                ] ??
      topicId;

    const el = document.createElement('div');
    el.className = 'qa-panel';
    el.innerHTML = `
      <div class="qa-panel__head">
        <strong>学习档案</strong>
        <span class="qa-panel__n">${archives.length} 条</span>
        <button class="qa-panel__review" type="button" title="复习这些条目">复习</button>
        <button class="qa-panel__backup" type="button" title="备份全部数据为 JSON">备份</button>
        <button class="qa-panel__import" type="button" title="从 JSON 备份恢复">导入</button>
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
        ${(['concept', 'term', 'code', 'fact']                  )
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
                  <span class="qa-entry__ops">
                    <span class="qa-entry__edit" data-edit="${entry.id}" role="button" aria-label="编辑这条" title="编辑这条">
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 2.3a1.4 1.4 0 0 1 2 2L5 12.6l-2.6.6.6-2.6z"/></svg>
                    </span>
                    <span class="qa-entry__del" data-del="${entry.id}" role="button" aria-label="删除这条" title="删除这条">
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h12M5.5 4V2.5h5V4M6.5 6.5v5M9.5 6.5v5M3.5 4l.7 9a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9l.7-9"/></svg>
                    </span>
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

    const width = el.offsetWidth || 440;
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

    const search = el.querySelector                  ('.qa-panel__search');
    const scroll = el.querySelector             ('.qa-panel__scroll');
    const empty = el.querySelector             ('.qa-panel__empty');

    const minimap = document.createElement('div');
    minimap.className = 'qa-panel__minimap';
    minimap.innerHTML =
      '<span class="qa-panel__mini-track"></span><span class="qa-panel__mini-thumb"></span>';
    el.appendChild(minimap);

    if (search && scroll && empty) {
      // —— 导出：进入勾选模式，复制或下载选中条目 ——
      const selected = new Set        ();
      const selCount = el.querySelector             ('.qa-panel__sel-n');
      const exportBtn = el.querySelector                   ('.qa-panel__export');
      const copyBtn = el.querySelector                   ('.qa-panel__copy');
      const downloadBtn = el.querySelector                   ('.qa-panel__download');
      const cancelBtn = el.querySelector                   ('.qa-panel__cancel');

      const setSelectMode = (on         )       => {
        el.classList.toggle('is-select', on);
        selected.clear();
        scroll.querySelectorAll('.qa-entry.is-checked').forEach((entry) => {
          entry.classList.remove('is-checked');
        });
        if (selCount) selCount.textContent = '已选 0';
      };
      const picked = ()                 =>
        items.filter((entry) => selected.has(entry.id));

      exportBtn?.addEventListener('click', () => setSelectMode(true));
      cancelBtn?.addEventListener('click', () => setSelectMode(false));

      // —— 全量备份 / 导入 ——
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'application/json,.json';
      fileInput.style.display = 'none';
      el.appendChild(fileInput);

      el.querySelector('.qa-panel__backup')?.addEventListener('click', () => onBackup?.());
      el.querySelector('.qa-panel__import')?.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file || !onImport) return;
        void file
          .text()
          .then((text) => onImport(text))
          .catch((error         ) => {
            window.alert((error         )?.message ?? '导入失败：文件无法解析');
          })
          .finally(() => {
            fileInput.value = '';
          });
      });

      // —— 复习：逐条翻卡打分，结束后刷新掌握度圆点 ——
      el.querySelector('.qa-panel__review')?.addEventListener('click', () => {
        if (!onReview) return;
        this.#review.start(items, onReview, () => {
          scroll.querySelectorAll             ('.qa-entry').forEach((node) => {
            const entry = items.find((item) => item.id === node.dataset.archiveId);
            const dots = node.querySelector('.qa-entry__dots');
            if (entry && dots) {
              const m = Math.max(0, Math.min(3, entry.mastery));
              dots.textContent = '●'.repeat(m) + '○'.repeat(3 - m);
            }
          });
        });
      });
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

      const thumb = minimap.querySelector             ('.qa-panel__mini-thumb');
      const updateMini = ()       => {
        const max = scroll.scrollHeight - scroll.clientHeight;
        minimap.classList.toggle('is-scrollable', max > 1);
        if (max <= 0 || !thumb) return;
        const travel = Math.max(0, minimap.clientHeight - 28);
        thumb.style.transform = `translateY(${((scroll.scrollTop / max) * travel).toFixed(1)}px)`;
      };

      const ratioFrom = (event              )         => {
        const rect = minimap.getBoundingClientRect();
        const travel = Math.max(1, rect.height - 28);
        return Math.min(1, Math.max(0, (event.clientY - rect.top - 14) / travel));
      };
      const applyRatio = (ratio        )       => {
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
      const applyFilter = ()       => {
        const keyword = search.value.trim().toLowerCase();
        let visible = 0;
        scroll.querySelectorAll             ('.qa-entry').forEach((entry) => {
          const kindOk = activeKind === 'all' || entry.dataset.kind === activeKind;
          const textOk =
            keyword === '' || (entry.dataset.text ?? '').toLowerCase().includes(keyword);
          const matched = kindOk && textOk;
          entry.hidden = !matched;
          if (matched) visible += 1;
        });
        // 组内没有可见条目时，整组（含组名）一起隐藏
        scroll.querySelectorAll             ('.qa-panel__group').forEach((group) => {
          group.hidden = group.querySelector('.qa-entry:not([hidden])') === null;
        });
        empty.hidden = visible > 0;
        updateMini();
      };
      search.addEventListener('input', applyFilter);
      el.querySelectorAll                   ('.qa-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          activeKind = chip.dataset.kind ?? 'all';
          el.querySelectorAll('.qa-chip').forEach((c) => c.classList.toggle('is-on', c === chip));
          applyFilter();
        });
      });
      // 条目点击：勾选模式下切换选中，否则二次点开查看解释
      scroll.addEventListener('click', async (event) => {
        // 编辑
        const editBtn = (event.target               ).closest             ('.qa-entry__edit');
        if (editBtn) {
          event.stopPropagation();
          const entry = items.find((item) => item.id === editBtn.dataset.edit);
          if (entry) {
            this.#editor.open(entry, async (input) => {
              await onUpdate?.(entry.id, input);
              const idx = items.findIndex((item) => item.id === entry.id);
              if (idx < 0) return;
              items[idx] = { ...items[idx], ...input };
              const host = editBtn.closest             ('.qa-entry');
              const titleEl = host?.querySelector('.qa-entry__title');
              if (titleEl) titleEl.textContent = items[idx].title;
              if (host) {
                const e = items[idx];
                host.dataset.text = `${e.title} ${e.content} ${e.tags.join(' ')} ${KIND_LABEL[e.kind]} ${e.kind} ${topicName(e.topicId)}`;
              }
            });
          }
          return;
        }
        // 优先处理删除：点垃圾桶不进入勾选/打开逻辑
        const delBtn = (event.target               ).closest             ('.qa-entry__del');
        if (delBtn) {
          event.stopPropagation();
          const host = delBtn.closest             ('.qa-entry');
          const target = items.find((item) => item.id === delBtn.dataset.del);
          if (host && target && onDelete) {
            const ok = await confirmDanger(`确定删除「${target.title}」这条档案吗？此操作不可撤销。`);
            if (!ok) return;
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
        const btn = (event.target               ).closest             ('.qa-entry');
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

  close()       {
    this.#cleanupScroll?.();
    this.#cleanupScroll = null;
    this.#editor.close();
    this.#review.close();
    this.#el?.remove();
    this.#el = null;
  }
}
