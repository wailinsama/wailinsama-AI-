window.__ModuleLoader__.load({
  id: "dsh-study-archive",
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// lib/plugin/client.js
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var import_react = __toESM(require("react"), 1);

// lib/core/ids.js
function createId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

// lib/core/summarize.js
var MAX_MARKER_SUMMARY = 6;
var TRAILING_JUNK = /[\s，。！？、；：,.!?;:…\-—]+$/;
function toSummary(text, max = MAX_MARKER_SUMMARY) {
  const cleaned = text.replace(/\s+/g, " ").trim().replace(TRAILING_JUNK, "");
  if (!cleaned) return "";
  const chars = Array.from(cleaned);
  return chars.length <= max ? cleaned : `${chars.slice(0, max).join("")}\u2026`;
}

// lib/core/questions.js
var FOLLOW_UP_LIMIT = 1;
function nextQuestionIndex(questions, sessionId) {
  let max = 0;
  for (const question of questions) {
    if (question.sessionId === sessionId && question.index > max) {
      max = question.index;
    }
  }
  return max + 1;
}
function createQuestion(input) {
  const now = input.now ?? Date.now();
  return {
    id: createId("q"),
    sessionId: input.sessionId,
    index: nextQuestionIndex(input.existing, input.sessionId),
    anchor: input.anchor,
    summary: toSummary(input.summary ?? input.body),
    body: input.body,
    kind: input.kind ?? "concept",
    status: "pending",
    isFollowUp: false,
    followUpCount: 0,
    archived: false,
    createdAt: now,
    updatedAt: now
  };
}
function setQuestionStatus(question, status, now = Date.now()) {
  return { ...question, status, updatedAt: now };
}
function canFollowUp(question, limit = FOLLOW_UP_LIMIT) {
  return !question.isFollowUp && question.followUpCount < limit;
}
function recordFollowUp(question, limit = FOLLOW_UP_LIMIT, now = Date.now()) {
  if (!canFollowUp(question, limit)) {
    throw new RangeError(`\u8FFD\u95EE\u6B21\u6570\u5DF2\u8FBE\u4E0A\u9650 ${limit}`);
  }
  return {
    ...question,
    followUpCount: question.followUpCount + 1,
    updatedAt: now
  };
}

// lib/core/types.js
var SCHEMA_VERSION = 1;
var DEFAULT_SETTINGS = {
  recordEnabled: true,
  wheelIsolation: true,
  markerCollapseThreshold: 12,
  followUpLimit: 1
};

// lib/core/store.js
var STORAGE_KEY = "dsh-study-archive/state";
var TOPIC_NAMES = {
  concept: "\u6982\u5FF5",
  term: "\u672F\u8BED",
  code: "\u4EE3\u7801",
  fact: "\u4E8B\u5B9E"
};
var _map;
var MemoryStorage = class {
  constructor() {
    __privateAdd(this, _map, /* @__PURE__ */ new Map());
  }
  async get(key) {
    return __privateGet(this, _map).get(key);
  }
  async set(key, value) {
    __privateGet(this, _map).set(key, value);
  }
};
_map = new WeakMap();
function createInitialState(now = Date.now()) {
  return {
    questions: [],
    archives: [],
    topics: [],
    profile: {
      id: "me",
      language: "zh-CN",
      style: { depth: "normal", preferAnalogy: true, codeFirst: false },
      topTopics: [],
      weakAreas: [],
      stats: { totalQuestions: 0, totalArchives: 0, streakDays: 0 },
      updatedAt: now
    },
    settings: { ...DEFAULT_SETTINGS }
  };
}
var _storage, _state, _StudyArchive_instances, findQuestionIndex_fn, recomputeProfile_fn, persist_fn;
var _StudyArchive = class _StudyArchive {
  constructor(storage, state) {
    __privateAdd(this, _StudyArchive_instances);
    __privateAdd(this, _storage);
    __privateAdd(this, _state);
    __privateSet(this, _storage, storage);
    __privateSet(this, _state, state);
  }
  static async open(storage = new MemoryStorage()) {
    const envelope = await storage.get(STORAGE_KEY);
    const state = envelope && envelope.version === SCHEMA_VERSION ? envelope.data : createInitialState();
    return new _StudyArchive(storage, state);
  }
  get state() {
    return __privateGet(this, _state);
  }
  get settings() {
    return { ...__privateGet(this, _state).settings };
  }
  async updateSettings(patch) {
    __privateGet(this, _state).settings = { ...__privateGet(this, _state).settings, ...patch };
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return this.settings;
  }
  listQuestions(sessionId) {
    return __privateGet(this, _state).questions.filter((question) => question.sessionId === sessionId).sort((a, b) => a.index - b.index);
  }
  listArchives(sessionId) {
    return __privateGet(this, _state).archives.filter((archive) => archive.sessionId === sessionId).sort((a, b) => b.createdAt - a.createdAt);
  }
  async addQuestion(input) {
    const question = createQuestion({
      ...input,
      existing: __privateGet(this, _state).questions
    });
    __privateGet(this, _state).questions.push(question);
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return question;
  }
  async setStatus(questionId, status) {
    const index = __privateMethod(this, _StudyArchive_instances, findQuestionIndex_fn).call(this, questionId);
    const updated = setQuestionStatus(__privateGet(this, _state).questions[index], status);
    __privateGet(this, _state).questions[index] = updated;
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return updated;
  }
  /**
   * 写入解释结果。记录开关打开时自动建档，关闭时只更新问题本身。
   */
  async recordAnswer(questionId, input) {
    const index = __privateMethod(this, _StudyArchive_instances, findQuestionIndex_fn).call(this, questionId);
    const now = Date.now();
    let question = {
      ...__privateGet(this, _state).questions[index],
      explanation: input.explanation,
      updatedAt: now
    };
    if (input.kind) question.kind = input.kind;
    if (input.summary) question.summary = toSummary(input.summary);
    let archive;
    if (__privateGet(this, _state).settings.recordEnabled && !question.archived) {
      archive = {
        id: createId("a"),
        sessionId: question.sessionId,
        sourceQuestionId: question.id,
        title: question.summary,
        content: question.explanation ?? "",
        kind: question.kind,
        topicId: question.kind,
        tags: [],
        mastery: 0,
        reviewCount: 0,
        createdAt: now,
        updatedAt: now
      };
      question = { ...question, archived: true, archiveId: archive.id };
      __privateGet(this, _state).archives.push(archive);
    }
    __privateGet(this, _state).questions[index] = question;
    __privateMethod(this, _StudyArchive_instances, recomputeProfile_fn).call(this, now);
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return { question, archive };
  }
  async followUp(questionId, limit = __privateGet(this, _state).settings.followUpLimit) {
    const index = __privateMethod(this, _StudyArchive_instances, findQuestionIndex_fn).call(this, questionId);
    const updated = recordFollowUp(__privateGet(this, _state).questions[index], limit);
    __privateGet(this, _state).questions[index] = updated;
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return updated;
  }
  /** 记录一次带回应的追问；没有回答时仍走上面的计数路径 */
  async appendFollowUp(questionId, question, answer, limit = __privateGet(this, _state).settings.followUpLimit) {
    const index = __privateMethod(this, _StudyArchive_instances, findQuestionIndex_fn).call(this, questionId);
    const updated = recordFollowUp(__privateGet(this, _state).questions[index], limit);
    updated.followUps = [...updated.followUps ?? [], { question, answer }];
    __privateGet(this, _state).questions[index] = updated;
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return updated;
  }
  /** 删除问题；来源档案一并清掉，避免孤儿条目 */
  async removeQuestion(questionId) {
    const index = __privateMethod(this, _StudyArchive_instances, findQuestionIndex_fn).call(this, questionId);
    __privateGet(this, _state).questions.splice(index, 1);
    __privateGet(this, _state).archives = __privateGet(this, _state).archives.filter(
      (archive) => archive.sourceQuestionId !== questionId
    );
    __privateMethod(this, _StudyArchive_instances, recomputeProfile_fn).call(this, Date.now());
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
  }
  /** 删除一条档案；若它来自某个问题，把该问题的「已归档」标记一并清掉 */
  async removeArchive(archiveId) {
    const entry = __privateGet(this, _state).archives.find((archive) => archive.id === archiveId);
    if (!entry) return;
    __privateGet(this, _state).archives = __privateGet(this, _state).archives.filter(
      (archive) => archive.id !== archiveId
    );
    if (entry.sourceQuestionId) {
      const index = __privateGet(this, _state).questions.findIndex(
        (question) => question.id === entry.sourceQuestionId
      );
      if (index >= 0) {
        __privateGet(this, _state).questions[index] = {
          ...__privateGet(this, _state).questions[index],
          archived: false,
          archiveId: void 0,
          updatedAt: Date.now()
        };
      }
    }
    __privateMethod(this, _StudyArchive_instances, recomputeProfile_fn).call(this, Date.now());
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
  }
  /** 全量备份：导出完整状态快照（深拷贝，避免外部改动污染内存态） */
  exportState() {
    return JSON.parse(JSON.stringify(__privateGet(this, _state)));
  }
  /** 全量导入：校验结构后替换本地状态，用于换机/重装恢复 */
  async importState(data) {
    if (!data || !Array.isArray(data.questions) || !Array.isArray(data.archives)) {
      throw new Error("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u4E0D\u6B63\u786E");
    }
    const base = createInitialState();
    __privateSet(this, _state, {
      ...base,
      ...data,
      settings: { ...base.settings, ...data.settings ?? {} },
      profile: { ...base.profile, ...data.profile ?? {} }
    });
    __privateMethod(this, _StudyArchive_instances, recomputeProfile_fn).call(this, Date.now());
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
  }
  /** 编辑档案：标题/内容/标签 */
  async updateArchive(archiveId, patch) {
    const entry = __privateGet(this, _state).archives.find((archive) => archive.id === archiveId);
    if (!entry) throw new Error(`archive not found: ${archiveId}`);
    if (patch.title !== void 0) entry.title = patch.title.trim() || entry.title;
    if (patch.content !== void 0) entry.content = patch.content;
    if (patch.tags !== void 0) entry.tags = patch.tags;
    entry.updatedAt = Date.now();
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return entry;
  }
  /** 复习打分：认识掌握度+1（封顶3），不熟-1（封底0），复习次数+1 */
  async reviewArchive(archiveId, known) {
    const entry = __privateGet(this, _state).archives.find((archive) => archive.id === archiveId);
    if (!entry) throw new Error(`archive not found: ${archiveId}`);
    entry.mastery = known ? Math.min(3, entry.mastery + 1) : Math.max(0, entry.mastery - 1);
    entry.reviewCount += 1;
    entry.updatedAt = Date.now();
    await __privateMethod(this, _StudyArchive_instances, persist_fn).call(this);
    return entry;
  }
};
_storage = new WeakMap();
_state = new WeakMap();
_StudyArchive_instances = new WeakSet();
findQuestionIndex_fn = function(questionId) {
  const index = __privateGet(this, _state).questions.findIndex(
    (question) => question.id === questionId
  );
  if (index < 0) throw new Error(`question not found: ${questionId}`);
  return index;
};
recomputeProfile_fn = function(now) {
  const counts = /* @__PURE__ */ new Map();
  for (const archive of __privateGet(this, _state).archives) {
    counts.set(archive.topicId, (counts.get(archive.topicId) ?? 0) + 1);
  }
  const topTopics = [...counts.entries()].sort(([idA, a], [idB, b]) => b - a || idA.localeCompare(idB)).map(([topicId, count]) => ({ topicId, count }));
  __privateGet(this, _state).topics = topTopics.map(({ topicId, count }) => {
    const existing = __privateGet(this, _state).topics.find(
      (topic) => topic.id === topicId
    );
    return existing ? { ...existing, entryCount: count } : {
      id: topicId,
      name: TOPIC_NAMES[topicId] ?? topicId,
      entryCount: count,
      createdAt: now
    };
  });
  __privateGet(this, _state).profile.topTopics = topTopics;
  __privateGet(this, _state).profile.stats.totalQuestions = __privateGet(this, _state).questions.length;
  __privateGet(this, _state).profile.stats.totalArchives = __privateGet(this, _state).archives.length;
  __privateGet(this, _state).profile.updatedAt = now;
};
persist_fn = async function() {
  const envelope = {
    version: SCHEMA_VERSION,
    data: __privateGet(this, _state)
  };
  await __privateGet(this, _storage).set(STORAGE_KEY, envelope);
};
var StudyArchive = _StudyArchive;

// lib/core/indexeddb-storage.js
var DB_NAME = "dsh-study-archive";
var STORE = "kv";
var _db;
var IndexedDbStorage = class {
  constructor() {
    __privateAdd(this, _db);
    __privateSet(this, _db, new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }));
  }
  async get(key) {
    const db = await __privateGet(this, _db);
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async set(key, value) {
    const db = await __privateGet(this, _db);
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).put(value, key);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
};
_db = new WeakMap();
function createBrowserStorage() {
  return typeof indexedDB === "undefined" ? new MemoryStorage() : new IndexedDbStorage();
}

// lib/ui/archive-editor.js
var _el, _onKey;
var ArchiveEditor = class {
  constructor() {
    __privateAdd(this, _el, null);
    __privateAdd(this, _onKey, (event) => {
      if (event.key === "Escape") this.close();
    });
  }
  open(entry, onSave) {
    this.close();
    const el = document.createElement("div");
    el.className = "qa-editor-mask";
    el.innerHTML = `
      <div class="qa-editor" role="dialog" aria-label="\u7F16\u8F91\u6863\u6848">
        <div class="qa-editor__head"><strong>\u7F16\u8F91\u6863\u6848</strong></div>
        <label class="qa-editor__field">
          <span>\u6807\u9898</span>
          <input class="qa-editor__title" type="text" maxlength="120" />
        </label>
        <label class="qa-editor__field">
          <span>\u5185\u5BB9</span>
          <textarea class="qa-editor__content" rows="7"></textarea>
        </label>
        <label class="qa-editor__field">
          <span>\u6807\u7B7E\uFF08\u9017\u53F7\u6216\u7A7A\u683C\u5206\u9694\uFF09</span>
          <input class="qa-editor__tags" type="text" placeholder="\u4F8B\u5982\uFF1A\u7F13\u5B58, Redis" />
        </label>
        <div class="qa-editor__foot">
          <button class="qa-editor__cancel" type="button">\u53D6\u6D88</button>
          <button class="qa-editor__save" type="button">\u4FDD\u5B58</button>
        </div>
      </div>
    `;
    const titleInput = el.querySelector(".qa-editor__title");
    const contentInput = el.querySelector(".qa-editor__content");
    const tagsInput = el.querySelector(".qa-editor__tags");
    titleInput.value = entry.title;
    contentInput.value = entry.content;
    tagsInput.value = entry.tags.join(", ");
    el.querySelector(".qa-editor__cancel")?.addEventListener("click", () => this.close());
    el.addEventListener("click", (event) => {
      if (event.target === el) this.close();
    });
    document.addEventListener("keydown", __privateGet(this, _onKey));
    el.querySelector(".qa-editor__save")?.addEventListener("click", async () => {
      const saveBtn = el.querySelector(".qa-editor__save");
      const tags = tagsInput.value.split(/[,，\s]+/).map((tag) => tag.trim()).filter(Boolean);
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "\u4FDD\u5B58\u4E2D\u2026";
      }
      try {
        await onSave({ title: titleInput.value, content: contentInput.value, tags });
        this.close();
      } catch (error) {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = "\u4FDD\u5B58";
        }
        window.alert(error?.message ?? "\u4FDD\u5B58\u5931\u8D25");
      }
    });
    document.body.appendChild(el);
    __privateSet(this, _el, el);
    titleInput.focus();
  }
  close() {
    document.removeEventListener("keydown", __privateGet(this, _onKey));
    __privateGet(this, _el)?.remove();
    __privateSet(this, _el, null);
  }
};
_el = new WeakMap();
_onKey = new WeakMap();

