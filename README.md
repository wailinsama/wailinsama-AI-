# dsh-study-archive

> 把 AI 对话里的「没看懂」变成可复盘的学习档案。

DeepSeek Harness（DSH）Web 插件。选中对话里的一段话就地解释，不重开对话、不重复喂上下文；每个问题自动归档到右侧问题区，按消息锚定，随时回看。

## 功能

- **划选即解释**：选中文字 → 点击「解释这段」→ 小窗就地给出讲解，支持展开。
- **问题轨道**：每条 AI 回复旁生成 `Qn` 标记，同一条消息里的多个问题合并为 `Q2·3`；滚动时靠边的标记渐隐。
- **快速检索**：问题区右侧滑块可拖拽遍历全部问题，顶部 `Q 全部 N` 汇总当前会话的问题数。
- **学习档案**：弹窗右上角 `档案 N` 打开面板，支持搜索与按类型归类。
- **滚动隔离**：鼠标在弹窗或档案区时，滚轮只滚动当前层，到边界回弹，不带动主对话。
- **记录开关**：关闭后只解释、不入档。
- **追问**：每个问题可追问一次。

## 安装

```bash
dsh plugin --profile web add dsh-study-archive
dsh web
```

需要 DSH 的 Web profile。已在 `0.2.2-rc.5` 实测。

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

- 问题、档案和学习画像保存在浏览器 IndexedDB。
- 解释请求只发往本机 DSH 路由 `POST /study-archive/explain`，该路由要求自定义请求头并校验 Origin。
- 不依赖任何第三方服务，模型密钥始终留在宿主。

## 交互

| 操作 | 结果 |
| --- | --- |
| 点击 `Qn` 标记 | 打开/收起解释弹窗 |
| 弹窗右上角 `×` | 收起为右侧标记 |
| 弹窗右上角 `档案 N` | 打开学习档案面板 |
| 拖动右侧滑块 | 快速遍历问题 |
| `Esc` | 逐层退出：档案 → 展开 → 弹窗 → 划选入口 |

## 开发

```bash
node scripts/build.mjs          # 宿主侧：剥离类型输出 lib/
node scripts/build-client.mjs   # 浏览器侧：esbuild 打包为单个 __ModuleLoader__ 模块
node --test tests/*.test.ts     # 单元测试
node demo/serve.mjs             # 浏览器 demo，默认 5173
```

目录结构：

```
src/core/       数据模型、问题与档案、标记布局、持久化
src/adapters/   宿主能力声明（DSH / Web）
src/ui/         轨道、弹窗、档案面板、滚动隔离
src/plugin/     Cordis 入口：宿主路由 + 客户端槽位
demo/           无需 DSH 的独立演示
```

## 已知限制

- 只适配 DSH Web；Electron 与其他客户端未验证。
- DSH 仍处于预览期，槽位 API 可能变化。
- 解释质量取决于所配置的模型。

## License

[MIT](LICENSE)
