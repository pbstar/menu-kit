import * as vscode from "vscode";
import { registerCommands } from "./commands";
import { registerFormatter } from "./format";
import { registerGitHistory } from "./gitHistory";

export async function activate(
  context: vscode.ExtensionContext,
): Promise<void> {
  registerGitHistory(context);
  registerCommands(context);
  await registerFormatter(context);
}

export function deactivate(): void {}
