/**
 * core 数据模型 v1
 * 三张主表：Question（提问）/ ArchiveEntry（档案）/ LearnerProfile（画像）
 * 锚点一律用 messageId + 文本区间，禁止像素坐标。
 */

export const SCHEMA_VERSION = 1 as const;

/* ---------------------------------- 锚点 ---------------------------------- */

/** 指向宿主对话中某条消息的一段文本 */
export interface TextAnchor {
  /** 宿主消息唯一 ID */
  messageId: string;
  /** 选区在消息纯文本中的起始偏移（含） */
  rangeStart: number;
  /** 选区在消息纯文本中的结束偏移（不含） */
  rangeEnd: number;
  /** 选中的原文快照，用于 DOM 重排后校验 */
  quotedText: string;
  /** 消息在会话中的序号，用于虚拟列表快速定位 */
  messageOrdinal?: number;
}

/* --------------------------------- 提问 ---------------------------------- */

/** 问题类型，决定标记颜色、滑块刻度与档案分类 */
export type QuestionKind = 'concept' | 'term' | 'code' | 'fact';

/** 问题条目的生命周期 */
export type QuestionStatus =
  | 'pending'   // 已选中，解释生成中
  | 'shown'     // 弹窗默认态
  | 'expanded'  // 弹窗展开态
  | 'collapsed' // 已收起为右侧标记
  | 'failed';   // 解释失败

export interface QuestionEntry {
  id: string;
  /** 所属会话（宿主对话） */
  sessionId: string;
  /**
   * 该会话内用户提出的第几个小问题，从 1 开始。
   * 标记显示为 `Q{index}`；同一消息的多个问题合并显示 `Q2·3`。
   */
  index: number;
  anchor: TextAnchor;
  /** ≤12 字的概括，标记上直接展示 */
  summary: string;
  /** 用户实际提出的问题原文 */
  body: string;
  kind: QuestionKind;
  status: QuestionStatus;
  /** 解释正文（弹窗主体内容） */
  explanation?: string;
  /** 是否为追问 */
  isFollowUp: boolean;
  /** 追问所属的根问题 */
  parentId?: string;
  /** 已追问次数，上限 1 */
  followUpCount: number;
  /** 追问与回答，按时间顺序 */
  followUps?: { question: string; answer: string }[];
  /** 是否已写入档案 */
  archived: boolean;
  /** 关联的档案条目 */
  archiveId?: string;
  createdAt: number;
  updatedAt: number;
}

/* --------------------------------- 档案 ---------------------------------- */

/** 掌握度：0 陌生 / 1 见过 / 2 理解 / 3 掌握 */
export type MasteryLevel = 0 | 1 | 2 | 3;

export interface ArchiveEntry {
  id: string;
  sessionId: string;
  /** 来源问题；手动新增时为空 */
  sourceQuestionId?: string;
  title: string;
  /** 解释正文，可带 Markdown */
  content: string;
  kind: QuestionKind;
  /** 归入的学习主题 */
  topicId: string;
  tags: string[];
  mastery: MasteryLevel;
  reviewCount: number;
  lastReviewedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Topic {
  id: string;
  name: string;
  /** 该主题下条目数，读时计算，落库可冗余 */
  entryCount: number;
  createdAt: number;
}

/* --------------------------------- 画像 ---------------------------------- */

/** 用户偏好的解释风格 */
export interface ExplainStyle {
  /** 深度：简 / 中 / 深 */
  depth: 'brief' | 'normal' | 'deep';
  /** 是否多用类比 */
  preferAnalogy: boolean;
  /** 是否优先给代码 */
  codeFirst: boolean;
}

export interface LearnerProfile {
  id: 'me';
  /** 偏好讲解语言，如 zh-CN */
  language: string;
  style: ExplainStyle;
  /** 高频主题（画像用，非分类用） */
  topTopics: Array<{ topicId: string; count: number }>;
  /** 反复出错 / 反复追问的薄弱点 */
  weakAreas: Array<{ topicId: string; reason: string; count: number }>;
  stats: {
    totalQuestions: number;
    totalArchives: number;
    streakDays: number;
  };
  updatedAt: number;
}

/* --------------------------------- 设置 ---------------------------------- */

export interface Settings {
  /** 记录开关：开=每次解释自动入库，关=完全不记录 */
  recordEnabled: boolean;
  /** 滚动隔离 */
  wheelIsolation: boolean;
  /** 标记聚合阈值（超过则折叠为 Qa–b） */
  markerCollapseThreshold: number;
  /** 单条问题追问上限，产品固定为 1 */
  followUpLimit: number;
}

export const DEFAULT_SETTINGS: Settings = {
  recordEnabled: true,
  wheelIsolation: true,
  markerCollapseThreshold: 12,
  followUpLimit: 1,
};

/* ------------------------------- 存储信封 -------------------------------- */

export interface StorageEnvelope<T> {
  version: typeof SCHEMA_VERSION;
  data: T;
}

export interface PersistedState {
  questions: QuestionEntry[];
  archives: ArchiveEntry[];
  topics: Topic[];
  profile: LearnerProfile;
  settings: Settings;
}
