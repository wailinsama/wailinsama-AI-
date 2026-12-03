                                                   
import React from 'react';

import { createBrowserStorage } from '../core/indexeddb-storage.js';
import { StudyArchive } from '../core/store.js';
import { ArchivePanel } from '../ui/archive-panel.js';
import { backupFilename, downloadJson } from '../ui/export.js';
import {
  createStudyUi,
                      
                     
               
} from '../ui/app.js';
import { STYLES } from '../ui/styles.js';

export const name = 'dsh-study-archive/client';
export const inject = ['slots'];

                
                    
                                
                                                                                          
   
 

                       
                     
 

                      
                     
 

function injectStyles()             {
  const style = document.createElement('style');
  style.dataset.studyArchive = '';
  style.textContent = STYLES;
  document.head.appendChild(style);
  return () => style.remove();
}

/** 每条 AI 回复旁放一个不可见锚点，轨道用它定位 messageId */
function Anchor(props             )                            {
  if (!props.messageId) return null;
  return React.createElement('span', {
    className: 'qa-anchor',
    'data-message-id': props.messageId,
    'aria-hidden': 'true',
  });
}

/** 会话 header 上的全局档案入口，点击后让当前 StudyUi 打开跨会话档案 */
function HeaderArchiveAction()                     {
  return React.createElement(
    'button',
    {
      type: 'button',
      className: 'qa-header-btn',
      title: '全局学习档案',
      'aria-label': '全局学习档案',
      onClick: (event                                     ) => {
        window.dispatchEvent(
          new CustomEvent('study-archive:open-global', {
            detail: { rect: event.currentTarget.getBoundingClientRect() },
          }),
        );
      },
    },
    'Q',
  );
}

function findScrollParent(element             )                     {
  // 找最近的可滚动祖先；不要求当前已溢出（内容少时 scrollHeight 可能 == clientHeight），
  // 否则短会话里整个插件 UI 都不会初始化。
  let current = element.parentElement;
  while (current) {
    const overflow = getComputedStyle(current).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && current.clientHeight > 0) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

function Mount(props            )                     {
  const ref = React.useRef                       (null);

  React.useEffect(() => {
    const sessionId = props.sessionId;
    if (!sessionId) return;

    let disposed = false;
    let retry = 0;
    let ui                 = null;
    let wrapper                     = null;
    let chat                     = null;
    let observer                        = null;

    const sync = ()       => {
      if (!wrapper || !chat) return;
      const rect = chat.getBoundingClientRect();
      wrapper.style.top = `${rect.top}px`;
      wrapper.style.left = `${rect.left}px`;
      wrapper.style.width = `${rect.width}px`;
      wrapper.style.height = `${rect.height}px`;
    };

    const start = ()          => {
      // 只认当前可见会话里的锚点，避免切会话时抓到隐藏会话的节点
      const anchor = Array.from(document.querySelectorAll             ('.qa-anchor')).find(
        (element) => element.getClientRects().length > 0,
      );
      if (!anchor) return false;
      chat = findScrollParent(anchor);
      if (!chat) return false;

      wrapper = document.createElement('div');
      wrapper.className = 'qa-dsh-rail';
      const railHost = document.createElement('div');
      railHost.className = 'qa-rail';
      wrapper.appendChild(railHost);
      document.body.appendChild(wrapper);
      sync();

      observer = new ResizeObserver(sync);
      observer.observe(chat);
      window.addEventListener('resize', sync);

      const scrollParent = chat;
      void StudyArchive.open(createBrowserStorage()).then((archive) => {
        if (disposed) return;
        ui = createStudyUi({
          archive,
          sessionId,
          chat: scrollParent,
          railHost,
          explain: async (request) => {
            if (window.dshStudyExplain) {
              try {
                return await window.dshStudyExplain(request);
              } catch (error) {
                return {
                  explanation: `解释失败：${(error         )?.message ?? '未知错误'}`,
                  kind: 'term',
                  summary: request.text.slice(0, 12),
                };
              }
            }
            return {
              explanation: `「${request.text}」的讲解还没接入模型。`,
              kind: 'term',
              summary: request.text,
            };
          },
        });
      });
      return true;
    };

    // 低频轮询等待首条消息锚点出现；不要用 rAF 60fps 空转，否则会话一长页面会明显卡顿
    const tick = ()       => {
      if (disposed || start()) return;
      retry = window.setTimeout(tick, 500);
    };
    tick();

    return () => {
      disposed = true;
      window.clearTimeout(retry);
      observer?.disconnect();
      window.removeEventListener('resize', sync);
      ui?.destroy();
      wrapper?.remove();
    };
  }, [props.sessionId]);

  return React.createElement('div', { ref, hidden: true, 'data-study-archive-mount': '' });
}

export function apply(ctx         )       {
  const slots = (ctx                             ).slots;
  ctx.effect(() => injectStyles());

  // 宿主模型解释接口：客户端只发片段，密钥留在宿主
  ctx.effect(() => {
    window.dshStudyExplain = async (request) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 60000);
      try {
        const response = await fetch('/study-archive/explain', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-study-archive': '1' },
          signal: controller.signal,
          body: JSON.stringify({
            text: request.text,
            context: request.context,
            messageId: request.messageId,
            rangeStart: request.rangeStart,
          }),
        });
        if (!response.ok) {
          const detail = (await response.json().catch(() => ({})))                      ;
          throw new Error(detail.error ?? `explain failed: ${response.status}`);
        }
        return (await response.json())                 ;
      } finally {
        window.clearTimeout(timer);
      }
    };
    return () => {
      delete window.dshStudyExplain;
    };
  });

  // 全局档案面板：独立于对话挂载，空会话 / 插件 UI 未初始化时也能打开
  ctx.effect(() => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    const panel = new ArchivePanel(root, () => {});

    const onOpen = (event       )       => {
      const rect =
        (event                                   ).detail?.rect ??
        new DOMRect(window.innerWidth - 220, 56, 0, 0);
      void StudyArchive.open(createBrowserStorage()).then((archive) => {
        const openFresh = ()       => {
          panel.open(rect, [...archive.state.archives], archive.state.topics, {
            onOpen: (entry) => {
              panel.close();
              window.dispatchEvent(
                new CustomEvent('study-archive:open-entry', { detail: { entry } }),
              );
            },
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
              openFresh();
            },
          });
        };
        openFresh();
      });
    };

    window.addEventListener('study-archive:open-global', onOpen);
    return () => {
      window.removeEventListener('study-archive:open-global', onOpen);
      panel.close();
      root.remove();
    };
  });

  slots.inject('conversation.chat.assistant-actions', () =>
    slots.register(
      {
        name: 'conversation.chat.assistant-actions',
        id: 'study-archive-anchor',
        order: 45,
      },
      Anchor,
    ),
  );

  // 会话 header 上的全局档案入口（排在「更多操作」左侧）
  slots.inject('conversation.session.header.actions', () =>
    slots.register(
      {
        name: 'conversation.session.header.actions',
        id: 'study-archive-global',
        order: 10,
      },
      HeaderArchiveAction,
    ),
  );

  slots.inject('conversation.input.dock', () =>
    slots.register(
      {
        name: 'conversation.input.dock',
        id: 'study-archive-mount',
        order: 45,
        inject: (sessionId        ) => ({ sessionId }),
      },
      Mount,
    ),
  );
}
