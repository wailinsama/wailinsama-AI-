import type { StudyArchive } from '../core/store.ts';
import {
  createStudyUi,
  type ExplainRequest,
  type ExplainResult,
  type StudyUi,
} from '../ui/app.ts';
import type { HostAdapter } from './host.ts';

/** DSH 宿主需要提供的接入点 */
export interface DshMountContext {
  /** 共享的档案存储，由插件初始化时创建 */
  archive: StudyArchive;
  /** 当前对话会话 ID */
  sessionId: string;
  /** 对话消息容器，消息根节点需带 data-message-id */
  chat: HTMLElement;
  /** 右侧问题轨道的挂载点 */
  railHost: HTMLElement;
  /** 调用宿主模型生成解释；插件不内置模型 */
  explain: (request: ExplainRequest) => Promise<ExplainResult> | ExplainResult;
}

export interface DshAdapter extends HostAdapter {
  mount(context: DshMountContext): StudyUi;
  unmount(): void;
}

/**
 * DSH 适配层。
 * Cordis 插件入口拿到对话容器后调用 mount()，卸载时调用 unmount()。
 */
export function createDshAdapter(): DshAdapter {
  let mounted: StudyUi | null = null;

  return {
    id: 'dsh',
    capabilities: {
      messageIds: true,
      textRanges: true,
      inlineOverlay: true,
      globalStyles: true,
    },
    mount(context) {
      mounted?.destroy();
      mounted = createStudyUi({
        archive: context.archive,
        sessionId: context.sessionId,
        chat: context.chat,
        railHost: context.railHost,
        explain: context.explain,
      });
      return mounted;
    },
    unmount() {
      mounted?.destroy();
      mounted = null;
    },
  };
}
