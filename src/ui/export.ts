import type { ArchiveEntry, QuestionKind } from '../core/types.ts';

const KIND_LABEL: Record<QuestionKind, string> = {
  concept: '概念',
  term: '术语',
  code: '代码',
  fact: '事实',
};

/** 把选中的档案条目拼成 Markdown 文本 */
export function buildMarkdown(entries: readonly ArchiveEntry[]): string {
  const lines: string[] = ['# 学习档案导出', ''];
  lines.push(`> 共 ${entries.length} 条 · ${new Date().toLocaleString('zh-CN')}`, '');
  for (const entry of entries) {
    lines.push(`## ${entry.title}`, '');
    lines.push(`- 分类：${KIND_LABEL[entry.kind] ?? entry.kind}`);
    lines.push(`- 时间：${new Date(entry.createdAt).toLocaleString('zh-CN')}`);
    if (entry.tags.length) lines.push(`- 标签：${entry.tags.join('、')}`);
    lines.push('', entry.content, '', '---', '');
  }
  return lines.join('\n');
}

/** 触发浏览器下载一个 .md 文件 */
export function downloadMarkdown(filename: string, markdown: string): void {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 复制到剪贴板；不支持或被拒绝时返回 false，由界面给出提示 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function exportFilename(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `学习档案-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.md`;
}

/** 触发浏览器下载一个 JSON 文件（全量备份用） */
export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function backupFilename(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `学习档案备份-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
}
