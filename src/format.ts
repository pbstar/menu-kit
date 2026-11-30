import * as prettier from "prettier";
import * as vscode from "vscode";

/**
 * 用项目自身的 Prettier 配置格式化整个文档或选区。
 * prettier.format 接收完整文本，选区通过 rangeStart/rangeEnd 限制格式范围。
 */
export async function formatWithPrettier(
  editor: vscode.TextEditor | undefined,
  range?: vscode.Selection
): Promise<void> {
  if (!editor) return;

  const doc = editor.document;
  const text = doc.getText();
  const filepath = doc.uri.fsPath;

  try {
    const config = await prettier.resolveConfig(filepath, {
      editorconfig: true,
    });
    const formatted = await prettier.format(text, {
      ...config,
      filepath,
      ...(range &&
        !range.isEmpty && {
          rangeStart: doc.offsetAt(range.start),
          rangeEnd: doc.offsetAt(range.end),
        }),
    });
    if (formatted === text) return;

    const fullRange = new vscode.Range(
      doc.positionAt(0),
      doc.positionAt(text.length)
    );
    await editor.edit((edit) => edit.replace(fullRange, formatted));
  } catch (error) {
    vscode.window.showErrorMessage(
      `Prettier 格式化失败：${error instanceof Error ? error.message : String(error)}`
    );
  }
}
