import type { Context } from '@deepseek-ai/cordis';

export const name = 'dsh-study-archive';

/**
 * 宿主半边只提供解释接口：客户端把选中的片段发到这里，
 * 由宿主用当前配置的模型生成讲解，避免在浏览器里暴露密钥。
 */
export const inject = ['webServer', 'llm'];

export interface Config {
  /** 模型提供方路由，默认 deepseek-account（与 Web 对话当前使用的路由一致） */
  provider?: string;
  /** 模型 id，默认 deepseek-flash */
  model?: string;
}

const SYSTEM = [
  '你是针对 AI 对话片段的就地讲解器。',
  '用户会给你一段被选中的文字和它所在的上下文。',
  '用中文解释这段在上下文中的含义，必要时说明术语、代码或推理步骤，控制在 120 字以内。',
  '如果用户提供了追问，直接回答追问的问题。',
  '只输出 JSON，不要 Markdown 代码块：',
  '{"explanation":"讲解正文","kind":"concept|term|code|fact","summary":"不超过12个字"}',
].join('\n');

const KINDS = new Set(['concept', 'term', 'code', 'fact']);

function reply(res: any, status: number, payload: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function readBody(req: any, limit = 64 * 1024): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('payload too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function normalize(raw: string): { explanation: string; kind: string; summary: string } {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/, '')
    .trim();
  try {
    const value = JSON.parse(cleaned);
    const explanation = typeof value.explanation === 'string' ? value.explanation.trim() : '';
    if (explanation) {
      return {
        explanation,
        kind: KINDS.has(value.kind) ? value.kind : 'term',
        summary:
          typeof value.summary === 'string' && value.summary.trim()
            ? value.summary.trim().slice(0, 12)
            : explanation.slice(0, 12),
      };
    }
  } catch {
    // 模型没按 JSON 输出时退回纯文本
  }
  const fallback = cleaned || raw;
  return { explanation: fallback, kind: 'term', summary: fallback.slice(0, 12) };
}

export function apply(ctx: any, config: Config = {}): void {
  const provider = config.provider ?? 'deepseek-account';
  const model = config.model ?? 'deepseek-flash';

  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'exact',
      path: '/study-archive/explain',
      handler: async (req: any, res: any) => {
        try {
          if (req.method !== 'POST') {
            reply(res, 405, { error: 'method not allowed' });
            return;
          }
          // 自定义头会触发跨域预检，普通网页无法伪造；再加上 Origin 同源校验
          if (req.headers['x-study-archive'] !== '1') {
            reply(res, 403, { error: 'forbidden' });
            return;
          }
          const origin = req.headers.origin;
          if (origin && new URL(origin).host !== req.headers.host) {
            reply(res, 403, { error: 'origin mismatch' });
            return;
          }

          const body = JSON.parse(await readBody(req));
          const text = typeof body.text === 'string' ? body.text.trim() : '';
          if (!text) {
            reply(res, 400, { error: 'empty text' });
            return;
          }
          const context = typeof body.context === 'string' ? body.context.trim().slice(0, 1500) : '';
          const question = typeof body.question === 'string' ? body.question.trim().slice(0, 300) : '';
          const input = question
            ? `选中片段：\n${text}\n\n已有讲解：\n${context}\n\n用户追问：\n${question}`
            : context
              ? `上下文：\n${context}\n\n选中片段：\n${text}`
              : `选中片段：\n${text}`;

          let output = '';
          for await (const chunk of ctx.llm.stream({
            provider,
            model,
            system: SYSTEM,
            messages: [{ role: 'user', content: [{ type: 'text', text: input }] }],
            maxTokens: 400,
            temperature: 0.3,
          })) {
            if (chunk.type === 'text-delta') output += chunk.text;
            else if (chunk.type === 'finish' && chunk.reason?.kind === 'error') {
              throw new Error(chunk.reason.failure?.message ?? 'model failed');
            } else if (chunk.type === 'finish' && chunk.reason?.kind === 'aborted') {
              throw new Error('model aborted');
            }
          }

          reply(res, 200, normalize(output));
        } catch (error) {
          reply(res, 502, { error: (error as Error)?.message ?? 'explain failed' });
        }
      },
    }),
  );
}
