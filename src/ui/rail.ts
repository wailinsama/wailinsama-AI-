import {
  computeFade,
  groupQuestionsForRail,
  resolveMarkerTops,
  sliderValueFromRatio,
  type RailMarker,
} from '../core/markers.ts';
import type { QuestionEntry } from '../core/types.ts';

const HEAD = 44;
const FOOT = 16;
const MARKER_HEIGHT = 26;
const THUMB_HEIGHT = 28;

export interface RailCallbacks {
  onSelect: (questionId: string) => void;
  onOpenAll: () => void;
}

interface MarkerNode {
  marker: RailMarker;
  el: HTMLButtonElement;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch,
  );
}

export class QuestionRail {
  #chat: HTMLElement;
  #root: HTMLElement;
  #markersEl: HTMLElement;
  #allButton: HTMLButtonElement;
  #countEl: HTMLElement;
  #slider: HTMLElement;
  #thumb: HTMLElement;
  #hintEl: HTMLElement;
  #callbacks: RailCallbacks;
  #nodes: MarkerNode[] = [];
  #questions: QuestionEntry[] = [];
  #frame = 0;
  #dragging = false;

  constructor(host: HTMLElement, chat: HTMLElement, callbacks: RailCallbacks) {
    this.#chat = chat;
    this.#root = host;
    this.#callbacks = callbacks;

    host.innerHTML = `
      <div class="qa-rail__top">
        <button class="qa-rail__all" type="button"><span class="qa-rail__all-label">Q 全部 </span><span class="qa-rail__all-n">0</span></button>
        <span class="qa-rail__count">0/0</span>
      </div>
      <div class="qa-rail__markers"></div>
      <div class="qa-slider" role="slider" tabindex="0"
           aria-orientation="vertical" aria-label="问题快速检索"
           aria-valuemin="0" aria-valuemax="0" aria-valuenow="0">
        <span class="qa-slider__track"></span>
        <span class="qa-slider__thumb"><span class="qa-slider__hint"></span></span>
      </div>
    `;

    this.#markersEl = host.querySelector('.qa-rail__markers') as HTMLElement;
    this.#allButton = host.querySelector('.qa-rail__all') as HTMLButtonElement;
    this.#countEl = host.querySelector('.qa-rail__count') as HTMLElement;
    this.#slider = host.querySelector('.qa-slider') as HTMLElement;
    this.#thumb = host.querySelector('.qa-slider__thumb') as HTMLElement;
    this.#hintEl = host.querySelector('.qa-slider__hint') as HTMLElement;

    this.#allButton.addEventListener('click', () => this.#callbacks.onOpenAll());
    this.#slider.addEventListener('pointerdown', this.#onPointerDown);
    this.#slider.addEventListener('pointermove', this.#onPointerMove);
    this.#slider.addEventListener('pointerup', this.#onPointerUp);
    this.#slider.addEventListener('pointercancel', this.#onPointerUp);
    this.#slider.addEventListener('keydown', this.#onKeyDown);
    this.#chat.addEventListener('scroll', this.#schedule, { passive: true });
    window.addEventListener('resize', this.#schedule);
    this.#schedule();
  }

  setQuestions(questions: readonly QuestionEntry[]): void {
    this.#questions = [...questions].sort((a, b) => a.index - b.index);
    this.#markersEl.replaceChildren();
    this.#nodes = groupQuestionsForRail(this.#questions).map((marker) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'qa-marker';
      el.dataset.messageId = marker.messageId;
      el.title = `${marker.label} · ${marker.summary}`;
      el.innerHTML = `<span class="qa-marker__q">${escapeHtml(marker.label)}</span><span class="qa-marker__s">${escapeHtml(marker.summary)}</span>`;
      el.addEventListener('click', () => this.#callbacks.onSelect(marker.questionIds[0]));
      this.#markersEl.appendChild(el);
      return { marker, el };
    });

    const allCount = this.#allButton.querySelector('.qa-rail__all-n');
    if (allCount) allCount.textContent = String(this.#questions.length);
    this.#slider.setAttribute(
      'aria-valuemax',
      String(Math.max(0, this.#questions.length - 1)),
    );
    this.#schedule();
  }

  destroy(): void {
    this.#chat.removeEventListener('scroll', this.#schedule);
    window.removeEventListener('resize', this.#schedule);
    cancelAnimationFrame(this.#frame);
  }

  #schedule = (): void => {
    if (this.#frame) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.#refresh();
    });
  };

  #refresh(): void {
    const rootRect = this.#root.getBoundingClientRect();
    if (!rootRect.height) return;

    const positioned = this.#nodes
      .map((node) => {
        const message = this.#chat.querySelector<HTMLElement>(
          `[data-message-id="${node.marker.messageId}"]`,
        );
        if (!message) return null;
        const rect = message.getBoundingClientRect();
        const desired =
          rect.top - rootRect.top + Math.min(rect.height / 2, 40) - MARKER_HEIGHT / 2;
        return { node, desired };
      })
      .filter((item): item is { node: MarkerNode; desired: number } => item !== null)
      .sort((a, b) => a.desired - b.desired);

    const tops = resolveMarkerTops(
      positioned.map((item) => Math.max(HEAD, item.desired)),
      MARKER_HEIGHT + 2,
    );

    positioned.forEach((item, index) => {
      const top = tops[index];
      const bottomEdge = rootRect.height - FOOT - MARKER_HEIGHT;
      const distance = Math.min(top - HEAD, bottomEdge - top);
      const fade = computeFade(distance);
      const el = item.node.el;

      if (!fade.visible || top < HEAD - MARKER_HEIGHT || top > bottomEdge + MARKER_HEIGHT) {
        el.style.display = 'none';
        return;
      }

      const towardTop = top - HEAD <= bottomEdge - top;
      el.style.display = 'block';
      el.style.opacity = fade.opacity.toFixed(3);
      el.style.transform = `translateY(${(
        top + (towardTop ? -1 : 1) * fade.translateY
      ).toFixed(1)}px)`;
    });

    this.#updateSlider(rootRect.height);
  }

