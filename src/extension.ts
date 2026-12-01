import * as vscode from "vscode";
import { registerCommands } from "./commands";
import { registerFormatter } from "./format";

export async function activate(
  context: vscode.ExtensionContext,
): Promise<void> {
  registerCommands(context);
  await registerFormatter(context);
}

export function deactivate(): void {}
