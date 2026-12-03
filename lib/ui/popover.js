                                                                    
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

export class ExplainPopover {
  #root             ;
  #chat             ;
  #callbacks                  ;
  #el                     = null;
  #question                       = null;
  #state                      = null;
  #expanded = false;
  #cleanupScroll                      = null;
  /** 用户拖动后的固定位置；优先于自动定位，双击标题栏复位 */
  #manual                                       = null;

  constructor(root             , chat             , callbacks                  ) {
    this.#root = root;
    this.#chat = chat;
    this.#callbacks = callbacks;
  }

  get isOpen()          {
    return this.#el !== null;
  }

  get isExpanded()          {
    return this.#expanded;
  }

  get questionId()                {
    return this.#question?.id ?? null;
  }

  show(question               , state              )       {
    this.#question = question;
    this.#state = state;
    this.#expanded = false;
    this.#render();
    this.reposition();
  }

  hide()       {
    this.#cleanupScroll?.();
    this.#cleanupScroll = null;
    this.#el?.remove();
    this.#el = null;
    this.#question = null;
    this.#state = null;
    this.#expanded = false;
  }

  collapse()       {
    if (!this.#expanded) return;
    this.#expanded = false;
    this.#el?.classList.remove('is-expanded');
    const more = this.#el?.querySelector                   ('.qa-pop__more');
    if (more) more.textContent = '展开';
    this.reposition();
  }

  reposition()       {
    if (!this.#el || !this.#question) return;

    const width = this.#el.offsetWidth || (this.#expanded ? 380 : 268);
    const height = this.#el.offsetHeight || 150;

    // 用户拖动过就固定在用户指定的位置，不再跟着锚点走
    if (this.#manual) {
      const left = Math.max(8, Math.min(this.#manual.left, window.innerWidth - width - 8));
      const top = Math.max(8, Math.min(this.#manual.top, window.innerHeight - height - 8));
      this.#el.style.left = `${left}px`;
      this.#el.style.top = `${top}px`;
      return;
    }

    const chatRect = this.#chat.getBoundingClientRect();
    const anchor = this.#chat.querySelector             (
      `[data-message-id="${this.#question.anchor.messageId}"]`,
    );

    let left = chatRect.right - 190 - width - 10;
    left = Math.max(chatRect.left + 12, Math.min(left, window.innerWidth - width - 12));

    const anchorTop = anchor ? anchor.getBoundingClientRect().top : chatRect.top + 40;
    let top = anchorTop - 8;
    top = Math.max(chatRect.top + 12, Math.min(top, chatRect.bottom - height - 12));

    this.#el.style.left = `${left}px`;
    this.#el.style.top = `${top}px`;
  }

  #render()       {
    const question = this.#question;
    const state = this.#state;
    if (!question || !state) return;

    this.hide();
    this.#question = question;
    this.#state = state;

    const el = document.createElement('div');
    el.className = 'qa-pop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `Q${question.index} 解释`);

    const long = (question.explanation ?? '').length > 90;
    const recorded = state.recordEnabled && question.archived;
    const thread = (question.followUps ?? [])
      .map(
        (item) =>
          `<div class="qa-pop__qa"><p class="qa-pop__q">${escapeHtml(
            item.question,
          )}</p><p class="qa-pop__a">${escapeHtml(item.answer)}</p></div>`,
      )
      .join('');

    el.innerHTML = `
      <div class="qa-pop__head">
        <span class="qa-pop__kind">${KIND_LABEL[question.kind]}</span>
        <button class="qa-pop__archive" type="button">档案 ${state.archiveCount}</button>
        <button class="qa-pop__close" type="button" aria-label="收起为右侧标记">×</button>
      </div>
      <p class="qa-pop__body">${escapeHtml(question.explanation ?? '')}</p>
      ${long ? '<button class="qa-pop__more" type="button">展开</button>' : ''}
      ${thread ? `<div class="qa-pop__thread">${thread}</div>` : ''}
      <div class="qa-pop__foot">
        <button class="qa-pop__follow" type="button">追问 ${question.followUpCount}/${state.followUpLimit}</button>
        <span class="qa-pop__dot${recorded ? ' is-on' : ''}" title="${
          state.recordEnabled ? (recorded ? '已记入档案' : '未记入档案') : '记录已关闭'
        }"></span>
      </div>
    `;

    el.querySelector('.qa-pop__close')?.addEventListener('click', () => {
      this.#callbacks.onClose(question.id);
      this.hide();
    });

    el.querySelector('.qa-pop__archive')?.addEventListener('click', (event) => {
      const anchor = (event.currentTarget               ).getBoundingClientRect();
      this.#callbacks.onArchive(anchor);
    });

    el.querySelector('.qa-pop__more')?.addEventListener('click', () => {
      this.#expanded = !this.#expanded;
      el.classList.toggle('is-expanded', this.#expanded);
      const more = el.querySelector                   ('.qa-pop__more');
      if (more) more.textContent = this.#expanded ? '收起' : '展开';
      this.reposition();
    });

    const follow = el.querySelector                   ('.qa-pop__follow');
    if (follow && question.followUpCount >= state.followUpLimit) {
      follow.disabled = true;
    }
    follow?.addEventListener('click', () => {
      const current = this.#question;
      const currentState = this.#state;
      if (!current || !currentState || !follow || follow.disabled) return;

      const form = document.createElement('form');
      form.className = 'qa-pop__ask';
      form.innerHTML =
        '<input class="qa-pop__input" type="text" maxlength="200" placeholder="输入追问…" />' +
        '<button class="qa-pop__send" type="submit">发送</button>';
      follow.replaceWith(form);

      const input = form.querySelector                  ('.qa-pop__input');
      const send = form.querySelector                   ('.qa-pop__send');
      input?.focus();

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const text = input?.value.trim() ?? '';
        if (!text || !send || !input) return;
        input.disabled = true;
        send.disabled = true;
        send.textContent = '回答中…';
        try {
          const { answer, count } = await this.#callbacks.onFollowUp(current.id, text);
          const updated                = {
            ...current,
            followUpCount: count,
            followUps: [...(current.followUps ?? []), { question: text, answer }],
          };
          if (!this.#el) return;
          const expanded = this.#expanded;
          this.show(updated, currentState);
          if (expanded) {
            this.#expanded = true;
            this.#el?.classList.add('is-expanded');
            const more = this.#el?.querySelector                   ('.qa-pop__more');
            if (more) more.textContent = '收起';
            this.reposition();
          }
        } catch (error) {
          send.textContent = '重试';
          send.disabled = false;
          input.disabled = false;
          form.title = (error         )?.message ?? '追问失败';
        }
      });
    });

    const body = el.querySelector             ('.qa-pop__body');
    if (body) this.#cleanupScroll = guardScrollLayer(body);

    this.#attachDrag(el);

    this.#root.appendChild(el);
    this.#el = el;
  }

  /** 标题栏拖动移动弹窗；位置交给用户，双击标题栏复位到锚点 */
  #attachDrag(el             )       {
    const head = el.querySelector             ('.qa-pop__head');
    if (!head) return;
    head.style.cursor = 'move';
    head.title = '拖动移动位置，双击复位';

    head.addEventListener('mousedown', (event) => {
      if ((event.target               ).closest('button')) return;
      const rect = el.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const baseLeft = rect.left;
      const baseTop = rect.top;
      event.preventDefault();

      // 挂在 document 上，拖出标题栏也能继续，松手即结束
      const onMove = (move            )       => {
        const left = Math.max(
          8,
          Math.min(baseLeft + move.clientX - startX, window.innerWidth - el.offsetWidth - 8),
        );
        const top = Math.max(
          8,
          Math.min(baseTop + move.clientY - startY, window.innerHeight - el.offsetHeight - 8),
        );
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        this.#manual = { left, top };
      };
      const onUp = ()       => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
    head.addEventListener('dblclick', () => {
      this.#manual = null;
      this.reposition();
    });
  }
}
