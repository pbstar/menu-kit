import * as vscode from "vscode";
import { CMD } from "./constants";
import { formatWithPrettier } from "./format";
import { buildMention } from "./mention";

/** 复制引用串 */
async function copyLink(mention: string): Promise<void> {
  await vscode.env.clipboard.writeText(mention);
}

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(CMD.copyResourceLink, (uri?: vscode.Uri) =>
      uri ? copyLink(buildMention(uri)) : undefined
    ),
    vscode.commands.registerCommand(CMD.copySelectionLink, () => {
      const editor = vscode.window.activeTextEditor;
      return editor
        ? copyLink(buildMention(editor.document.uri, editor.selection))
        : undefined;
    }),
    vscode.commands.registerCommand(CMD.formatDocument, () =>
      formatWithPrettier(vscode.window.activeTextEditor)
    ),
    vscode.commands.registerCommand(CMD.formatSelection, () => {
      const editor = vscode.window.activeTextEditor;
      return formatWithPrettier(editor, editor?.selection);
    })
  );
}
