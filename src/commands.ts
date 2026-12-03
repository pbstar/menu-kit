import * as vscode from "vscode";
import { FEATURE, whenEnabled } from "./config";
import { CMD } from "./constants";
import { viewFileHistory } from "./gitHistory";
import { addToGitignore } from "./gitignore";
import { buildMention } from "./mention";

/** 复制引用串 */
async function copyLink(mention: string): Promise<void> {
  await vscode.env.clipboard.writeText(mention);
}

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      CMD.copyResourceLink,
      whenEnabled(FEATURE.mention, (uri?: vscode.Uri) => {
        const target =
          uri instanceof vscode.Uri
            ? uri
            : vscode.window.activeTextEditor?.document.uri;
        return target ? copyLink(buildMention(target)) : undefined;
      })
    ),
    vscode.commands.registerCommand(
      CMD.copySelectionLink,
      whenEnabled(FEATURE.mention, () => {
        const editor = vscode.window.activeTextEditor;
        return editor
          ? copyLink(buildMention(editor.document.uri, editor.selection))
          : undefined;
      })
    ),
    vscode.commands.registerCommand(
      CMD.viewFileHistory,
      whenEnabled(FEATURE.gitHistory, (uri?: vscode.Uri) =>
        viewFileHistory(uri)
      )
    ),
    vscode.commands.registerCommand(
      CMD.addToGitignore,
      whenEnabled(FEATURE.gitignore, (uri?: vscode.Uri, uris?: vscode.Uri[]) =>
        addToGitignore(uri, uris)
      )
    )
  );
}
