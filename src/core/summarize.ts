/** 轨道标记常驻的概括长度上限（汉字数） */
export const MAX_MARKER_SUMMARY = 6;

/** 结尾的空白与标点，概括前裁掉，避免标记以「，」结束 */
const TRAILING_JUNK = /[\s，。！？、；：,.!?;:…\-—]+$/;

/**
 * 把问题正文压成轨道标记用的短概括。
 * 超过 max 个字符时截断并补省略号；标记层不换行、不滚动。
 */
export function toSummary(text: string, max = MAX_MARKER_SUMMARY): string {
  const cleaned = text.replace(/\s+/g, ' ').trim().replace(TRAILING_JUNK, '');
  if (!cleaned) return '';
  const chars = Array.from(cleaned);
  return chars.length <= max ? cleaned : `${chars.slice(0, max).join('')}…`;
}