// lib/ui/export.js
var KIND_LABEL = {
  concept: "\u6982\u5FF5",
  term: "\u672F\u8BED",
  code: "\u4EE3\u7801",
  fact: "\u4E8B\u5B9E"
};
function buildMarkdown(entries) {
  const lines = ["# \u5B66\u4E60\u6863\u6848\u5BFC\u51FA", ""];
  lines.push(`> \u5171 ${entries.length} \u6761 \xB7 ${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")}`, "");
  for (const entry of entries) {
    lines.push(`## ${entry.title}`, "");
    lines.push(`- \u5206\u7C7B\uFF1A${KIND_LABEL[entry.kind] ?? entry.kind}`);
    lines.push(`- \u65F6\u95F4\uFF1A${new Date(entry.createdAt).toLocaleString("zh-CN")}`);
    if (entry.tags.length) lines.push(`- \u6807\u7B7E\uFF1A${entry.tags.join("\u3001")}`);
    lines.push("", entry.content, "", "---", "");
  }
  return lines.join("\n");
}
function downloadMarkdown(filename, markdown) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
function exportFilename() {
  const d = /* @__PURE__ */ new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `\u5B66\u4E60\u6863\u6848-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.md`;
}
function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function backupFilename() {
  const d = /* @__PURE__ */ new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `\u5B66\u4E60\u6863\u6848\u5907\u4EFD-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
}

// lib/ui/review.js
var KIND_LABEL2 = {
  concept: "\u6982\u5FF5",
  term: "\u672F\u8BED",
  code: "\u4EE3\u7801",
  fact: "\u4E8B\u5B9E"
};
function escapeHtml(value) {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch
  );
}
var _el2, _onExit, _onKey2, _ReviewSession_instances, card_fn, doneHtml_fn, mount_fn;
var ReviewSession = class {
  constructor() {
    __privateAdd(this, _ReviewSession_instances);
    __privateAdd(this, _el2, null);
    __privateAdd(this, _onExit, null);
    __privateAdd(this, _onKey2, (event) => {
      if (event.key === "Escape") {
        const cb = __privateGet(this, _onExit);
        this.close();
        cb?.();
      }
    });
  }
  start(entries, onReview, onExit) {
    const queue = entries.filter((entry) => entry.mastery < 3).sort((a, b) => a.mastery - b.mastery || a.reviewCount - b.reviewCount);
    if (queue.length === 0) {
      __privateMethod(this, _ReviewSession_instances, mount_fn).call(this, __privateMethod(this, _ReviewSession_instances, doneHtml_fn).call(this, 0, true), onExit);
      return;
    }
    __privateMethod(this, _ReviewSession_instances, card_fn).call(this, queue, 0, false, onReview, onExit);
  }
  close() {
    document.removeEventListener("keydown", __privateGet(this, _onKey2));
    __privateGet(this, _el2)?.remove();
    __privateSet(this, _el2, null);
    __privateSet(this, _onExit, null);
  }
};
_el2 = new WeakMap();
_onExit = new WeakMap();
_onKey2 = new WeakMap();
_ReviewSession_instances = new WeakSet();
card_fn = function(queue, index, revealed, onReview, onExit) {
  const entry = queue[index];
  const html = `
      <div class="qa-review" role="dialog" aria-label="\u590D\u4E60">
        <div class="qa-review__head">
          <span class="qa-review__progress">\u7B2C ${index + 1} / ${queue.length} \u6761</span>
          <button class="qa-review__close" type="button" aria-label="\u7ED3\u675F\u590D\u4E60">\xD7</button>
        </div>
        <div class="qa-review__body">
          <span class="qa-review__kind">${KIND_LABEL2[entry.kind]}</span>
          <h3 class="qa-review__title">${escapeHtml(entry.title)}</h3>
          <div class="qa-review__answer${revealed ? " is-open" : ""}">${revealed ? escapeHtml(entry.content) : "\u5148\u56DE\u5FC6\uFF0C\u518D\u70B9\u51FB\u300C\u663E\u793A\u7B54\u6848\u300D"}</div>
        </div>
        <div class="qa-review__foot">
          ${revealed ? '<button class="qa-review__again" type="button">\u4E0D\u719F</button><button class="qa-review__known" type="button">\u8BA4\u8BC6</button>' : '<button class="qa-review__reveal" type="button">\u663E\u793A\u7B54\u6848</button>'}
        </div>
      </div>`;
  __privateMethod(this, _ReviewSession_instances, mount_fn).call(this, html, onExit);
  const el = __privateGet(this, _el2);
  el.querySelector(".qa-review__reveal")?.addEventListener("click", () => {
    __privateMethod(this, _ReviewSession_instances, card_fn).call(this, queue, index, true, onReview, onExit);
  });
  const grade = (known) => {
    void Promise.resolve(onReview(entry.id, known)).then(() => {
      if (index + 1 >= queue.length) {
        __privateMethod(this, _ReviewSession_instances, mount_fn).call(this, __privateMethod(this, _ReviewSession_instances, doneHtml_fn).call(this, queue.length, false), onExit);
      } else {
        __privateMethod(this, _ReviewSession_instances, card_fn).call(this, queue, index + 1, false, onReview, onExit);
      }
    });
  };
  el.querySelector(".qa-review__again")?.addEventListener("click", () => grade(false));
  el.querySelector(".qa-review__known")?.addEventListener("click", () => grade(true));
};
doneHtml_fn = function(count, allMastered) {
  return `
      <div class="qa-review qa-review--done" role="dialog">
        <div class="qa-review__body qa-review__done-body">
          <p>${allMastered ? "\u6240\u6709\u6761\u76EE\u90FD\u5DF2\u638C\u63E1\uFF0C\u6682\u65E0\u9700\u8981\u590D\u4E60\u7684\u5185\u5BB9" : `\u590D\u4E60\u5B8C\u6210\uFF0C\u5171\u590D\u4E60 ${count} \u6761`}</p>
          <button class="qa-review__close-done" type="button">\u597D\u7684</button>
        </div>
      </div>`;
};
mount_fn = function(inner, onExit) {
  this.close();
  __privateSet(this, _onExit, onExit);
  const el = document.createElement("div");
  el.className = "qa-review-mask";
  el.innerHTML = inner;
  el.querySelector(".qa-review__close")?.addEventListener("click", () => {
    this.close();
    onExit();
  });
  el.querySelector(".qa-review__close-done")?.addEventListener("click", () => {
    this.close();
    onExit();
  });
  el.addEventListener("click", (event) => {
    if (event.target === el) {
      this.close();
      onExit();
    }
  });
  document.addEventListener("keydown", __privateGet(this, _onKey2));
  document.body.appendChild(el);
  __privateSet(this, _el2, el);
};

// lib/ui/scroll-guard.js
function guardScrollLayer(element) {
  let timer;
  const bounce = (direction) => {
    element.style.transition = "none";
    element.style.transform = `translateY(${direction * 4}px)`;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      element.style.transition = "transform 120ms ease-out";
      element.style.transform = "translateY(0)";
    }, 16);
  };
  const onWheel = (event) => {
    if (element.scrollHeight <= element.clientHeight + 1) return;
    const atTop = element.scrollTop <= 0;
    const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
    if (atTop && event.deltaY < 0 || atBottom && event.deltaY > 0) {
      event.preventDefault();
      bounce(event.deltaY < 0 ? -1 : 1);
    }
  };
  element.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    element.removeEventListener("wheel", onWheel);
    window.clearTimeout(timer);
    element.style.transform = "";
    element.style.transition = "";
  };
}

// lib/ui/archive-panel.js
var KIND_LABEL3 = {
  concept: "\u6982\u5FF5",
  term: "\u672F\u8BED",
  code: "\u4EE3\u7801",
  fact: "\u4E8B\u5B9E"
};
function escapeHtml2(value) {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch
  );
}
function confirmDanger(message) {
  return new Promise((resolve) => {
    const mask = document.createElement("div");
    mask.className = "qa-editor-mask";
    mask.innerHTML = `
      <div class="qa-confirm" role="alertdialog" aria-label="\u786E\u8BA4\u5220\u9664">
        <p class="qa-confirm__msg"></p>
        <div class="qa-confirm__foot">
          <button class="qa-confirm__cancel" type="button">\u53D6\u6D88</button>
          <button class="qa-confirm__ok" type="button">\u5220\u9664</button>
        </div>
      </div>`;
    mask.querySelector(".qa-confirm__msg").textContent = message;
    const done = (value) => {
      mask.remove();
      resolve(value);
    };
    mask.querySelector(".qa-confirm__cancel")?.addEventListener("click", () => done(false));
    mask.querySelector(".qa-confirm__ok")?.addEventListener("click", () => done(true));
    mask.addEventListener("click", (event) => {
      if (event.target === mask) done(false);
    });
    document.body.appendChild(mask);
    mask.querySelector(".qa-confirm__ok")?.focus();
  });
}
var _root, _el3, _cleanupScroll, _onClose, _editor, _review;
var ArchivePanel = class {
  constructor(root, onClose) {
    __privateAdd(this, _root);
    __privateAdd(this, _el3, null);
    __privateAdd(this, _cleanupScroll, null);
    __privateAdd(this, _onClose);
    __privateAdd(this, _editor, new ArchiveEditor());
    __privateAdd(this, _review, new ReviewSession());
    __privateSet(this, _root, root);
    __privateSet(this, _onClose, onClose);
  }
  get isOpen() {
    return __privateGet(this, _el3) !== null;
  }
  open(anchor, archives, topics, actions) {
    this.close();
    const { onOpen, onDelete, onUpdate, onReview, onBackup, onImport } = actions;
    let items = archives.slice();
    const groups = /* @__PURE__ */ new Map();
    for (const archive of items) {
      const list = groups.get(archive.topicId);
      if (list) list.push(archive);
      else groups.set(archive.topicId, [archive]);
    }
    const topicName = (topicId) => topics.find((topic) => topic.id === topicId)?.name ?? KIND_LABEL3[topicId] ?? topicId;
    const el = document.createElement("div");
    el.className = "qa-panel";
    el.innerHTML = `
      <div class="qa-panel__head">
        <strong>\u5B66\u4E60\u6863\u6848</strong>
        <span class="qa-panel__n">${archives.length} \u6761</span>
        <button class="qa-panel__review" type="button" title="\u590D\u4E60\u8FD9\u4E9B\u6761\u76EE">\u590D\u4E60</button>
        <button class="qa-panel__backup" type="button" title="\u5907\u4EFD\u5168\u90E8\u6570\u636E\u4E3A JSON">\u5907\u4EFD</button>
        <button class="qa-panel__import" type="button" title="\u4ECE JSON \u5907\u4EFD\u6062\u590D">\u5BFC\u5165</button>
        <button class="qa-panel__export" type="button">\u5BFC\u51FA</button>
        <button class="qa-panel__close" type="button" aria-label="\u5173\u95ED">\xD7</button>
      </div>
      <div class="qa-panel__exportbar">
        <span class="qa-panel__sel-n">\u5DF2\u9009 0</span>
        <button class="qa-panel__copy" type="button">\u590D\u5236</button>
        <button class="qa-panel__download" type="button">\u4E0B\u8F7D .md</button>
        <button class="qa-panel__cancel" type="button">\u53D6\u6D88</button>
      </div>
      <input class="qa-panel__search" type="search" placeholder="\u641C\u7D22\u6807\u9898\u3001\u5185\u5BB9\u3001\u6807\u7B7E\uFF0C\u6216\u5206\u7C7B\u5982\u300C\u4EE3\u7801\u300D" />
      <div class="qa-panel__chips">
        <button class="qa-chip is-on" type="button" data-kind="all">\u5168\u90E8</button>
        ${["concept", "term", "code", "fact"].map((k) => `<button class="qa-chip" type="button" data-kind="${k}">${KIND_LABEL3[k]}</button>`).join("")}
      </div>
      <div class="qa-panel__scroll">
        ${[...groups.entries()].map(
      ([topicId, entries]) => `
          <div class="qa-panel__group">
            <div class="qa-panel__group-name">${escapeHtml2(topicName(topicId))}</div>
            ${entries.map((entry) => {
        const mastery = Math.max(0, Math.min(3, entry.mastery));
        const text = `${entry.title} ${entry.content} ${entry.tags.join(" ")} ${KIND_LABEL3[entry.kind]} ${entry.kind} ${topicName(entry.topicId)}`;
        return `
              <button class="qa-entry" type="button" data-archive-id="${entry.id}" data-kind="${entry.kind}" data-text="${escapeHtml2(text)}">
                <span class="qa-entry__top">
                  <span class="qa-entry__title">${escapeHtml2(entry.title)}</span>
                  <span class="qa-entry__ops">
                    <span class="qa-entry__edit" data-edit="${entry.id}" role="button" aria-label="\u7F16\u8F91\u8FD9\u6761" title="\u7F16\u8F91\u8FD9\u6761">
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 2.3a1.4 1.4 0 0 1 2 2L5 12.6l-2.6.6.6-2.6z"/></svg>
                    </span>
                    <span class="qa-entry__del" data-del="${entry.id}" role="button" aria-label="\u5220\u9664\u8FD9\u6761" title="\u5220\u9664\u8FD9\u6761">
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h12M5.5 4V2.5h5V4M6.5 6.5v5M9.5 6.5v5M3.5 4l.7 9a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9l.7-9"/></svg>
                    </span>
                  </span>
                </span>
                <span class="qa-entry__meta">
                  <span class="qa-entry__tag">${KIND_LABEL3[entry.kind]}</span>
                  <span class="qa-entry__dots">${"\u25CF".repeat(mastery)}${"\u25CB".repeat(3 - mastery)}</span>
                </span>
                <span class="qa-entry__check" aria-hidden="true"></span>
              </button>`;
      }).join("")}
          </div>`
    ).join("")}
        <div class="qa-panel__empty" hidden>\u6CA1\u6709\u5339\u914D\u7684\u6863\u6848</div>
      </div>
    `;
    __privateGet(this, _root).appendChild(el);
    __privateSet(this, _el3, el);
    const width = el.offsetWidth || 440;
    const height = el.offsetHeight || 440;
    const railReserve = window.matchMedia("(max-width: 900px)").matches ? 150 : 186;
    const left = Math.max(
      12,
      Math.min(
        anchor.right - width,
        window.innerWidth - railReserve - width,
        window.innerWidth - width - 12
      )
    );
    let top = anchor.bottom + 8;
    if (top + height > window.innerHeight - 12) {
      top = Math.max(12, anchor.top - height - 8);
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.querySelector(".qa-panel__close")?.addEventListener("click", () => {
      this.close();
      __privateGet(this, _onClose).call(this);
    });
    const search = el.querySelector(".qa-panel__search");
    const scroll = el.querySelector(".qa-panel__scroll");
    const empty = el.querySelector(".qa-panel__empty");
    const minimap = document.createElement("div");
    minimap.className = "qa-panel__minimap";
    minimap.innerHTML = '<span class="qa-panel__mini-track"></span><span class="qa-panel__mini-thumb"></span>';
    el.appendChild(minimap);
    if (search && scroll && empty) {
      const selected = /* @__PURE__ */ new Set();
      const selCount = el.querySelector(".qa-panel__sel-n");
      const exportBtn = el.querySelector(".qa-panel__export");
      const copyBtn = el.querySelector(".qa-panel__copy");
      const downloadBtn = el.querySelector(".qa-panel__download");
      const cancelBtn = el.querySelector(".qa-panel__cancel");
      const setSelectMode = (on) => {
        el.classList.toggle("is-select", on);
        selected.clear();
        scroll.querySelectorAll(".qa-entry.is-checked").forEach((entry) => {
          entry.classList.remove("is-checked");
        });
        if (selCount) selCount.textContent = "\u5DF2\u9009 0";
      };
      const picked = () => items.filter((entry) => selected.has(entry.id));
      exportBtn?.addEventListener("click", () => setSelectMode(true));
      cancelBtn?.addEventListener("click", () => setSelectMode(false));
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "application/json,.json";
      fileInput.style.display = "none";
      el.appendChild(fileInput);
      el.querySelector(".qa-panel__backup")?.addEventListener("click", () => onBackup?.());
      el.querySelector(".qa-panel__import")?.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const file = fileInput.files?.[0];
        if (!file || !onImport) return;
        void file.text().then((text) => onImport(text)).catch((error) => {
          window.alert(error?.message ?? "\u5BFC\u5165\u5931\u8D25\uFF1A\u6587\u4EF6\u65E0\u6CD5\u89E3\u6790");
        }).finally(() => {
          fileInput.value = "";
        });
      });
      el.querySelector(".qa-panel__review")?.addEventListener("click", () => {
        if (!onReview) return;
        __privateGet(this, _review).start(items, onReview, () => {
          scroll.querySelectorAll(".qa-entry").forEach((node) => {
            const entry = items.find((item) => item.id === node.dataset.archiveId);
            const dots = node.querySelector(".qa-entry__dots");
            if (entry && dots) {
              const m = Math.max(0, Math.min(3, entry.mastery));
              dots.textContent = "\u25CF".repeat(m) + "\u25CB".repeat(3 - m);
            }
          });
        });
      });
      copyBtn?.addEventListener("click", async () => {
        const entries = picked();
        if (!entries.length || !copyBtn) return;
        const ok = await copyText(buildMarkdown(entries));
        copyBtn.textContent = ok ? "\u5DF2\u590D\u5236" : "\u590D\u5236\u5931\u8D25";
        window.setTimeout(() => {
          copyBtn.textContent = "\u590D\u5236";
        }, 1200);
      });
      downloadBtn?.addEventListener("click", () => {
        const entries = picked();
        if (!entries.length) return;
        downloadMarkdown(exportFilename(), buildMarkdown(entries));
      });
      const thumb = minimap.querySelector(".qa-panel__mini-thumb");
      const updateMini = () => {
        const max = scroll.scrollHeight - scroll.clientHeight;
        minimap.classList.toggle("is-scrollable", max > 1);
        if (max <= 0 || !thumb) return;
        const travel = Math.max(0, minimap.clientHeight - 28);
        thumb.style.transform = `translateY(${(scroll.scrollTop / max * travel).toFixed(1)}px)`;
      };
      const ratioFrom = (event) => {
        const rect = minimap.getBoundingClientRect();
        const travel = Math.max(1, rect.height - 28);
        return Math.min(1, Math.max(0, (event.clientY - rect.top - 14) / travel));
      };
      const applyRatio = (ratio) => {
        scroll.scrollTop = ratio * (scroll.scrollHeight - scroll.clientHeight);
      };
      let dragging = false;
      minimap.addEventListener("pointerdown", (event) => {
        if (!minimap.classList.contains("is-scrollable")) return;
        dragging = true;
        minimap.setPointerCapture(event.pointerId);
        applyRatio(ratioFrom(event));
        event.preventDefault();
      });
      minimap.addEventListener("pointermove", (event) => {
        if (dragging) applyRatio(ratioFrom(event));
      });
      minimap.addEventListener("pointerup", () => {
        dragging = false;
      });
      minimap.addEventListener("pointercancel", () => {
        dragging = false;
      });
      scroll.addEventListener("scroll", updateMini, { passive: true });
      let activeKind = "all";
      const applyFilter = () => {
        const keyword = search.value.trim().toLowerCase();
        let visible = 0;
        scroll.querySelectorAll(".qa-entry").forEach((entry) => {
          const kindOk = activeKind === "all" || entry.dataset.kind === activeKind;
          const textOk = keyword === "" || (entry.dataset.text ?? "").toLowerCase().includes(keyword);
          const matched = kindOk && textOk;
          entry.hidden = !matched;
          if (matched) visible += 1;
        });
        scroll.querySelectorAll(".qa-panel__group").forEach((group) => {
          group.hidden = group.querySelector(".qa-entry:not([hidden])") === null;
        });
        empty.hidden = visible > 0;
        updateMini();
      };
      search.addEventListener("input", applyFilter);
      el.querySelectorAll(".qa-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          activeKind = chip.dataset.kind ?? "all";
          el.querySelectorAll(".qa-chip").forEach((c) => c.classList.toggle("is-on", c === chip));
          applyFilter();
        });
      });
      scroll.addEventListener("click", async (event) => {
        const editBtn = event.target.closest(".qa-entry__edit");
        if (editBtn) {
          event.stopPropagation();
          const entry2 = items.find((item) => item.id === editBtn.dataset.edit);
          if (entry2) {
            __privateGet(this, _editor).open(entry2, async (input) => {
              await onUpdate?.(entry2.id, input);
              const idx = items.findIndex((item) => item.id === entry2.id);
              if (idx < 0) return;
              items[idx] = { ...items[idx], ...input };
              const host = editBtn.closest(".qa-entry");
              const titleEl = host?.querySelector(".qa-entry__title");
              if (titleEl) titleEl.textContent = items[idx].title;
              if (host) {
                const e = items[idx];
                host.dataset.text = `${e.title} ${e.content} ${e.tags.join(" ")} ${KIND_LABEL3[e.kind]} ${e.kind} ${topicName(e.topicId)}`;
              }
            });
          }
          return;
        }
        const delBtn = event.target.closest(".qa-entry__del");
        if (delBtn) {
          event.stopPropagation();
          const host = delBtn.closest(".qa-entry");
          const target = items.find((item) => item.id === delBtn.dataset.del);
          if (host && target && onDelete) {
            const ok = await confirmDanger(`\u786E\u5B9A\u5220\u9664\u300C${target.title}\u300D\u8FD9\u6761\u6863\u6848\u5417\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002`);
            if (!ok) return;
            void Promise.resolve(onDelete(target)).then(() => {
              items = items.filter((item) => item.id !== target.id);
              host.remove();
              const n = el.querySelector(".qa-panel__n");
              if (n) n.textContent = `${items.length} \u6761`;
              applyFilter();
            });
          }
          return;
        }
        const btn = event.target.closest(".qa-entry");
        if (!btn) return;
        const entry = items.find((item) => item.id === btn.dataset.archiveId);
        if (!entry) return;
        if (el.classList.contains("is-select")) {
          if (selected.has(entry.id)) {
            selected.delete(entry.id);
            btn.classList.remove("is-checked");
          } else {
            selected.add(entry.id);
            btn.classList.add("is-checked");
          }
          if (selCount) selCount.textContent = `\u5DF2\u9009 ${selected.size}`;
          return;
        }
        onOpen(entry);
      });
      __privateSet(this, _cleanupScroll, guardScrollLayer(scroll));
      updateMini();
    }
  }
  close() {
    var _a;
    (_a = __privateGet(this, _cleanupScroll)) == null ? void 0 : _a.call(this);
    __privateSet(this, _cleanupScroll, null);
    __privateGet(this, _editor).close();
    __privateGet(this, _review).close();
    __privateGet(this, _el3)?.remove();
    __privateSet(this, _el3, null);
  }
};
_root = new WeakMap();
_el3 = new WeakMap();
_cleanupScroll = new WeakMap();
_onClose = new WeakMap();
_editor = new WeakMap();
_review = new WeakMap();

// lib/ui/popover.js
var KIND_LABEL4 = {
  concept: "\u6982\u5FF5",
  term: "\u672F\u8BED",
  code: "\u4EE3\u7801",
  fact: "\u4E8B\u5B9E"
};
function escapeHtml3(value) {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch
  );
}
var _root2, _chat, _callbacks, _el4, _question, _state2, _expanded, _cleanupScroll2, _manual, _ExplainPopover_instances, render_fn, attachDrag_fn;
var ExplainPopover = class {
  constructor(root, chat, callbacks) {
    __privateAdd(this, _ExplainPopover_instances);
    __privateAdd(this, _root2);
    __privateAdd(this, _chat);
    __privateAdd(this, _callbacks);
    __privateAdd(this, _el4, null);
    __privateAdd(this, _question, null);
    __privateAdd(this, _state2, null);
    __privateAdd(this, _expanded, false);
    __privateAdd(this, _cleanupScroll2, null);
    /** 用户拖动后的固定位置；优先于自动定位，双击标题栏复位 */
    __privateAdd(this, _manual, null);
    __privateSet(this, _root2, root);
    __privateSet(this, _chat, chat);
    __privateSet(this, _callbacks, callbacks);
  }
  get isOpen() {
    return __privateGet(this, _el4) !== null;
  }
  get isExpanded() {
    return __privateGet(this, _expanded);
  }
  get questionId() {
    return __privateGet(this, _question)?.id ?? null;
  }
  show(question, state) {
    __privateSet(this, _question, question);
    __privateSet(this, _state2, state);
    __privateSet(this, _expanded, false);
    __privateMethod(this, _ExplainPopover_instances, render_fn).call(this);
    this.reposition();
  }
  hide() {
    var _a;
    (_a = __privateGet(this, _cleanupScroll2)) == null ? void 0 : _a.call(this);
    __privateSet(this, _cleanupScroll2, null);
    __privateGet(this, _el4)?.remove();
    __privateSet(this, _el4, null);
    __privateSet(this, _question, null);
    __privateSet(this, _state2, null);
    __privateSet(this, _expanded, false);
  }
  collapse() {
    if (!__privateGet(this, _expanded)) return;
    __privateSet(this, _expanded, false);
    __privateGet(this, _el4)?.classList.remove("is-expanded");
    const more = __privateGet(this, _el4)?.querySelector(".qa-pop__more");
    if (more) more.textContent = "\u5C55\u5F00";
    this.reposition();
  }
  reposition() {
    if (!__privateGet(this, _el4) || !__privateGet(this, _question)) return;
    const width = __privateGet(this, _el4).offsetWidth || (__privateGet(this, _expanded) ? 380 : 268);
    const height = __privateGet(this, _el4).offsetHeight || 150;
    if (__privateGet(this, _manual)) {
      const left2 = Math.max(8, Math.min(__privateGet(this, _manual).left, window.innerWidth - width - 8));
      const top2 = Math.max(8, Math.min(__privateGet(this, _manual).top, window.innerHeight - height - 8));
      __privateGet(this, _el4).style.left = `${left2}px`;
      __privateGet(this, _el4).style.top = `${top2}px`;
      return;
    }
    const chatRect = __privateGet(this, _chat).getBoundingClientRect();
    const anchor = __privateGet(this, _chat).querySelector(
      `[data-message-id="${__privateGet(this, _question).anchor.messageId}"]`
    );
    let left = chatRect.right - 190 - width - 10;
    left = Math.max(chatRect.left + 12, Math.min(left, window.innerWidth - width - 12));
    const anchorTop = anchor ? anchor.getBoundingClientRect().top : chatRect.top + 40;
    let top = anchorTop - 8;
    top = Math.max(chatRect.top + 12, Math.min(top, chatRect.bottom - height - 12));
    __privateGet(this, _el4).style.left = `${left}px`;
    __privateGet(this, _el4).style.top = `${top}px`;
  }
};
_root2 = new WeakMap();
_chat = new WeakMap();
_callbacks = new WeakMap();
_el4 = new WeakMap();
_question = new WeakMap();
_state2 = new WeakMap();
_expanded = new WeakMap();
_cleanupScroll2 = new WeakMap();
_manual = new WeakMap();
_ExplainPopover_instances = new WeakSet();
render_fn = function() {
  const question = __privateGet(this, _question);
  const state = __privateGet(this, _state2);
  if (!question || !state) return;
  this.hide();
  __privateSet(this, _question, question);
  __privateSet(this, _state2, state);
  const el = document.createElement("div");
  el.className = "qa-pop";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", `Q${question.index} \u89E3\u91CA`);
  const long = (question.explanation ?? "").length > 90;
  const recorded = state.recordEnabled && question.archived;
  const thread = (question.followUps ?? []).map(
    (item) => `<div class="qa-pop__qa"><p class="qa-pop__q">${escapeHtml3(
      item.question
    )}</p><p class="qa-pop__a">${escapeHtml3(item.answer)}</p></div>`
  ).join("");
  el.innerHTML = `
      <div class="qa-pop__head">
        <span class="qa-pop__kind">${KIND_LABEL4[question.kind]}</span>
        <button class="qa-pop__archive" type="button">\u6863\u6848 ${state.archiveCount}</button>
        <button class="qa-pop__close" type="button" aria-label="\u6536\u8D77\u4E3A\u53F3\u4FA7\u6807\u8BB0">\xD7</button>
      </div>
      <p class="qa-pop__body">${escapeHtml3(question.explanation ?? "")}</p>
      ${long ? '<button class="qa-pop__more" type="button">\u5C55\u5F00</button>' : ""}
      ${thread ? `<div class="qa-pop__thread">${thread}</div>` : ""}
      <div class="qa-pop__foot">
        <button class="qa-pop__follow" type="button">\u8FFD\u95EE ${question.followUpCount}/${state.followUpLimit}</button>
        <span class="qa-pop__dot${recorded ? " is-on" : ""}" title="${state.recordEnabled ? recorded ? "\u5DF2\u8BB0\u5165\u6863\u6848" : "\u672A\u8BB0\u5165\u6863\u6848" : "\u8BB0\u5F55\u5DF2\u5173\u95ED"}"></span>
      </div>
    `;
  el.querySelector(".qa-pop__close")?.addEventListener("click", () => {
    __privateGet(this, _callbacks).onClose(question.id);
    this.hide();
  });
  el.querySelector(".qa-pop__archive")?.addEventListener("click", (event) => {
    const anchor = event.currentTarget.getBoundingClientRect();
    __privateGet(this, _callbacks).onArchive(anchor);
  });
  el.querySelector(".qa-pop__more")?.addEventListener("click", () => {
    __privateSet(this, _expanded, !__privateGet(this, _expanded));
    el.classList.toggle("is-expanded", __privateGet(this, _expanded));
    const more = el.querySelector(".qa-pop__more");
    if (more) more.textContent = __privateGet(this, _expanded) ? "\u6536\u8D77" : "\u5C55\u5F00";
    this.reposition();
  });
  const follow = el.querySelector(".qa-pop__follow");
  if (follow && question.followUpCount >= state.followUpLimit) {
    follow.disabled = true;
  }
  follow?.addEventListener("click", () => {
    const current = __privateGet(this, _question);
    const currentState = __privateGet(this, _state2);
    if (!current || !currentState || !follow || follow.disabled) return;
    const form = document.createElement("form");
    form.className = "qa-pop__ask";
    form.innerHTML = '<input class="qa-pop__input" type="text" maxlength="200" placeholder="\u8F93\u5165\u8FFD\u95EE\u2026" /><button class="qa-pop__send" type="submit">\u53D1\u9001</button>';
    follow.replaceWith(form);
    const input = form.querySelector(".qa-pop__input");
    const send = form.querySelector(".qa-pop__send");
    input?.focus();
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const text = input?.value.trim() ?? "";
      if (!text || !send || !input) return;
      input.disabled = true;
      send.disabled = true;
      send.textContent = "\u56DE\u7B54\u4E2D\u2026";
      try {
        const { answer, count } = await __privateGet(this, _callbacks).onFollowUp(current.id, text);
        const updated = {
          ...current,
          followUpCount: count,
          followUps: [...current.followUps ?? [], { question: text, answer }]
        };
        if (!__privateGet(this, _el4)) return;
        const expanded = __privateGet(this, _expanded);
        this.show(updated, currentState);
        if (expanded) {
          __privateSet(this, _expanded, true);
          __privateGet(this, _el4)?.classList.add("is-expanded");
          const more = __privateGet(this, _el4)?.querySelector(".qa-pop__more");
          if (more) more.textContent = "\u6536\u8D77";
          this.reposition();
        }
      } catch (error) {
        send.textContent = "\u91CD\u8BD5";
        send.disabled = false;
        input.disabled = false;
        form.title = error?.message ?? "\u8FFD\u95EE\u5931\u8D25";
      }
    });
  });
  const body = el.querySelector(".qa-pop__body");
  if (body) __privateSet(this, _cleanupScroll2, guardScrollLayer(body));
  __privateMethod(this, _ExplainPopover_instances, attachDrag_fn).call(this, el);
  __privateGet(this, _root2).appendChild(el);
  __privateSet(this, _el4, el);
};
/** 标题栏拖动移动弹窗；位置交给用户，双击标题栏复位到锚点 */
attachDrag_fn = function(el) {
  const head = el.querySelector(".qa-pop__head");
  if (!head) return;
  head.style.cursor = "move";
  head.title = "\u62D6\u52A8\u79FB\u52A8\u4F4D\u7F6E\uFF0C\u53CC\u51FB\u590D\u4F4D";
  head.addEventListener("mousedown", (event) => {
    if (event.target.closest("button")) return;
    const rect = el.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const baseLeft = rect.left;
    const baseTop = rect.top;
    event.preventDefault();
    const onMove = (move) => {
      const left = Math.max(
        8,
        Math.min(baseLeft + move.clientX - startX, window.innerWidth - el.offsetWidth - 8)
      );
      const top = Math.max(
        8,
        Math.min(baseTop + move.clientY - startY, window.innerHeight - el.offsetHeight - 8)
      );
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      __privateSet(this, _manual, { left, top });
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });
  head.addEventListener("dblclick", () => {
    __privateSet(this, _manual, null);
    this.reposition();
  });
};

// lib/core/markers.js
var FADE_DISTANCE = 48;
var FADE_TRAVEL = 8;
var MIN_MARKER_GAP = 24;
function groupQuestionsForRail(questions) {
  const ordered = [...questions].sort((a, b) => a.index - b.index);
  const byMessage = /* @__PURE__ */ new Map();
  for (const question of ordered) {
    const existing = byMessage.get(question.anchor.messageId);
    if (!existing) {
      byMessage.set(question.anchor.messageId, {
        messageId: question.anchor.messageId,
        questionIds: [question.id],
        indices: [question.index],
        label: `Q${question.index}`,
        summary: question.summary,
        count: 1,
        kind: question.kind
      });
      continue;
    }
    existing.questionIds.push(question.id);
    existing.indices.push(question.index);
    existing.label = `Q${existing.indices.join("\xB7")}`;
    existing.count += 1;
  }
  return [...byMessage.values()];
}
function computeFade(distanceToEdge, fadeDistance = FADE_DISTANCE) {
  if (distanceToEdge < 0) {
    return { opacity: 0, translateY: 0, visible: false };
  }
  if (distanceToEdge >= fadeDistance) {
    return { opacity: 1, translateY: 0, visible: true };
  }
  const t = distanceToEdge / fadeDistance;
  return { opacity: t, translateY: (1 - t) * FADE_TRAVEL, visible: true };
}
function resolveMarkerTops(desiredTops, minGap = MIN_MARKER_GAP) {
  const resolved = [];
  desiredTops.forEach((top, i) => {
    const previous = resolved[i - 1];
    resolved.push(previous === void 0 ? top : Math.max(top, previous + minGap));
  });
  return resolved;
}
function sliderValueFromRatio(ratio, count) {
  if (count <= 0) return -1;
  const clamped = Math.min(1, Math.max(0, ratio));
  return Math.min(count - 1, Math.round(clamped * (count - 1)));
}

// lib/ui/rail.js
var HEAD = 44;
var FOOT = 16;
var MARKER_HEIGHT = 26;
var THUMB_HEIGHT = 28;
function escapeHtml4(value) {
  return value.replace(
    /[&<>"]/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch
  );
}
var _chat2, _root3, _markersEl, _allButton, _countEl, _slider, _thumb, _hintEl, _callbacks2, _nodes, _questions, _frame, _dragging, _schedule, _QuestionRail_instances, refresh_fn, updateSlider_fn, ratioFromEvent_fn, setScrollRatio_fn, scrollToQuestion_fn, currentIndex_fn, _onPointerDown, _onPointerMove, _onPointerUp, _onKeyDown;
var QuestionRail = class {
  constructor(host, chat, callbacks) {
    __privateAdd(this, _QuestionRail_instances);
    __privateAdd(this, _chat2);
    __privateAdd(this, _root3);
    __privateAdd(this, _markersEl);
    __privateAdd(this, _allButton);
    __privateAdd(this, _countEl);
    __privateAdd(this, _slider);
    __privateAdd(this, _thumb);
    __privateAdd(this, _hintEl);
    __privateAdd(this, _callbacks2);
    __privateAdd(this, _nodes, []);
    __privateAdd(this, _questions, []);
    __privateAdd(this, _frame, 0);
    __privateAdd(this, _dragging, false);
    __privateAdd(this, _schedule, () => {
      if (__privateGet(this, _frame)) return;
      __privateSet(this, _frame, requestAnimationFrame(() => {
        __privateSet(this, _frame, 0);
        __privateMethod(this, _QuestionRail_instances, refresh_fn).call(this);
      }));
    });
    __privateAdd(this, _onPointerDown, (event) => {
      if (__privateGet(this, _questions).length === 0) return;
      __privateSet(this, _dragging, true);
      __privateGet(this, _slider).setPointerCapture(event.pointerId);
      __privateGet(this, _slider).classList.add("is-active");
      __privateMethod(this, _QuestionRail_instances, setScrollRatio_fn).call(this, __privateMethod(this, _QuestionRail_instances, ratioFromEvent_fn).call(this, event));
      event.preventDefault();
    });
    __privateAdd(this, _onPointerMove, (event) => {
      if (!__privateGet(this, _dragging)) return;
      __privateMethod(this, _QuestionRail_instances, setScrollRatio_fn).call(this, __privateMethod(this, _QuestionRail_instances, ratioFromEvent_fn).call(this, event));
    });
    __privateAdd(this, _onPointerUp, () => {
      if (!__privateGet(this, _dragging)) return;
      __privateSet(this, _dragging, false);
      __privateGet(this, _slider).classList.remove("is-active");
      __privateMethod(this, _QuestionRail_instances, scrollToQuestion_fn).call(this, __privateMethod(this, _QuestionRail_instances, currentIndex_fn).call(this), false);
    });
    __privateAdd(this, _onKeyDown, (event) => {
      const total = __privateGet(this, _questions).length;
      if (total === 0) return;
      const current = __privateMethod(this, _QuestionRail_instances, currentIndex_fn).call(this);
      let next = current;
      if (event.key === "ArrowDown") next = Math.min(total - 1, current + 1);
      else if (event.key === "ArrowUp") next = Math.max(0, current - 1);
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = total - 1;
      else return;
      event.preventDefault();
      __privateMethod(this, _QuestionRail_instances, scrollToQuestion_fn).call(this, next, false);
    });
    __privateSet(this, _chat2, chat);
    __privateSet(this, _root3, host);
    __privateSet(this, _callbacks2, callbacks);
    host.innerHTML = `
      <div class="qa-rail__top">
        <button class="qa-rail__all" type="button"><span class="qa-rail__all-label">Q \u5168\u90E8 </span><span class="qa-rail__all-n">0</span></button>
        <span class="qa-rail__count">0/0</span>
      </div>
      <div class="qa-rail__markers"></div>
      <div class="qa-slider" role="slider" tabindex="0"
           aria-orientation="vertical" aria-label="\u95EE\u9898\u5FEB\u901F\u68C0\u7D22"
           aria-valuemin="0" aria-valuemax="0" aria-valuenow="0">
        <span class="qa-slider__track"></span>
        <span class="qa-slider__thumb"><span class="qa-slider__hint"></span></span>
      </div>
    `;
    __privateSet(this, _markersEl, host.querySelector(".qa-rail__markers"));
    __privateSet(this, _allButton, host.querySelector(".qa-rail__all"));
    __privateSet(this, _countEl, host.querySelector(".qa-rail__count"));
    __privateSet(this, _slider, host.querySelector(".qa-slider"));
    __privateSet(this, _thumb, host.querySelector(".qa-slider__thumb"));
    __privateSet(this, _hintEl, host.querySelector(".qa-slider__hint"));
    __privateGet(this, _allButton).addEventListener("click", () => __privateGet(this, _callbacks2).onOpenAll());
    __privateGet(this, _slider).addEventListener("pointerdown", __privateGet(this, _onPointerDown));
    __privateGet(this, _slider).addEventListener("pointermove", __privateGet(this, _onPointerMove));
    __privateGet(this, _slider).addEventListener("pointerup", __privateGet(this, _onPointerUp));
    __privateGet(this, _slider).addEventListener("pointercancel", __privateGet(this, _onPointerUp));
    __privateGet(this, _slider).addEventListener("keydown", __privateGet(this, _onKeyDown));
    __privateGet(this, _chat2).addEventListener("scroll", __privateGet(this, _schedule), { passive: true });
    window.addEventListener("resize", __privateGet(this, _schedule));
    __privateGet(this, _schedule).call(this);
  }
  setQuestions(questions) {
    __privateSet(this, _questions, [...questions].sort((a, b) => a.index - b.index));
    __privateGet(this, _markersEl).replaceChildren();
    __privateSet(this, _nodes, groupQuestionsForRail(__privateGet(this, _questions)).map((marker) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "qa-marker";
      el.dataset.messageId = marker.messageId;
      el.title = `${marker.label} \xB7 ${marker.summary}`;
      el.innerHTML = `<span class="qa-marker__q">${escapeHtml4(marker.label)}</span><span class="qa-marker__s">${escapeHtml4(marker.summary)}</span>`;
      el.addEventListener("click", () => __privateGet(this, _callbacks2).onSelect(marker.questionIds[0]));
      __privateGet(this, _markersEl).appendChild(el);
      return { marker, el };
    }));
    const allCount = __privateGet(this, _allButton).querySelector(".qa-rail__all-n");
    if (allCount) allCount.textContent = String(__privateGet(this, _questions).length);
    __privateGet(this, _slider).setAttribute(
      "aria-valuemax",
      String(Math.max(0, __privateGet(this, _questions).length - 1))
    );
    __privateGet(this, _schedule).call(this);
  }
  destroy() {
    __privateGet(this, _chat2).removeEventListener("scroll", __privateGet(this, _schedule));
    window.removeEventListener("resize", __privateGet(this, _schedule));
    cancelAnimationFrame(__privateGet(this, _frame));
  }
};
_chat2 = new WeakMap();
_root3 = new WeakMap();
_markersEl = new WeakMap();
_allButton = new WeakMap();
_countEl = new WeakMap();
_slider = new WeakMap();
_thumb = new WeakMap();
_hintEl = new WeakMap();
_callbacks2 = new WeakMap();
_nodes = new WeakMap();
_questions = new WeakMap();
_frame = new WeakMap();
_dragging = new WeakMap();
_schedule = new WeakMap();
_QuestionRail_instances = new WeakSet();
refresh_fn = function() {
  const rootRect = __privateGet(this, _root3).getBoundingClientRect();
  if (!rootRect.height) return;
  const positioned = __privateGet(this, _nodes).map((node) => {
    const message = __privateGet(this, _chat2).querySelector(
      `[data-message-id="${node.marker.messageId}"]`
    );
    if (!message) return null;
    const rect = message.getBoundingClientRect();
    const desired = rect.top - rootRect.top + Math.min(rect.height / 2, 40) - MARKER_HEIGHT / 2;
    return { node, desired };
  }).filter((item) => item !== null).sort((a, b) => a.desired - b.desired);
  const tops = resolveMarkerTops(
    positioned.map((item) => Math.max(HEAD, item.desired)),
    MARKER_HEIGHT + 2
  );
  positioned.forEach((item, index) => {
    const top = tops[index];
    const bottomEdge = rootRect.height - FOOT - MARKER_HEIGHT;
    const distance = Math.min(top - HEAD, bottomEdge - top);
    const fade = computeFade(distance);
    const el = item.node.el;
    if (!fade.visible || top < HEAD - MARKER_HEIGHT || top > bottomEdge + MARKER_HEIGHT) {
      el.style.display = "none";
      return;
    }
    const towardTop = top - HEAD <= bottomEdge - top;
    el.style.display = "block";
    el.style.opacity = fade.opacity.toFixed(3);
    el.style.transform = `translateY(${(top + (towardTop ? -1 : 1) * fade.translateY).toFixed(1)}px)`;
  });
  __privateMethod(this, _QuestionRail_instances, updateSlider_fn).call(this, rootRect.height);
};
updateSlider_fn = function(height) {
  const maxScroll = __privateGet(this, _chat2).scrollHeight - __privateGet(this, _chat2).clientHeight;
  const ratio = maxScroll > 0 ? __privateGet(this, _chat2).scrollTop / maxScroll : 0;
  const travel = Math.max(0, height - HEAD - FOOT - THUMB_HEIGHT);
  __privateGet(this, _thumb).style.transform = `translateY(${(HEAD + ratio * travel).toFixed(1)}px)`;
  const total = __privateGet(this, _questions).length;
  const current = total === 0 ? 0 : sliderValueFromRatio(ratio, total) + 1;
  __privateGet(this, _countEl).textContent = `${current}/${total}`;
  __privateGet(this, _slider).setAttribute("aria-valuenow", String(Math.max(0, current - 1)));
  __privateGet(this, _slider).setAttribute("aria-valuetext", `${current}/${total}`);
  if (__privateGet(this, _dragging) && total > 0) {
    const question = __privateGet(this, _questions)[current - 1];
    __privateGet(this, _hintEl).textContent = question ? `Q${question.index} \xB7 ${question.summary}` : "";
  }
};
ratioFromEvent_fn = function(event) {
  const rect = __privateGet(this, _slider).getBoundingClientRect();
  const travel = Math.max(1, rect.height - HEAD - FOOT - THUMB_HEIGHT);
  return Math.min(1, Math.max(0, (event.clientY - rect.top - HEAD) / travel));
};
setScrollRatio_fn = function(ratio) {
  const maxScroll = __privateGet(this, _chat2).scrollHeight - __privateGet(this, _chat2).clientHeight;
  __privateGet(this, _chat2).scrollTop = Math.max(0, ratio) * Math.max(0, maxScroll);
};
scrollToQuestion_fn = function(index, smooth) {
  const question = __privateGet(this, _questions)[index];
  if (!question) return;
  const message = __privateGet(this, _chat2).querySelector(
    `[data-message-id="${question.anchor.messageId}"]`
  );
  if (!message) return;
  const chatRect = __privateGet(this, _chat2).getBoundingClientRect();
  const top = message.getBoundingClientRect().top - chatRect.top + __privateGet(this, _chat2).scrollTop - 100;
  __privateGet(this, _chat2).scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
};
currentIndex_fn = function() {
  const total = __privateGet(this, _questions).length;
  if (total === 0) return 0;
  const maxScroll = __privateGet(this, _chat2).scrollHeight - __privateGet(this, _chat2).clientHeight;
  const ratio = maxScroll > 0 ? __privateGet(this, _chat2).scrollTop / maxScroll : 0;
  return sliderValueFromRatio(ratio, total);
};
_onPointerDown = new WeakMap();
_onPointerMove = new WeakMap();
_onPointerUp = new WeakMap();
_onKeyDown = new WeakMap();

// lib/ui/app.js
function createStudyUi(options) {
  const { archive, sessionId, chat, railHost } = options;
  const popoverRoot = document.createElement("div");
  const panelRoot = document.createElement("div");
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "qa-trigger";
  trigger.textContent = "\u89E3\u91CA\u8FD9\u6BB5";
  trigger.hidden = true;
  document.body.append(popoverRoot, panelRoot, trigger);
  let pending = null;
  let alignFrame = 0;
  const chipRoot = document.createElement("div");
  chipRoot.className = "qa-chip-layer";
  document.body.appendChild(chipRoot);
  const chips = /* @__PURE__ */ new Map();
  const panel = new ArchivePanel(panelRoot, () => {
  });
  const popover = new ExplainPopover(popoverRoot, chat, {
    onArchive: (anchor) => openPanel(anchor),
    onFollowUp: async (questionId, text) => {
      const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
      if (!question) throw new Error("\u95EE\u9898\u4E0D\u5B58\u5728");
      const result = await options.explain({
        text: question.anchor.quotedText,
        messageId: question.anchor.messageId,
        rangeStart: question.anchor.rangeStart,
        context: question.explanation,
        question: text
      });
      const updated = await archive.appendFollowUp(questionId, text, result.explanation);
      return { answer: result.explanation, count: updated.followUpCount };
    },
    onClose: (questionId) => showChip(questionId)
  });
  const rail = new QuestionRail(railHost, chat, {
    onSelect: (questionId) => openQuestion(questionId),
    onOpenAll: () => {
      const all = railHost.querySelector(".qa-rail__all");
      if (all) openPanel(all.getBoundingClientRect());
    }
  });
  railHost.style.display = "none";
  function openQuestion(questionId) {
    hideChip(questionId);
    const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
    if (!question) return;
    popover.show(question, {
      archiveCount: archive.listArchives(sessionId).length,
      recordEnabled: archive.settings.recordEnabled,
      followUpLimit: archive.settings.followUpLimit
    });
  }
  function openPanel(anchor) {
    panel.open(anchor, archive.listArchives(sessionId), archive.state.topics, {
      onOpen: openArchiveEntry,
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
        refresh();
        openPanel(anchor);
      }
    });
  }
  const onOpenEntry = (event) => {
    const entry = event.detail?.entry;
    if (entry) openArchiveEntry(entry);
  };
  function openArchiveEntry(entry) {
    panel.close();
    const source = entry.sourceQuestionId ? archive.listQuestions(sessionId).find((item) => item.id === entry.sourceQuestionId) : void 0;
    if (source) {
      openQuestion(source.id);
      return;
    }
    const readonly = {
      id: entry.id,
      sessionId,
      index: 0,
      anchor: { messageId: "", rangeStart: 0, rangeEnd: 0, quotedText: "" },
      summary: entry.title,
      body: entry.title,
      kind: entry.kind,
      status: "shown",
      isFollowUp: false,
      followUpCount: 0,
      archived: true,
      archiveId: entry.id,
      explanation: entry.content,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt
    };
    popover.show(readonly, {
      archiveCount: archive.listArchives(sessionId).length,
      recordEnabled: archive.settings.recordEnabled,
      followUpLimit: 0
    });
  }
  function refresh() {
    const questions = archive.listQuestions(sessionId);
    rail.setQuestions(questions);
    for (const question of questions) showChip(question.id);
    for (const id of [...chips.keys()]) {
      if (!questions.some((question) => question.id === id)) hideChip(id);
    }
  }
  function hideTrigger() {
    pending = null;
    trigger.hidden = true;
    stopAlign();
  }
  const findSurface = () => {
    const el = document.querySelector("[data-text-interaction-surface]");
    if (!el || el.getAttribute("aria-hidden") === "true") return null;
    const rect = el.getBoundingClientRect();
    return rect.width >= 2 && rect.height >= 2 ? el : null;
  };
  const defaultTriggerPos = (rect) => {
    trigger.style.left = `${Math.min(
      Math.max(8, rect.left + rect.width / 2 - 40),
      window.innerWidth - 100
    )}px`;
    trigger.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 44)}px`;
  };
  const alignTrigger = () => {
    if (trigger.hidden) return;
    const surface = findSurface();
    if (surface) {
      const s = surface.getBoundingClientRect();
      const w = trigger.offsetWidth || 88;
      const h = trigger.offsetHeight || 26;
      let left = s.left - w - 8;
      if (left < 8) left = s.right + 8;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      const top = Math.max(8, Math.min(s.top + (s.height - h) / 2, window.innerHeight - h - 8));
      trigger.style.left = `${left}px`;
      trigger.style.top = `${top}px`;
    }
    alignFrame = requestAnimationFrame(alignTrigger);
  };
  function startAlign() {
    cancelAnimationFrame(alignFrame);
    alignFrame = requestAnimationFrame(alignTrigger);
  }
  function stopAlign() {
    cancelAnimationFrame(alignFrame);
    alignFrame = 0;
  }
  function locateRange(root, start, end) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let pos = 0;
    let startNode = null;
    let startOff = 0;
    let endNode = null;
    let endOff = 0;
    let node;
    while (node = walker.nextNode()) {
      const text = node;
      const len = text.data.length;
      if (!startNode && pos + len > start) {
        startNode = text;
        startOff = start - pos;
      }
      if (pos + len >= end) {
        endNode = text;
        endOff = end - pos;
        break;
      }
      pos += len;
    }
    if (!startNode || !endNode) return null;
    const range = document.createRange();
    try {
      range.setStart(startNode, Math.max(0, Math.min(startOff, startNode.data.length)));
      range.setEnd(endNode, Math.max(0, Math.min(endOff, endNode.data.length)));
    } catch {
      return null;
    }
    const rect = range.getBoundingClientRect();
    return rect.width || rect.height ? rect : null;
  }
  function messageScopeFor(anchor, quote) {
    let current = anchor.parentElement;
    while (current && current !== chat) {
      const rect = current.getBoundingClientRect();
      if (rect.height > 40 && rect.width > 80 && (current.textContent ?? "").includes(quote)) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }
  function nearestQuoteIndex(full, quote, preferred) {
    let idx = full.indexOf(quote);
    if (idx < 0) return -1;
    let best = idx;
    let bestDist = Math.abs(idx - preferred);
    while (true) {
      idx = full.indexOf(quote, idx + 1);
      if (idx < 0) break;
      const dist = Math.abs(idx - preferred);
      if (dist < bestDist) {
        best = idx;
        bestDist = dist;
      }
    }
    return best;
  }
  function rectForQuestion(question) {
    const quote = question.anchor.quotedText;
    if (!quote) return null;
    const anchor = chat.querySelector(
      `.qa-anchor[data-message-id="${question.anchor.messageId}"]`
    );
    const scope = anchor ? messageScopeFor(anchor, quote) ?? chat : chat;
    const full = scope.textContent ?? "";
    const index = nearestQuoteIndex(full, quote, question.anchor.rangeStart);
    if (index < 0) return null;
    return locateRange(scope, index, index + quote.length);
  }
  function positionChip(el, rect) {
    const w = el.offsetWidth || 30;
    const h = el.offsetHeight || 22;
    const left = Math.max(4, Math.min(rect.left - w - 6, window.innerWidth - w - 4));
    const top = Math.max(
      8,
      Math.min(rect.top + rect.height / 2 - h / 2, window.innerHeight - h - 8)
    );
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }
  function composerRect() {
    const editable = Array.from(
      document.querySelectorAll('[contenteditable="true"]')
    ).find((el) => el.getBoundingClientRect().height > 0);
    if (!editable) return null;
    let node = editable;
    let best = editable;
    while (node) {
      const r = node.getBoundingClientRect();
      if (r.height > 400) break;
      if (r.width >= window.innerWidth * 0.5 && r.height >= 40) best = node;
      node = node.parentElement;
    }
    return best.getBoundingClientRect();
  }
  function placeChip(el, rect, box) {
    positionChip(el, rect);
    const chip = el.getBoundingClientRect();
    const boundary = box ? box.top : chat.getBoundingClientRect().bottom;
    el.style.display = chip.bottom > boundary - 8 ? "none" : "block";
  }
  function updateChips() {
    const questions = archive.listQuestions(sessionId);
    const box = composerRect();
    for (const [id, el] of [...chips]) {
      const question = questions.find((item) => item.id === id);
      const rect = question ? rectForQuestion(question) : null;
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
        el.style.display = "none";
        continue;
      }
      placeChip(el, rect, box);
    }
  }
  let chipFrame = 0;
  function scheduleChips() {
    if (chipFrame) return;
    chipFrame = requestAnimationFrame(() => {
      chipFrame = 0;
      updateChips();
    });
  }
  function showChip(questionId) {
    if (chips.has(questionId)) return;
    const question = archive.listQuestions(sessionId).find((item) => item.id === questionId);
    if (!question) return;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "qa-chip-anchor";
    el.textContent = `Q${question.index}`;
    el.title = question.summary;
    el.addEventListener("click", () => openQuestion(questionId));
    chipRoot.appendChild(el);
    chips.set(questionId, el);
    const rect = rectForQuestion(question);
    if (rect && rect.bottom >= 0 && rect.top <= window.innerHeight) placeChip(el, rect, composerRect());
    else el.style.display = "none";
  }
  function hideChip(questionId) {
    const el = chips.get(questionId);
    if (!el) return;
    el.remove();
    chips.delete(questionId);
  }
  const findAnchoredMessage = (element) => {
    let current = element;
    while (current && current !== chat) {
      if (current.querySelector(".qa-anchor[data-message-id]")) return current;
      current = current.parentElement;
    }
    return null;
  };
  const onMouseUp = () => {
    window.setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        hideTrigger();
        return;
      }
      const text = selection.toString().trim();
      if (!text) {
        hideTrigger();
        return;
      }
      const range = selection.getRangeAt(0);
      const node = range.commonAncestorContainer;
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      const message = element?.closest(".msg") ?? findAnchoredMessage(element);
      const messageId = message?.dataset.messageId ?? message?.querySelector(".qa-anchor[data-message-id]")?.dataset.messageId ?? "";
      if (!message || !chat.contains(message) || !messageId) {
        hideTrigger();
        return;
      }
      pending = {
        messageId,
        text,
        rangeStart: Math.max(0, (message.textContent ?? "").indexOf(text)),
        context: (message.textContent ?? "").trim().slice(0, 1500)
      };
      defaultTriggerPos(range.getBoundingClientRect());
      trigger.hidden = false;
      startAlign();
    }, 0);
  };
  const onMouseDown = () => {
    popover.hide();
    hideTrigger();
  };
  const onScroll = () => {
    hideTrigger();
    popover.reposition();
    scheduleChips();
  };
  const onKeyDown = (event) => {
    if (event.key !== "Escape") return;
    if (panel.isOpen) {
      panel.close();
      return;
    }
    if (popover.isExpanded) {
      popover.collapse();
      return;
    }
    if (popover.isOpen) {
      popover.hide();
      return;
    }
    hideTrigger();
  };
  const onTrigger = async () => {
    if (!pending) return;
    const { messageId, text, rangeStart, context } = pending;
    pending = null;
    trigger.disabled = true;
    trigger.textContent = "\u89E3\u91CA\u4E2D\u2026";
    let result;
    try {
      result = await options.explain({ text, messageId, rangeStart, context });
    } catch (error) {
      result = {
        explanation: `\u89E3\u91CA\u5931\u8D25\uFF1A${error?.message ?? "\u672A\u77E5\u9519\u8BEF"}`,
        kind: "term",
        summary: text.slice(0, 12)
      };
    }
    try {
      const question = await archive.addQuestion({
        sessionId,
        anchor: {
          messageId,
          rangeStart,
          rangeEnd: rangeStart + text.length,
          quotedText: text
        },
        body: result.question ?? `\u8FD9\u6BB5\u662F\u4EC0\u4E48\u610F\u601D\uFF1A${text}`,
        kind: result.kind ?? "term",
        summary: result.summary ?? text
      });
      await archive.recordAnswer(question.id, {
        explanation: result.explanation,
        kind: result.kind,
        summary: result.summary
      });
      await archive.setStatus(question.id, "collapsed");
      refresh();
      openQuestion(question.id);
    } catch {
      const now = Date.now();
      const draft = {
        id: `draft_${now}`,
        sessionId,
        index: archive.listQuestions(sessionId).length + 1,
        anchor: {
          messageId,
          rangeStart,
          rangeEnd: rangeStart + text.length,
          quotedText: text
        },
        summary: result.summary ?? text,
        body: result.question ?? `\u8FD9\u6BB5\u662F\u4EC0\u4E48\u610F\u601D\uFF1A${text}`,
        kind: result.kind ?? "term",
        status: "collapsed",
        isFollowUp: false,
        followUpCount: 0,
        archived: false,
        explanation: result.explanation,
        createdAt: now,
        updatedAt: now
      };
      popover.show(draft, {
        archiveCount: archive.listArchives(sessionId).length,
        recordEnabled: archive.settings.recordEnabled,
        followUpLimit: 0
      });
    } finally {
      trigger.disabled = false;
      trigger.textContent = "\u89E3\u91CA\u8FD9\u6BB5";
      trigger.hidden = true;
      stopAlign();
    }
  };
  chat.addEventListener("mouseup", onMouseUp);
  chat.addEventListener("mousedown", onMouseDown);
  chat.addEventListener("scroll", onScroll);
  trigger.addEventListener("click", onTrigger);
  document.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", scheduleChips);
  window.addEventListener("study-archive:open-entry", onOpenEntry);
  const chipResize = new ResizeObserver(scheduleChips);
  chipResize.observe(chat);
  refresh();
  return {
    rail,
    popover,
    panel,
    refresh,
    openQuestion,
    destroy() {
      chat.removeEventListener("mouseup", onMouseUp);
      chat.removeEventListener("mousedown", onMouseDown);
      chat.removeEventListener("scroll", onScroll);
      trigger.removeEventListener("click", onTrigger);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", scheduleChips);
      window.removeEventListener("study-archive:open-entry", onOpenEntry);
      stopAlign();
      chipResize.disconnect();
      cancelAnimationFrame(chipFrame);
      chips.clear();
      chipRoot.remove();
      rail.destroy();
      popover.hide();
      panel.close();
      popoverRoot.remove();
      panelRoot.remove();
      trigger.remove();
    }
  };
}

