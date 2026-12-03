import * as path from "node:path";
import * as vscode from "vscode";
import { getRepoRoot, git } from "./git";

const SEP = "\0";
const SCHEME = "menu-kit-git";
/** QuickPick 不暴露实际宽度，按经验上限做单行（label + description）预算。 */
const LINE_MAX_WIDTH = 86;
const contents = new Map<string, string>();

interface Commit {
  hash: string;
  date: string;
  author: string;
  subject: string;
}

/** 注册 diff 视图使用的只读文件内容。 */
export function registerGitHistory(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.workspace.registerTextDocumentContentProvider(SCHEME, {
      provideTextDocumentContent: (uri) => contents.get(uri.toString()) ?? "",
    })
  );
}

function parseCommits(output: string): Commit[] {
  return output
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [hash, date, author, subject] = line.split(SEP);
      return { hash, date, author, subject };
    });
}

/** 估算显示宽度：东亚字符（含中文、全角标点、emoji）约占两列。 */
function charWidth(char: string): number {
  return (char.codePointAt(0) ?? 0) >= 0x1100 ? 2 : 1;
}

function textWidth(text: string): number {
  let width = 0;
  for (const char of text) width += charWidth(char);
  return width;
}

/** 按显示宽度截断，避免 QuickPick 截行时把日期和作者一起挤掉。 */
function truncate(text: string, maxWidth: number): string {
  let width = 0;
  let result = "";
  for (const char of text) {
    width += charWidth(char);
    if (width > maxWidth) return `${result}…`;
    result += char;
  }
  return text;
}

/** 取某个引用下的文件内容；文件在该引用不存在时返回空串。 */
async function showFile(
  ref: string,
  relative: string,
  root: string
): Promise<string> {
  try {
    return await git(["show", `${ref}:${relative}`], root);
  } catch {
    return "";
  }
}

/** 右键查看文件 Git 历史：QuickPick 选提交，再打开该提交对文件的 diff。 */
export async function viewFileHistory(uri?: vscode.Uri): Promise<void> {
  const target = uri instanceof vscode.Uri ? uri : vscode.window.activeTextEditor?.document.uri;
  if (!target || target.scheme !== "file") return;

  const filePath = target.fsPath;
  const fileName = path.basename(filePath);

  try {
    const root = await getRepoRoot(path.dirname(filePath));
    const relative = path.relative(root, filePath).split(path.sep).join("/");

    const output = await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `正在读取 ${fileName} 的 Git 历史…`,
      },
      () =>
        git(
          [
            "--no-pager",
            "log",
            "--no-color",
            "--follow",
            "--date=short",
            "--pretty=format:%h%x00%ad%x00%an%x00%s",
            "--",
            relative,
          ],
          root
        )
    );
    const commits = parseCommits(output);
    if (commits.length === 0) {
      vscode.window.showInformationMessage(`没有找到 ${fileName} 的 Git 历史`);
      return;
    }

    const picked = await vscode.window.showQuickPick(
      commits.map((commit) => {
        const description = `${commit.date} · ${commit.author}`;
        // description 优先完整展示，剩余列宽留给 label
        const labelWidth = Math.max(20, LINE_MAX_WIDTH - textWidth(description) - 1);
        return {
          label: truncate(commit.subject || commit.hash, labelWidth),
          description,
          commit,
        };
      }),
      {
        title: `Git 历史：${fileName}`,
        placeHolder: "选择一次提交查看文件变更",
        matchOnDescription: true,
      }
    );
    if (!picked) return;

    const parent = await showFile(`${picked.commit.hash}^`, relative, root);
    const current = await showFile(picked.commit.hash, relative, root);

    const base = vscode.Uri.file(filePath);
    const left = base.with({
      scheme: SCHEME,
      query: `parent-${picked.commit.hash}`,
    });
    const right = base.with({
      scheme: SCHEME,
      query: `commit-${picked.commit.hash}`,
    });
    contents.set(left.toString(), parent);
    contents.set(right.toString(), current);

    await vscode.commands.executeCommand(
      "vscode.diff",
      left,
      right,
      `${fileName} · ${picked.commit.hash} ${picked.commit.subject}`,
      { preview: true }
    );
  } catch (error) {
    vscode.window.showErrorMessage(
      `读取 Git 历史失败：${error instanceof Error ? error.message : String(error)}`
    );
  }
}
