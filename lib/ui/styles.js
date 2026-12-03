export const STYLES = String.raw`:root {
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