// lib/ui/styles.js
var STYLES = String.raw`:root {
  color-scheme: light;
  --bg: #f3f4f6;
  --surface: #ffffff;
  --surface-2: #f7f7f8;
  --text: #17181a;
  --muted: #6b7280;
  --border: rgba(17, 24, 39, 0.1);
  --brand: #0fdc78;
  --brand-ink: #004d26;
  --brand-soft: #e5fff2;
  --radius: 10px;
  --radius-lg: 16px;
  --shadow: 0 12px 32px -12px rgba(16, 24, 40, 0.28);
}

* {
  box-sizing: border-box;
}

html,
body {
  height: 100%;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 400 14px/20px "PingFang SC", "SF Pro Text", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

button {
  font: inherit;
  color: inherit;
}

.app {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 20px 32px;
}

.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 16px;
}

h1 {
  margin: 0 0 4px;
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
}

.topbar p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 20px;
}

.switch {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--muted);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.switch input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.switch__track {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--border);
  transition: background 0.15s;
}

.switch__track::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: transform 0.15s;
}

.switch input:checked + .switch__track {
  background: var(--brand);
}

.switch input:checked + .switch__track::after {
  transform: translateX(16px);
}

.stage {
  position: relative;
  display: flex;
  height: min(680px, calc(100vh - 150px));
  min-height: 480px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.chat {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 20px 190px 80px 24px;
  scrollbar-width: none;
}

.chat::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.msg {
  display: flex;
  max-width: 640px;
  margin-bottom: 14px;
}

.msg--user {
  margin-left: auto;
  justify-content: flex-end;
}

.msg .bubble {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 14px;
  line-height: 22px;
}

.msg--user .bubble {
  background: var(--brand-soft);
  border-color: transparent;
  color: var(--brand-ink);
}

.qa-hl {
  padding: 0 3px;
  border-radius: 6px;
  background: var(--brand-soft);
  color: var(--brand-ink);
  box-shadow: inset 0 -1px 0 var(--brand);
}

/* 问题区 */

.qa-rail {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 172px;
  pointer-events: none;
}

.qa-rail__top {
  position: absolute;
  top: 10px;
  right: 18px;
  left: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  pointer-events: auto;
}

.qa-rail__all {
  padding: 2px 8px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
}

.qa-rail__all:hover {
  border-color: var(--brand);
  color: var(--brand-ink);
}

.qa-rail__count {
  font-size: 11px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.qa-rail__markers {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.qa-marker {
  position: absolute;
  top: 0;
  right: 18px;
  left: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 8px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12px;
  line-height: 18px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  pointer-events: auto;
  will-change: transform, opacity;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}

.qa-marker:hover {
  border-color: var(--brand);
  background: var(--brand-soft);
  color: var(--brand-ink);
}

.qa-marker__q {
  flex: none;
  font-weight: 600;
  color: var(--text);
}

.qa-marker:hover .qa-marker__q {
  color: var(--brand-ink);
}

.qa-marker__s {
  overflow: hidden;
  text-overflow: ellipsis;
}

.qa-marker__s::before {
  content: "·";
  margin-right: 4px;
  color: var(--muted);
}

/* 滑块 */

.qa-slider {
  position: absolute;
  top: 0;
  right: 4px;
  bottom: 0;
  width: 12px;
  outline: none;
  cursor: ns-resize;
  touch-action: none;
  pointer-events: auto;
}

.qa-slider__track {
  position: absolute;
  top: 44px;
  bottom: 16px;
  left: 4px;
  width: 4px;
  border-radius: 999px;
  background: var(--border);
}

.qa-slider__thumb {
  position: absolute;
  top: 0;
  left: 1px;
  width: 10px;
  height: 28px;
  border-radius: 999px;
  background: var(--brand);
  box-shadow: 0 0 0 3px rgba(15, 220, 120, 0.16);
}

.qa-slider__hint {
  position: absolute;
  top: 50%;
  right: 18px;
  padding: 3px 7px;
  border-radius: 7px;
  background: var(--text);
  color: #fff;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%);
  transition: opacity 0.12s;
}

.qa-slider.is-active .qa-slider__hint,
.qa-slider:focus-visible .qa-slider__hint {
  opacity: 1;
}

.qa-slider:focus-visible .qa-slider__thumb {
  box-shadow: 0 0 0 4px rgba(15, 220, 120, 0.28);
}

/* 解释弹窗 */

.qa-pop {
  position: fixed;
  z-index: 50;
  width: 268px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.qa-pop.is-expanded {
  width: 380px;
}

.qa-pop__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  user-select: none;
}

.qa-pop__kind {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-ink);
  font-size: 11px;
  font-weight: 500;
}

.qa-pop__archive {
  margin-left: auto;
  padding: 1px 8px;
  border: 1px solid var(--brand);
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-ink);
  font-size: 11px;
  cursor: pointer;
}

.qa-pop__close {
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.qa-pop__close:hover {
  color: var(--text);
}

.qa-pop__body {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--text);
  font-size: 13px;
  line-height: 21px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}

.qa-pop.is-expanded .qa-pop__body {
  display: block;
  max-height: 220px;
  padding-right: 4px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.qa-pop__more {
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--brand-ink);
  font-size: 12px;
  cursor: pointer;
}

.qa-pop__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.qa-pop__follow {
  padding: 2px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  font-size: 12px;
  cursor: pointer;
}

.qa-pop__follow:disabled {
  color: var(--muted);
  cursor: default;
  opacity: 0.7;
}

.qa-pop__thread {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}

.qa-pop__qa {
  margin: 0;
}

.qa-pop__q {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.qa-pop__q::before {
  content: '追问：';
}

.qa-pop__a {
  margin: 3px 0 0;
  font-size: 13px;
  line-height: 1.6;
}

.qa-pop__ask {
  display: flex;
  flex: 1;
  gap: 6px;
}

.qa-pop__input {
  flex: 1;
  min-width: 0;
  padding: 3px 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: inherit;
  font-size: 12px;
}

.qa-pop__send {
  padding: 2px 10px;
  border: 0;
  border-radius: 999px;
  background: var(--brand);
  color: var(--brand-ink);
  font-size: 12px;
  cursor: pointer;
}

.qa-pop__dot {
  width: 8px;
  height: 8px;
  margin-left: auto;
  border: 1px solid var(--muted);
  border-radius: 50%;
}

.qa-pop__dot.is-on {
  border-color: var(--brand);
  background: var(--brand);
}

/* 档案面板 */

.qa-panel {
  position: fixed;
  z-index: 60;
  display: flex;
  flex-direction: column;
  width: 440px;
  max-width: calc(100vw - 24px);
  max-height: 440px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.qa-panel__head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 12px 8px;
}

.qa-panel__head strong {
  flex: none;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.qa-panel__n {
  flex: none;
  color: var(--muted);
  font-size: 11px;
  white-space: nowrap;
}

.qa-panel__review,
.qa-panel__backup,
.qa-panel__import,
.qa-panel__export {
  flex: none;
  padding: 1px 8px;
  white-space: nowrap;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--brand-ink);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}

.qa-panel__review {
  margin-left: auto;
}

.qa-panel__review:hover,
.qa-panel__backup:hover,
.qa-panel__import:hover,
.qa-panel__export:hover {
  background: var(--surface-2);
}

.qa-panel__exportbar {
  display: none;
  align-items: center;
  gap: 6px;
  margin: 0 12px 8px;
}

.qa-panel.is-select .qa-panel__exportbar {
  display: flex;
}

.qa-panel.is-select .qa-panel__export {
  display: none;
}

.qa-panel__sel-n {
  color: var(--muted);
  font-size: 11px;
}

.qa-panel__copy,
.qa-panel__download,
.qa-panel__cancel {
  padding: 2px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--fg);
  font-size: 11px;
  cursor: pointer;
}

.qa-panel__download {
  border-color: var(--brand);
  color: var(--brand-ink);
}

.qa-panel.is-select .qa-entry {
  padding-right: 28px;
}

.qa-entry__check {
  position: absolute;
  right: 8px;
  top: 50%;
  display: none;
  width: 14px;
  height: 14px;
  transform: translateY(-50%);
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface);
}

.qa-panel.is-select .qa-entry__check {
  display: block;
}

.qa-entry.is-checked .qa-entry__check {
  border-color: var(--brand);
  background: var(--brand);
}

.qa-panel__close {
  flex: none;
  margin-left: 6px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.qa-panel__search {
  margin: 0 12px 8px;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  outline: none;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 13px;
}

.qa-panel__search:focus {
  border-color: var(--brand);
}

.qa-panel__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 12px 8px;
}

.qa-chip {
  padding: 2px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
}

.qa-chip.is-on {
  border-color: var(--brand);
  background: var(--brand-soft);
  color: var(--brand-ink);
}

.qa-panel__group[hidden] {
  display: none;
}

.qa-panel__scroll {
  padding: 0 18px 10px 8px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
}

.qa-panel__scroll::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.qa-panel__minimap {
  position: absolute;
  top: 78px;
  right: 2px;
  bottom: 8px;
  width: 12px;
  cursor: ns-resize;
  touch-action: none;
  opacity: 0;
  pointer-events: none;
}

.qa-panel__minimap.is-scrollable {
  opacity: 1;
  pointer-events: auto;
}

.qa-panel__mini-track {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 4px;
  width: 4px;
  border-radius: 999px;
  background: var(--border);
}

.qa-panel__mini-thumb {
  position: absolute;
  top: 0;
  left: 1px;
  width: 10px;
  height: 28px;
  border-radius: 999px;
  background: var(--brand);
}

.qa-panel__group-name {
  padding: 8px 6px 4px;
  color: var(--muted);
  font-size: 11px;
}

.qa-entry {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.qa-entry:hover {
  border-color: var(--border);
  background: var(--surface-2);
}

.qa-entry[hidden] {
  display: none;
}

.qa-entry__title {
  color: var(--text);
  font-size: 13px;
}

.qa-entry__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.qa-entry__ops {
  display: flex;
  gap: 2px;
  flex: none;
  opacity: 0;
  transition: opacity 0.12s;
}

.qa-entry:hover .qa-entry__ops {
  opacity: 1;
}

.qa-entry__edit,
.qa-entry__del {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  color: var(--muted);
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
}

.qa-entry__edit:hover {
  background: var(--surface-2);
  color: var(--brand-ink);
}

.qa-entry__del:hover {
  background: #fdecec;
  color: #d64545;
}

.qa-panel.is-select .qa-entry__ops {
  display: none;
}

.qa-entry__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 11px;
}

.qa-entry__tag {
  padding: 0 5px;
  border-radius: 4px;
  background: var(--surface-2);
}

.qa-entry__dots {
  color: var(--brand-ink);
  letter-spacing: 1px;
}

.qa-panel__empty {
  padding: 24px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}

/* 划选后的解释入口 */

.qa-trigger {
  position: fixed;
  z-index: 40;
  padding: 5px 10px;
  border: 1px solid #b7e4c7;
  border-radius: 999px;
  background: #d8f3dc;
  color: #1b7f4d;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  box-shadow: var(--dsw-elevation-panel, 0 6px 16px -8px rgba(0, 0, 0, 0.35));
  cursor: pointer;
}

.qa-trigger:hover {
  background: #c9efd4;
}

/* 会话 header 上的全局档案入口按钮 */

.qa-header-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--brand-ink);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.qa-header-btn:hover {
  background: var(--brand-soft);
}

/* 点 X 后附着在引用语段侧面的最小化胶囊 */

.qa-chip-layer {
  position: fixed;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.qa-chip-anchor {
  position: fixed;
  padding: 1px 8px;
  border: 1px solid var(--brand);
  border-radius: 999px;
  background: var(--surface);
  color: var(--brand-ink);
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  box-shadow: 0 2px 8px -4px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  pointer-events: auto;
  transition: background 0.12s, color 0.12s;
}

.qa-chip-anchor:hover {
  background: var(--brand-soft);
}

.qa-trigger[hidden] {
  display: none;
}

/* DSH 宿主：每条 AI 回复旁的不可见锚点，以及轨道外层定位容器 */

.qa-anchor {
  display: block;
  width: 0;
  height: 0;
  overflow: hidden;
}

.qa-dsh-rail {
  position: fixed;
  z-index: 40;
  pointer-events: none;
}

@media (max-width: 900px) {
  .chat {
    padding-right: 56px;
  }

  .qa-rail {
    width: 56px;
    transition: width 0.16s ease;
  }

  .qa-rail:hover {
    width: 172px;
  }

  .qa-rail__top {
    right: 16px;
    left: 8px;
  }

  .qa-rail__all {
    padding: 2px 5px;
    font-size: 11px;
  }

  .qa-rail__all-label,
  .qa-rail__count {
    display: none;
  }

  .qa-marker {
    right: 18px;
    left: 6px;
    justify-content: center;
    padding: 0 2px;
  }

  .qa-marker__s {
    display: none;
  }

  .qa-rail:hover .qa-rail__top {
    right: 18px;
    left: 16px;
  }

  .qa-rail:hover .qa-rail__all {
    padding: 2px 8px;
    font-size: 12px;
  }

  .qa-rail:hover .qa-rail__all-label,
  .qa-rail:hover .qa-rail__count {
    display: inline;
  }

  .qa-rail:hover .qa-marker {
    right: 18px;
    left: 14px;
    justify-content: flex-start;
    padding: 0 8px;
  }

  .qa-rail:hover .qa-marker__s {
    display: inline;
  }

  .qa-pop,
  .qa-pop.is-expanded {
    width: 260px;
  }
}

/* 档案编辑弹层 + 复习卡片 */

.qa-editor-mask,
.qa-review-mask {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
}

.qa-editor,
.qa-review {
  width: 380px;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 64px);
  overflow: auto;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 12px 40px -12px rgba(0, 0, 0, 0.4);
}

.qa-editor__head {
  margin-bottom: 12px;
  font-size: 14px;
}

.qa-editor__field {
  display: block;
  margin-bottom: 12px;
}

.qa-editor__field span {
  display: block;
  margin-bottom: 4px;
  color: var(--muted);
  font-size: 12px;
}

.qa-editor__title,
.qa-editor__content,
.qa-editor__tags {
  box-sizing: border-box;
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
}

.qa-editor__content {
  resize: vertical;
  line-height: 1.6;
}

.qa-editor__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
}

.qa-editor__cancel,
.qa-editor__save {
  padding: 4px 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}

.qa-editor__cancel {
  background: var(--surface);
  color: var(--muted);
}

.qa-editor__save {
  border-color: transparent;
  background: var(--brand);
  color: #fff;
}

.qa-editor__save:disabled {
  opacity: 0.6;
  cursor: default;
}

/* 复习卡片 */

.qa-review__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.qa-review__progress {
  color: var(--muted);
  font-size: 12px;
}

.qa-review__close {
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 20px;
  cursor: pointer;
}

.qa-review__kind {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 11px;
}

.qa-review__title {
  margin: 10px 0 14px;
  color: var(--text);
  font-size: 17px;
  line-height: 1.5;
}

.qa-review__answer {
  min-height: 90px;
  padding: 12px;
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.qa-review__answer.is-open {
  color: var(--text);
}

.qa-review__foot {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.qa-review__reveal,
.qa-review__again,
.qa-review__known,
.qa-review__close-done {
  flex: 1;
  padding: 8px 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
}

.qa-review__reveal,
.qa-review__known,
.qa-review__close-done {
  border-color: transparent;
  background: var(--brand);
  color: #fff;
}

.qa-review__again {
  background: var(--surface);
  color: #d64545;
}

.qa-review--done .qa-review__done-body {
  padding: 24px 8px;
  text-align: center;
}

.qa-review__close-done {
  flex: none;
  margin-top: 16px;
  padding: 6px 24px;
}

/* 删除确认框 */

.qa-confirm {
  width: 300px;
  max-width: calc(100vw - 32px);
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 12px 40px -12px rgba(0, 0, 0, 0.4);
}

.qa-confirm__msg {
  margin: 0 0 16px;
  color: var(--text);
  font-size: 13px;
  line-height: 1.6;
}

.qa-confirm__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.qa-confirm__cancel,
.qa-confirm__ok {
  padding: 5px 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}

.qa-confirm__cancel {
  background: var(--surface);
  color: var(--muted);
}

.qa-confirm__ok {
  border-color: transparent;
  background: #d64545;
  color: #fff;
}

.qa-confirm__ok:hover {
  background: #c13a3a;
}
`;

