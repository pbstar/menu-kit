import * as vscode from "vscode";

/** 配置分区；与 package.json 中 contributes.configuration 的键前缀保持一致。 */
export const CONFIG_SECTION = "pbstar";

/** 功能开关对应的配置键（不含分区前缀）。 */
export const FEATURE = {
  mention: "features.mention",
  format: "features.format",
  gitHistory: "features.gitHistory",
  gitignore: "features.gitignore",
} as const;

export type Feature = (typeof FEATURE)[keyof typeof FEATURE];

/** 读取功能开关；默认值与 package.json 声明一致，缺省视为启用。 */
export function isFeatureEnabled(feature: Feature): boolean {
  return vscode.workspace
    .getConfiguration(CONFIG_SECTION)
    .get<boolean>(feature, true);
}

/** 包装命令处理函数：功能关闭时直接忽略调用，防止快捷键或命令面板绕过菜单的 when 条件。 */
export function whenEnabled<Args extends unknown[]>(
  feature: Feature,
  run: (...args: Args) => unknown,
): (...args: Args) => unknown {
  return (...args) => (isFeatureEnabled(feature) ? run(...args) : undefined);
}
