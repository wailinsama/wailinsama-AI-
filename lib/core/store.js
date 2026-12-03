import { createId } from './ids.js';
import {
  createQuestion,
  recordFollowUp,
  setQuestionStatus,
} from './questions.js';
import { toSummary } from './summarize.js';
import {
  DEFAULT_SETTINGS,
  SCHEMA_VERSION,
                    
                      
                     
                    
                      
                
                       
                  
} from './types.js';

const STORAGE_KEY = 'dsh-study-archive/state';

const TOPIC_NAMES                               = {
  concept: '概念',
  term: '术语',
  code: '代码',
  fact: '事实',
};

                                  
                                              
                                               
 

/** 测试与内存运行用；浏览器侧换 IndexedDB 实现同一接口即可 */
export class MemoryStorage                            {
  #map = new Map                 ();

  async get   (key        )                         {
    return this.#map.get(key)                 ;
  }

  async set   (key        , value   )                {
    this.#map.set(key, value);
  }
}

export function createInitialState(now = Date.now())                 {
  return {
    questions: [],
    archives: [],
    topics: [],
    profile: {
      id: 'me',
      language: 'zh-CN',
      style: { depth: 'normal', preferAnalogy: true, codeFirst: false },
      topTopics: [],
      weakAreas: [],
      stats: { totalQuestions: 0, totalArchives: 0, streakDays: 0 },
      updatedAt: now,
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

                                   
                    
                     
               
                      
                   
 

                                    
                      
                      
                   
 

                                     
                          
                         
 

                                     
                 
                   
                  
 

/**
 * 档案服务：问题、档案、画像、设置都从这里进出。
 * 只依赖 KeyValueStorage，宿主适配层负责提供具体存储。
 */
export class StudyArchive {
  #storage                 ;
  #state                ;

          constructor(storage                 , state                ) {
    this.#storage = storage;
    this.#state = state;
  }

  static async open(
    storage                  = new MemoryStorage(),
  )                        {
    const envelope =
      await storage.get                                 (STORAGE_KEY);
    const state =
      envelope && envelope.version === SCHEMA_VERSION
        ? envelope.data
        : createInitialState();
    return new StudyArchive(storage, state);
  }

  get state()                           {
    return this.#state;
  }

  get settings()           {
    return { ...this.#state.settings };
  }

  async updateSettings(patch                   )                    {
    this.#state.settings = { ...this.#state.settings, ...patch };
    await this.#persist();
    return this.settings;
  }

  listQuestions(sessionId        )                  {
    return this.#state.questions
      .filter((question) => question.sessionId === sessionId)
      .sort((a, b) => a.index - b.index);
  }

  listArchives(sessionId        )                 {
    return this.#state.archives
      .filter((archive) => archive.sessionId === sessionId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async addQuestion(input                  )                         {
    const question = createQuestion({
      ...input,
      existing: this.#state.questions,
    });
    this.#state.questions.push(question);
    await this.#persist();
    return question;
  }

  async setStatus(
    questionId        ,
    status                ,
  )                         {
    const index = this.#findQuestionIndex(questionId);
    const updated = setQuestionStatus(this.#state.questions[index], status);
    this.#state.questions[index] = updated;
    await this.#persist();
    return updated;
  }

  /**
   * 写入解释结果。记录开关打开时自动建档，关闭时只更新问题本身。
   */
  async recordAnswer(
    questionId        ,
    input                   ,
  )                              {
    const index = this.#findQuestionIndex(questionId);
    const now = Date.now();
    let question                = {
      ...this.#state.questions[index],
      explanation: input.explanation,
      updatedAt: now,
    };
    if (input.kind) question.kind = input.kind;
    if (input.summary) question.summary = toSummary(input.summary);

    let archive                          ;
    if (this.#state.settings.recordEnabled && !question.archived) {
      archive = {
        id: createId('a'),
        sessionId: question.sessionId,
        sourceQuestionId: question.id,
        title: question.summary,
        content: question.explanation ?? '',
        kind: question.kind,
        topicId: question.kind,
        tags: [],
        mastery: 0,
        reviewCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      question = { ...question, archived: true, archiveId: archive.id };
      this.#state.archives.push(archive);
    }

    this.#state.questions[index] = question;
    this.#recomputeProfile(now);
    await this.#persist();
    return { question, archive };
  }

  async followUp(
    questionId        ,
    limit = this.#state.settings.followUpLimit,
  )                         {
    const index = this.#findQuestionIndex(questionId);
    const updated = recordFollowUp(this.#state.questions[index], limit);
    this.#state.questions[index] = updated;
    await this.#persist();
    return updated;
  }

  /** 记录一次带回应的追问；没有回答时仍走上面的计数路径 */
  async appendFollowUp(
    questionId        ,
    question        ,
    answer        ,
    limit = this.#state.settings.followUpLimit,
  )                         {
    const index = this.#findQuestionIndex(questionId);
    const updated = recordFollowUp(this.#state.questions[index], limit);
    updated.followUps = [...(updated.followUps ?? []), { question, answer }];
    this.#state.questions[index] = updated;
    await this.#persist();
    return updated;
  }

  /** 删除问题；来源档案一并清掉，避免孤儿条目 */
  async removeQuestion(questionId        )                {
    const index = this.#findQuestionIndex(questionId);
    this.#state.questions.splice(index, 1);
    this.#state.archives = this.#state.archives.filter(
      (archive) => archive.sourceQuestionId !== questionId,
    );
    this.#recomputeProfile(Date.now());
    await this.#persist();
  }

  /** 删除一条档案；若它来自某个问题，把该问题的「已归档」标记一并清掉 */
  async removeArchive(archiveId        )                {
    const entry = this.#state.archives.find((archive) => archive.id === archiveId);
    if (!entry) return;
    this.#state.archives = this.#state.archives.filter(
      (archive) => archive.id !== archiveId,
    );
    if (entry.sourceQuestionId) {
      const index = this.#state.questions.findIndex(
        (question) => question.id === entry.sourceQuestionId,
      );
      if (index >= 0) {
        this.#state.questions[index] = {
          ...this.#state.questions[index],
          archived: false,
          archiveId: undefined,
          updatedAt: Date.now(),
        };
      }
    }
    this.#recomputeProfile(Date.now());
    await this.#persist();
  }

  /** 全量备份：导出完整状态快照（深拷贝，避免外部改动污染内存态） */
  exportState()                 {
    return JSON.parse(JSON.stringify(this.#state))                  ;
  }

  /** 全量导入：校验结构后替换本地状态，用于换机/重装恢复 */
  async importState(data                )                {
    if (!data || !Array.isArray(data.questions) || !Array.isArray(data.archives)) {
      throw new Error('备份文件格式不正确');
    }
    const base = createInitialState();
    this.#state = {
      ...base,
      ...data,
      settings: { ...base.settings, ...(data.settings ?? {}) },
      profile: { ...base.profile, ...(data.profile ?? {}) },
    };
    this.#recomputeProfile(Date.now());
    await this.#persist();
  }

  /** 编辑档案：标题/内容/标签 */
  async updateArchive(archiveId        , patch                    )                        {
    const entry = this.#state.archives.find((archive) => archive.id === archiveId);
    if (!entry) throw new Error(`archive not found: ${archiveId}`);
    if (patch.title !== undefined) entry.title = patch.title.trim() || entry.title;
    if (patch.content !== undefined) entry.content = patch.content;
    if (patch.tags !== undefined) entry.tags = patch.tags;
    entry.updatedAt = Date.now();
    await this.#persist();
    return entry;
  }

  /** 复习打分：认识掌握度+1（封顶3），不熟-1（封底0），复习次数+1 */
  async reviewArchive(archiveId        , known         )                        {
    const entry = this.#state.archives.find((archive) => archive.id === archiveId);
    if (!entry) throw new Error(`archive not found: ${archiveId}`);
    entry.mastery = known ? Math.min(3, entry.mastery + 1) : Math.max(0, entry.mastery - 1);
    entry.reviewCount += 1;
    entry.updatedAt = Date.now();
    await this.#persist();
    return entry;
  }

  #findQuestionIndex(questionId        )         {
    const index = this.#state.questions.findIndex(
      (question) => question.id === questionId,
    );
    if (index < 0) throw new Error(`question not found: ${questionId}`);
    return index;
  }

  #recomputeProfile(now        )       {
    const counts = new Map                ();
    for (const archive of this.#state.archives) {
      counts.set(archive.topicId, (counts.get(archive.topicId) ?? 0) + 1);
    }

    const topTopics = [...counts.entries()]
      .sort(([idA, a], [idB, b]) => b - a || idA.localeCompare(idB))
      .map(([topicId, count]) => ({ topicId, count }));

    this.#state.topics = topTopics.map(({ topicId, count }) => {
      const existing = this.#state.topics.find(
        (topic) => topic.id === topicId,
      );
      return existing
        ? { ...existing, entryCount: count }
        : {
            id: topicId,
            name: TOPIC_NAMES[topicId                ] ?? topicId,
            entryCount: count,
            createdAt: now,
          };
    });

    this.#state.profile.topTopics = topTopics;
    this.#state.profile.stats.totalQuestions = this.#state.questions.length;
    this.#state.profile.stats.totalArchives = this.#state.archives.length;
    this.#state.profile.updatedAt = now;
  }

  async #persist()                {
    const envelope                                  = {
      version: SCHEMA_VERSION,
      data: this.#state,
    };
    await this.#storage.set(STORAGE_KEY, envelope);
  }
}