// lib/plugin/client.js
var name = "dsh-study-archive/client";
var inject = ["slots"];
function injectStyles() {
  const style = document.createElement("style");
  style.dataset.studyArchive = "";
  style.textContent = STYLES;
  document.head.appendChild(style);
  return () => style.remove();
}
function Anchor(props) {
  if (!props.messageId) return null;
  return import_react.default.createElement("span", {
    className: "qa-anchor",
    "data-message-id": props.messageId,
    "aria-hidden": "true"
  });
}
function HeaderArchiveAction() {
  return import_react.default.createElement(
    "button",
    {
      type: "button",
      className: "qa-header-btn",
      title: "\u5168\u5C40\u5B66\u4E60\u6863\u6848",
      "aria-label": "\u5168\u5C40\u5B66\u4E60\u6863\u6848",
      onClick: (event) => {
        window.dispatchEvent(
          new CustomEvent("study-archive:open-global", {
            detail: { rect: event.currentTarget.getBoundingClientRect() }
          })
        );
      }
    },
    "Q"
  );
}
function findScrollParent(element) {
  let current = element.parentElement;
  while (current) {
    const overflow = getComputedStyle(current).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && current.clientHeight > 0) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}
function Mount(props) {
  const ref = import_react.default.useRef(null);
  import_react.default.useEffect(() => {
    const sessionId = props.sessionId;
    if (!sessionId) return;
    let disposed = false;
    let retry = 0;
    let ui = null;
    let wrapper = null;
    let chat = null;
    let observer = null;
    const sync = () => {
      if (!wrapper || !chat) return;
      const rect = chat.getBoundingClientRect();
      wrapper.style.top = `${rect.top}px`;
      wrapper.style.left = `${rect.left}px`;
      wrapper.style.width = `${rect.width}px`;
      wrapper.style.height = `${rect.height}px`;
    };
    const start = () => {
      const anchor = Array.from(document.querySelectorAll(".qa-anchor")).find(
        (element) => element.getClientRects().length > 0
      );
      if (!anchor) return false;
      chat = findScrollParent(anchor);
      if (!chat) return false;
      wrapper = document.createElement("div");
      wrapper.className = "qa-dsh-rail";
      const railHost = document.createElement("div");
      railHost.className = "qa-rail";
      wrapper.appendChild(railHost);
      document.body.appendChild(wrapper);
      sync();
      observer = new ResizeObserver(sync);
      observer.observe(chat);
      window.addEventListener("resize", sync);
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
                  explanation: `\u89E3\u91CA\u5931\u8D25\uFF1A${error?.message ?? "\u672A\u77E5\u9519\u8BEF"}`,
                  kind: "term",
                  summary: request.text.slice(0, 12)
                };
              }
            }
            return {
              explanation: `\u300C${request.text}\u300D\u7684\u8BB2\u89E3\u8FD8\u6CA1\u63A5\u5165\u6A21\u578B\u3002`,
              kind: "term",
              summary: request.text
            };
          }
        });
      });
      return true;
    };
    const tick = () => {
      if (disposed || start()) return;
      retry = window.setTimeout(tick, 500);
    };
    tick();
    return () => {
      disposed = true;
      window.clearTimeout(retry);
      observer?.disconnect();
      window.removeEventListener("resize", sync);
      ui?.destroy();
      wrapper?.remove();
    };
  }, [props.sessionId]);
  return import_react.default.createElement("div", { ref, hidden: true, "data-study-archive-mount": "" });
}
function apply(ctx) {
  const slots = ctx.slots;
  ctx.effect(() => injectStyles());
  ctx.effect(() => {
    window.dshStudyExplain = async (request) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 6e4);
      try {
        const response = await fetch("/study-archive/explain", {
          method: "POST",
          headers: { "content-type": "application/json", "x-study-archive": "1" },
          signal: controller.signal,
          body: JSON.stringify({
            text: request.text,
            context: request.context,
            messageId: request.messageId,
            rangeStart: request.rangeStart
          })
        });
        if (!response.ok) {
          const detail = await response.json().catch(() => ({}));
          throw new Error(detail.error ?? `explain failed: ${response.status}`);
        }
        return await response.json();
      } finally {
        window.clearTimeout(timer);
      }
    };
    return () => {
      delete window.dshStudyExplain;
    };
  });
  ctx.effect(() => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const panel = new ArchivePanel(root, () => {
    });
    const onOpen = (event) => {
      const rect = event.detail?.rect ?? new DOMRect(window.innerWidth - 220, 56, 0, 0);
      void StudyArchive.open(createBrowserStorage()).then((archive) => {
        const openFresh = () => {
          panel.open(rect, [...archive.state.archives], archive.state.topics, {
            onOpen: (entry) => {
              panel.close();
              window.dispatchEvent(
                new CustomEvent("study-archive:open-entry", { detail: { entry } })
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
            }
          });
        };
        openFresh();
      });
    };
    window.addEventListener("study-archive:open-global", onOpen);
    return () => {
      window.removeEventListener("study-archive:open-global", onOpen);
      panel.close();
      root.remove();
    };
  });
  slots.inject(
    "conversation.chat.assistant-actions",
    () => slots.register(
      {
        name: "conversation.chat.assistant-actions",
        id: "study-archive-anchor",
        order: 45
      },
      Anchor
    )
  );
  slots.inject(
    "conversation.session.header.actions",
    () => slots.register(
      {
        name: "conversation.session.header.actions",
        id: "study-archive-global",
        order: 10
      },
      HeaderArchiveAction
    )
  );
  slots.inject(
    "conversation.input.dock",
    () => slots.register(
      {
        name: "conversation.input.dock",
        id: "study-archive-mount",
        order: 45,
        inject: (sessionId) => ({ sessionId })
      },
      Mount
    )
  );
}
    })(module, module.exports, require);
    const plugin = module.exports;
    return { inject: plugin.inject, apply: (ctx) => plugin.apply(ctx, require) };
  },
});
