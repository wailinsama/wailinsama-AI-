/** 宿主能力声明。不可用的能力由 UI 层降级，而不是写两份实现。 */
export interface HostCapabilities {
  /** 能否拿到稳定的 messageId；false 时问题标记降级为底部抽屉 */
  messageIds: boolean;
  /** 能否按字符区间还原选中文本；false 时只记录文本快照 */
  textRanges: boolean;
  /** 是否允许向消息旁插入浮层；false 时弹窗改为居中模态 */
  inlineOverlay: boolean;
  /** 是否允许注入全局样式 */
  globalStyles: boolean;
}

export interface HostAdapter {
  readonly id: 'dsh' | 'web';
  readonly capabilities: HostCapabilities;
}