  #updateSlider(height: number): void {
    const maxScroll = this.#chat.scrollHeight - this.#chat.clientHeight;
    const ratio = maxScroll > 0 ? this.#chat.scrollTop / maxScroll : 0;
    const travel = Math.max(0, height - HEAD - FOOT - THUMB_HEIGHT);

    this.#thumb.style.transform = `translateY(${(HEAD + ratio * travel).toFixed(1)}px)`;

    const total = this.#questions.length;
    const current = total === 0 ? 0 : sliderValueFromRatio(ratio, total) + 1;
    this.#countEl.textContent = `${current}/${total}`;
    this.#slider.setAttribute('aria-valuenow', String(Math.max(0, current - 1)));
    this.#slider.setAttribute('aria-valuetext', `${current}/${total}`);

    if (this.#dragging && total > 0) {
      const question = this.#questions[current - 1];
      this.#hintEl.textContent = question
        ? `Q${question.index} · ${question.summary}`
        : '';
    }
  }

  #ratioFromEvent(event: PointerEvent): number {
    const rect = this.#slider.getBoundingClientRect();
    const travel = Math.max(1, rect.height - HEAD - FOOT - THUMB_HEIGHT);
    return Math.min(1, Math.max(0, (event.clientY - rect.top - HEAD) / travel));
  }

  #setScrollRatio(ratio: number): void {
    const maxScroll = this.#chat.scrollHeight - this.#chat.clientHeight;
    this.#chat.scrollTop = Math.max(0, ratio) * Math.max(0, maxScroll);
  }

  #scrollToQuestion(index: number, smooth: boolean): void {
    const question = this.#questions[index];
    if (!question) return;
    const message = this.#chat.querySelector<HTMLElement>(
      `[data-message-id="${question.anchor.messageId}"]`,
    );
    if (!message) return;
    const chatRect = this.#chat.getBoundingClientRect();
    const top =
      message.getBoundingClientRect().top - chatRect.top + this.#chat.scrollTop - 100;
    this.#chat.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  }

  #currentIndex(): number {
    const total = this.#questions.length;
    if (total === 0) return 0;
    const maxScroll = this.#chat.scrollHeight - this.#chat.clientHeight;
    const ratio = maxScroll > 0 ? this.#chat.scrollTop / maxScroll : 0;
    return sliderValueFromRatio(ratio, total);
  }

  #onPointerDown = (event: PointerEvent): void => {
    if (this.#questions.length === 0) return;
    this.#dragging = true;
    this.#slider.setPointerCapture(event.pointerId);
    this.#slider.classList.add('is-active');
    this.#setScrollRatio(this.#ratioFromEvent(event));
    event.preventDefault();
  };

  #onPointerMove = (event: PointerEvent): void => {
    if (!this.#dragging) return;
    this.#setScrollRatio(this.#ratioFromEvent(event));
  };

  #onPointerUp = (): void => {
    if (!this.#dragging) return;
    this.#dragging = false;
    this.#slider.classList.remove('is-active');
    this.#scrollToQuestion(this.#currentIndex(), false);
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    const total = this.#questions.length;
    if (total === 0) return;
    const current = this.#currentIndex();
    let next = current;

    if (event.key === 'ArrowDown') next = Math.min(total - 1, current + 1);
    else if (event.key === 'ArrowUp') next = Math.max(0, current - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = total - 1;
    else return;

    event.preventDefault();
    this.#scrollToQuestion(next, false);
  };
}
