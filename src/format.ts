import * as prettier from "prettier";
import * as vscode from "vscode";

/**
 * 读取项目 Prettier 配置，用插件内置的 Prettier 格式化整个文档或选区，返回 VS Code 需要的编辑。
 * prettier.format 接收完整文本，选区通过 rangeStart/rangeEnd 限制格式范围。
 */
async function provideEdits(
  document: vscode.TextDocument,
  range?: vscode.Range
): Promise<vscode.TextEdit[]> {
  const text = document.getText();
  const filepath = document.uri.fsPath;

  try {
    const config = await prettier.resolveConfig(filepath, {
      editorconfig: true,
    });
    const formatted = await prettier.format(text, {
      ...config,
      filepath,
      ...(range &&
        !range.isEmpty && {
          rangeStart: document.offsetAt(range.start),
          rangeEnd: document.offsetAt(range.end),
        }),
    });
    if (formatted === text) return [];

    const fullRange = new vscode.Range(
      document.positionAt(0),
      document.positionAt(text.length)
    );
    return [vscode.TextEdit.replace(fullRange, formatted)];
  } catch (error) {
    vscode.window.showErrorMessage(
      `Prettier 格式化失败：${error instanceof Error ? error.message : String(error)}`
    );
    return [];
  }
}

class PrettierEditProvider
  implements
    vscode.DocumentFormattingEditProvider,
    vscode.DocumentRangeFormattingEditProvider
{
  provideDocumentFormattingEdits(
    document: vscode.TextDocument
  ): Promise<vscode.TextEdit[]> {
    return provideEdits(document);
  }

  provideDocumentRangeFormattingEdits(
    document: vscode.TextDocument,
    range: vscode.Range
  ): Promise<vscode.TextEdit[]> {
    return provideEdits(document, range);
  }
}

/** 注册成 VS Code 官方格式化入口的 Provider，覆盖 Prettier 支持的全部语言。 */
export async function registerFormatter(
  context: vscode.ExtensionContext
): Promise<void> {
  const support = await prettier.getSupportInfo();
  const languages = [
    ...new Set(
      support.languages.flatMap((language) => language.vscodeLanguageIds ?? [])
    ),
  ];
  const selector = languages.map((language) => ({ language }));
  const provider = new PrettierEditProvider();

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider(selector, provider),
    vscode.languages.registerDocumentRangeFormattingEditProvider(
      selector,
      provider
    )
  );
}
