import type { ArchiveEntry, QuestionKind } from '../core/types.ts';

const KIND_LABEL: Record<QuestionKind, string> = {
  concept: '概念',
  term: '术语',
  code: '代码',
  fact: '事实',
};

type ReviewFn = (id: string, known: boolean) => Promise<void> | void;

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

/** 复习会话：逐条翻卡（先回忆再看答案），按掌握度打分 */
export class ReviewSession {
  #el: HTMLElement | null = null;
  #onExit: (() => void) | null = null;
  #onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      const cb = this.#onExit;
      this.close();
      cb?.();
    }
  };

  start(entries: readonly ArchiveEntry[], onReview: ReviewFn, onExit: () => void): void {
    // 待复习队列：掌握度未满 3 的，最不熟的排前面
    const queue = entries
      .filter((entry) => entry.mastery < 3)
      .sort((a, b) => a.mastery - b.mastery || a.reviewCount - b.reviewCount);
    if (queue.length === 0) {
      this.#mount(this.#doneHtml(0, true), onExit);
      return;
    }
    this.#card(queue, 0, false, onReview, onExit);
  }

  #card(
    queue: readonly ArchiveEntry[],
    index: number,
    revealed: boolean,
    onReview: ReviewFn,
    onExit: () => void,
  ): void {
    const entry = queue[index];
    const html = `
      <div class="qa-review" role="dialog" aria-label="复习">
        <div class="qa-review__head">
          <span class="qa-review__progress">第 ${index + 1} / ${queue.length} 条</span>
          <button class="qa-review__close" type="button" aria-label="结束复习">×</button>
        </div>
        <div class="qa-review__body">
          <span class="qa-review__kind">${KIND_LABEL[entry.kind]}</span>
          <h3 class="qa-review__title">${escapeHtml(entry.title)}</h3>
          <div class="qa-review__answer${revealed ? ' is-open' : ''}">${
            revealed ? escapeHtml(entry.content) : '先回忆，再点击「显示答案」'
          }</div>
        </div>
        <div class="qa-review__foot">
          ${
            revealed
              ? '<button class="qa-review__again" type="button">不熟</button><button class="qa-review__known" type="button">认识</button>'
              : '<button class="qa-review__reveal" type="button">显示答案</button>'
          }
        </div>
      </div>`;
    this.#mount(html, onExit);
    const el = this.#el!;

    el.querySelector('.qa-review__reveal')?.addEventListener('click', () => {
      this.#card(queue, index, true, onReview, onExit);
    });
    const grade = (known: boolean): void => {
      void Promise.resolve(onReview(entry.id, known)).then(() => {
        if (index + 1 >= queue.length) {
          this.#mount(this.#doneHtml(queue.length, false), onExit);
        } else {
          this.#card(queue, index + 1, false, onReview, onExit);
        }
      });
    };
    el.querySelector('.qa-review__again')?.addEventListener('click', () => grade(false));
    el.querySelector('.qa-review__known')?.addEventListener('click', () => grade(true));
  }

  #doneHtml(count: number, allMastered: boolean): string {
    return `
      <div class="qa-review qa-review--done" role="dialog">
        <div class="qa-review__body qa-review__done-body">
          <p>${allMastered ? '所有条目都已掌握，暂无需要复习的内容' : `复习完成，共复习 ${count} 条`}</p>
          <button class="qa-review__close-done" type="button">好的</button>
        </div>
      </div>`;
  }

  #mount(inner: string, onExit: () => void): void {
    this.close();
    this.#onExit = onExit;
    const el = document.createElement('div');
    el.className = 'qa-review-mask';
    el.innerHTML = inner;
    el.querySelector('.qa-review__close')?.addEventListener('click', () => {
      this.close();
      onExit();
    });
    el.querySelector('.qa-review__close-done')?.addEventListener('click', () => {
      this.close();
      onExit();
    });
    el.addEventListener('click', (event) => {
      if (event.target === el) {
        this.close();
        onExit();
      }
    });
    document.addEventListener('keydown', this.#onKey);
    document.body.appendChild(el);
    this.#el = el;
  }

  close(): void {
    document.removeEventListener('keydown', this.#onKey);
    this.#el?.remove();
    this.#el = null;
    this.#onExit = null;
  }
}
