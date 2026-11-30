import * as vscode from "vscode";

/**
 * 生成 Claude Code 的 mention 文本，与官方格式一致：
 * 文件/目录为 `@相对路径 `，选区追加 `#L起-止 `（行号 1-based）。
 * 尾随空格不能省：mention 靠空白终止，否则会被当成普通文本。
 */
export function buildMention(
  uri: vscode.Uri,
  selection?: vscode.Selection
): string {
  const rel = vscode.workspace.asRelativePath(uri, false);
  if (!selection || selection.isEmpty) return `@${rel} `;

  const start = selection.start.line + 1;
  const end = selection.end.line + 1;
  return start === end ? `@${rel}#L${start} ` : `@${rel}#L${start}-${end} `;
}
