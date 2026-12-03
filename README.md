# dsh-study-archive

> 把 AI 对话里的每一次「没看懂」，都变成能复盘、能复习的学习档案。

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/wailinsama/wailinsama-AI-)
[![DSH](https://img.shields.io/badge/DSH-%E2%89%A5%200.1.0--rc.6-purple.svg)](https://github.com/wailinsama/wailinsama-AI-)
[![Platform](https://img.shields.io/badge/platform-Web-lightgrey.svg)](https://github.com/wailinsama/wailinsama-AI-)

**dsh-study-archive** 是一个 DeepSeek Harness（DSH）插件：在对话里选中读不懂的一段话，就地获得讲解，并自动沉淀为可编辑、可复习、可备份的知识库——不重开对话、不重复喂上下文、不把数据交给任何第三方。

![学习档案面板](https://raw.githubusercontent.com/wailinsama/wailinsama-AI-/master/docs/archive-panel.jpg)

## 为什么是 dsh-study-archive

- **就地解释，不打断心流** —— 划选文字，点一下「解释这段」，讲解就在原文旁展开，而不是跳到另一个窗口重新提问。
- **解释贴着原文走** —— 每条讲解收起后变成贴在选中语段左侧的 `Q` 胶囊，随文滚动、点击即回看，永不迷路。
- **从零散提问到知识库** —— 每次解释自动归档，支持按类型筛选、全文搜索，还能随时编辑标题、内容与标签。
- **会提醒你复习的笔记** —— 内置翻卡复习：先回忆再看答案，按「认识 / 不熟」打分，掌握度用 ●○ 追踪，最不熟的优先出现，对抗遗忘曲线。
- **数据完全属于你** —— 一切存在本地 IndexedDB，密钥不出本机；一键备份 / 恢复 JSON，换机重装都不怕。

## 功能一览

| 功能 | 说明 |
| --- | --- |
| 划选即解释 | 选中文字 → 浅绿「解释这段」→ 就地弹窗讲解，支持展开与追问 |
| 语段胶囊 | 收起后贴在语段左侧，跟随滚动，靠近输入框自动隐去，点击恢复 |
| 学习档案 | 自动归档，按概念 / 术语 / 代码 / 事实分类，支持搜索与筛选 |
| 档案编辑 | 修改条目标题、内容、标签 |
| 复习模式 | 逐条翻卡打分，掌握度实时更新 |
| 删除保护 | 删除前弹确认框，误触不丢数据 |
| 全量备份 / 导入 | 一键导出 / 恢复全部数据（JSON） |
| 勾选导出 | 选中条目导出 Markdown 或复制到剪贴板 |
| 全局档案 | 跨会话汇总所有档案，统一检索复习 |
| 滚动隔离 | 弹窗 / 档案区内滚轮不带动主对话 |
| 记录开关 | 关闭后只解释、不入档 |

## 快速开始

```bash
dsh plugin --profile web add dsh-study-archive
dsh web
```

需要 DSH 的 Web profile，已在 `0.2.2-rc.5` 实测。

也可以直接从 GitHub 源码安装（底层由 pnpm 处理）：

```bash
dsh plugin --profile web add wailinsama/wailinsama-AI-
```

## 模型

解释由宿主侧调用 `ctx.llm` 完成，浏览器不接触密钥。默认使用 `deepseek-account` / `deepseek-flash`，与 Web 对话当前路由保持一致。

如果你的环境使用其他路由，在插件行的 `config` 中覆盖：

```yaml
- insert:
    - id: study-archive
      name: dsh-study-archive
      config:
        provider: deepseek-official
        model: deepseek-flash
```

## 数据与隐私

- 问题、档案与学习画像保存在浏览器 **IndexedDB**，不上传任何服务器。
- 解释请求只发往本机 DSH 路由 `POST /study-archive/explain`，要求自定义请求头并校验 Origin。
- 不依赖第三方服务，模型密钥始终留在宿主。
- 建议定期用「备份」导出 JSON，避免清理浏览器数据时丢失档案。

## 开发

```bash
node scripts/build.mjs          # 宿主侧：剥离类型输出 lib/
node scripts/build-client.mjs   # 浏览器侧：esbuild 打包为单个 __ModuleLoader__ 模块
node --test tests/*.test.ts     # 单元测试
node demo/serve.mjs             # 浏览器 demo，默认 5173
```

目录结构：

```
src/core/       数据模型、问题与档案、复习打分、持久化（IndexedDB）
src/adapters/   宿主能力声明（DSH / Web）
src/ui/         弹窗、胶囊、档案面板、编辑弹层、复习视图、导出、滚动隔离
src/plugin/     Cordis 入口：宿主路由 + 客户端槽位
demo/           无需 DSH 的独立演示
```

## 已知限制

- 目前适配 DSH Web；桌面端（Electron）安装方式在验证中。
- DSH 仍处于预览期，槽位 API 可能变化。
- 解释质量取决于所配置的模型。

## 反馈与贡献

欢迎到 [Issues](https://github.com/wailinsama/wailinsama-AI-/issues) 反馈问题或提建议，也欢迎 Pull Request。

## License

[MIT](LICENSE)
