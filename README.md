# dsh-study-archive

> 把 AI 对话里的「没看懂」，变成可复盘的学习档案。

DeepSeek Harness（DSH）插件。选中对话里的一段话就地解释，不重开对话、不重复喂上下文；每个问题自动归档，支持编辑、复习、备份与导出，让零散的提问沉淀成体系化的知识。

![学习档案面板](https://raw.githubusercontent.com/wailinsama/wailinsama-AI-/master/docs/archive-panel.jpg)

## 功能

- **划选即解释**：选中文字 → 点击浅绿色的「解释这段」→ 就地弹出讲解小窗，支持展开与追问。
- **语段胶囊**：弹窗收起后变成贴在**选中语段左侧**的 `Q` 胶囊，跟随滚动、滚出视口自动隐藏，靠近底部输入框时自动隐去；点击胶囊即可恢复弹窗。
- **学习档案**：每条解释自动归档，支持搜索（标题 / 内容 / 标签 / 分类）与按类型筛选（概念 / 术语 / 代码 / 事实）。
- **档案编辑**：随时修改条目的标题、内容与标签，让笔记更准确。
- **复习模式**：逐条翻卡——先回忆，再「显示答案」，按「认识 / 不熟」打分，掌握度（●○）实时更新，最不熟的优先出现。
- **删除保护**：删除前弹出确认框，误触不丢数据。
- **全量备份 / 导入**：一键把全部数据导出为 JSON，换机或重装后可完整恢复。
- **勾选导出**：选中若干条目，导出为 Markdown 文件或复制到剪贴板。
- **全局档案**：跨会话汇总所有档案，统一检索与复习。
- **滚动隔离**：鼠标在弹窗或档案区时，滚轮只滚动当前层，不带动主对话。
- **记录开关**：关闭后只解释、不入档。

## 安装

```bash
dsh plugin --profile web add dsh-study-archive
dsh web
```

需要 DSH 的 Web profile，已在 `0.2.2-rc.5` 实测。

## 使用

| 操作 | 结果 |
| --- | --- |
| 选中文字 → 点「解释这段」 | 就地弹出讲解 |
| 点弹窗右上角 `×` | 收起为语段左侧的 `Q` 胶囊 |
| 点击 `Q` 胶囊 | 恢复该条的解释弹窗 |
| 弹窗右上角「档案 N」/ 顶部「全局学习档案」 | 打开学习档案面板 |
| 面板内搜索框 / 分类标签 | 检索与筛选条目 |
| 悬停条目 → 铅笔图标 | 编辑标题 / 内容 / 标签 |
| 悬停条目 → 垃圾桶图标 | 删除该条（带确认） |
| 面板「复习」 | 进入逐条翻卡复习 |
| 面板「备份 / 导入」 | 全量导出 / 恢复 JSON |
| 面板「导出」 | 勾选条目 → 复制 Markdown / 下载 .md |
| `Esc` | 逐层退出：编辑 / 复习 → 档案 → 弹窗 → 划选入口 |

## 模型

解释由宿主侧调用 `ctx.llm` 完成，浏览器不接触密钥。默认使用 `deepseek-account` / `deepseek-flash`，与 Web 对话当前使用的路由保持一致。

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

- 问题、档案与学习画像保存在浏览器 **IndexedDB**，不上传到任何服务器。
- 解释请求只发往本机 DSH 路由 `POST /study-archive/explain`，该路由要求自定义请求头并校验 Origin。
- 不依赖任何第三方服务，模型密钥始终留在宿主。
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

- 只适配 DSH Web；桌面端（Electron）与其他客户端未验证。
- DSH 仍处于预览期，槽位 API 可能变化。
- 解释质量取决于所配置的模型。

## 反馈与贡献

欢迎到 [Issues](https://github.com/wailinsama/wailinsama-AI-/issues) 反馈问题或提建议，也欢迎 Pull Request。

## License

[MIT](LICENSE)
