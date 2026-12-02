import * as path from "node:path";
import * as vscode from "vscode";
import { getRepoRoot } from "./git";

/** 收集右键目标；多选时 explorer 传入的 uris 才是完整集合。 */
function collectTargets(uri?: vscode.Uri, uris?: vscode.Uri[]): vscode.Uri[] {
  const list = uris && uris.length > 0 ? uris : uri ? [uri] : [];
  return list.filter((target) => target.scheme === "file");
}

/** 按仓库根分组，不在 Git 仓库中的目标直接丢弃。 */
async function groupByRepo(
  targets: vscode.Uri[]
): Promise<Map<string, vscode.Uri[]>> {
  const groups = new Map<string, vscode.Uri[]>();
  for (const target of targets) {
    try {
      const root = await getRepoRoot(path.dirname(target.fsPath));
      groups.set(root, [...(groups.get(root) ?? []), target]);
    } catch {
      // 忽略该目标，由调用方统一提示
    }
  }
  return groups;
}

/** 生成 .gitignore 行：相对仓库根的 POSIX 路径，目录补尾斜杠，并转义特殊字符。 */
function toPattern(root: string, fsPath: string, isDirectory: boolean): string {
  const rel = path.relative(root, fsPath).split(path.sep).join("/");
  if (!rel) return "";
  const escaped = rel
    .replace(/[\\*?[]/g, "\\$&")
    .replace(/^[#!]/, (char) => `\\${char}`)
    .replace(/ $/, "\\ ");
  return isDirectory ? `${escaped}/` : escaped;
}

async function isDirectory(uri: vscode.Uri): Promise<boolean> {
  const stat = await vscode.workspace.fs.stat(uri);
  return (stat.type & vscode.FileType.Directory) !== 0;
}

/** 生成待追加的模式；已在 .gitignore 中的行和重复项不再追加。 */
async function newPatterns(
  root: string,
  targets: vscode.Uri[],
  lines: Set<string>
): Promise<string[]> {
  const patterns: string[] = [];
  for (const target of targets) {
    const pattern = toPattern(root, target.fsPath, await isDirectory(target));
    if (pattern && !lines.has(pattern) && !patterns.includes(pattern)) {
      patterns.push(pattern);
    }
  }
  return patterns;
}

async function readIgnoreFile(uri: vscode.Uri): Promise<string> {
  try {
    return new TextDecoder().decode(await vscode.workspace.fs.readFile(uri));
  } catch {
    return "";
  }
}

/** 把模式追加到 .gitignore 末尾，沿用文件已有的换行风格。 */
async function appendPatterns(
  ignoreFile: vscode.Uri,
  existing: string,
  patterns: string[]
): Promise<void> {
  const eol = existing.includes("\r\n") ? "\r\n" : "\n";
  const separator = existing && !existing.endsWith("\n") ? eol : "";
  const content = `${existing}${separator}${patterns.join(eol)}${eol}`;
  await vscode.workspace.fs.writeFile(
    ignoreFile,
    new TextEncoder().encode(content)
  );
}

async function report(added: number, ignoreFile?: vscode.Uri): Promise<void> {
  if (added === 0) {
    vscode.window.showInformationMessage("所选资源已在 .gitignore 中");
    return;
  }
  const action = await vscode.window.showInformationMessage(
    `已将 ${added} 项加入 .gitignore`,
    "打开 .gitignore"
  );
  if (action && ignoreFile) {
    const document = await vscode.workspace.openTextDocument(ignoreFile);
    await vscode.window.showTextDocument(document, { preview: true });
  }
}

/** 右键文件或目录：把相对路径追加到所在仓库根目录的 .gitignore。 */
export async function addToGitignore(
  uri?: vscode.Uri,
  uris?: vscode.Uri[]
): Promise<void> {
  const targets = collectTargets(uri, uris);
  const fallback = vscode.window.activeTextEditor?.document.uri;
  if (targets.length === 0 && fallback?.scheme === "file") {
    targets.push(fallback);
  }
  if (targets.length === 0) return;

  try {
    const groups = await groupByRepo(targets);
    if (groups.size === 0) {
      vscode.window.showWarningMessage(
        "所选资源不在 Git 仓库中，无法加入 .gitignore"
      );
      return;
    }

    let added = 0;
    let firstIgnoreFile: vscode.Uri | undefined;
    for (const [root, group] of groups) {
      const ignoreFile = vscode.Uri.file(path.join(root, ".gitignore"));
      const existing = await readIgnoreFile(ignoreFile);
      const patterns = await newPatterns(
        root,
        group,
        new Set(existing.split(/\r?\n/))
      );
      if (patterns.length === 0) continue;

      await appendPatterns(ignoreFile, existing, patterns);
      added += patterns.length;
      firstIgnoreFile ??= ignoreFile;
    }

    await report(added, firstIgnoreFile);
  } catch (error) {
    vscode.window.showErrorMessage(
      `加入 .gitignore 失败：${error instanceof Error ? error.message : String(error)}`
    );
  }
}
