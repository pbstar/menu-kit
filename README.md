<p align="center"><img src="images/icon.png" width="96" alt="MenuKit"></p>

# MenuKit - 开发效率套件

MenuKit（菜单工具箱）是一个面向日常开发的轻量效率套件：把高频、琐碎的操作收进 VS Code 的右键菜单与编辑流程，随取随用，让开发更专注、更顺手。能力持续扩展中。

## 功能

### 1. 复制引用

在资源管理器右键文件或目录，或在编辑器中右键（当前文件或选中代码），复制可直接粘贴到 AI 编程对话的引用：

| 场景 | 菜单 | 剪贴板内容 |
| --- | --- | --- |
| 资源管理器 · 文件/目录 | MenuKit：复制资源引用 | 带引用前缀的相对路径 |
| 编辑器 · 当前文件 | MenuKit：复制资源引用 | 带引用前缀的相对路径 |
| 编辑器 · 选中代码 | MenuKit：复制选中内容引用 | 相对路径 + 行号锚点 |

引用格式适配 Claude Code 等支持文件引用的 AI 编程工具，粘贴到对话输入框即可使用。

### 2. 格式化代码

直接使用 VS Code 自带的「格式化文档 / 格式化选定内容」（右键菜单或快捷键），由插件内置的最新稳定版 Prettier 提供格式化能力：

- 读取项目内的 Prettier 配置与 `.editorconfig`；
- 解析器按文件扩展名自动推断；
- 覆盖 Prettier 支持的 Markdown、TypeScript、JSON、CSS、Vue 等语言；
- Markdown 表格默认输出紧凑格式，不按列宽补齐（内置 `prettier-plugin-markdown-compact-tables`）。

如果同时安装了其他格式化扩展，可通过「使用…格式化文档」选择 MenuKit，或把 MenuKit 设为对应语言的默认格式化程序。

### 3. 查看文件 Git 历史

在资源管理器右键文件，或在编辑器中右键，选择「MenuKit：查看文件 Git 历史」，可查看该文件的提交记录（历史列表支持重命名追踪）。选中一次提交后，会打开父提交与该提交的左右对比视图，直接查看对该文件的改动。

### 4. 加入 .gitignore

在资源管理器右键文件或目录（支持多选），选择「MenuKit：加入 .gitignore」，会在所在 Git 仓库根目录的 `.gitignore` 末尾追加对应路径：

- 文件追加相对路径，目录追加带尾斜杠的路径（如 `logs/`），忽略其下全部内容；
- 已存在的相同条目不会重复写入；
- 写入后提示结果，可直接跳转打开 `.gitignore`。

## 配置

所有功能默认启用，可在 VS Code 设置中搜索 `menu-kit` 按功能单独开关，修改后即时生效：

| 设置项 | 控制功能 | 关闭后的表现 |
| --- | --- | --- |
| `menu-kit.features.mention` | 复制引用 | 隐藏相关右键菜单与命令面板项 |
| `menu-kit.features.format` | 格式化代码 | 注销 Prettier 格式化提供器，「格式化文档」改用其他格式化程序 |
| `menu-kit.features.gitHistory` | 查看文件 Git 历史 | 隐藏相关右键菜单与命令面板项 |
| `menu-kit.features.gitignore` | 加入 .gitignore | 隐藏相关右键菜单与命令面板项 |

## 开发

```bash
npm install
npm run typecheck   # 类型检查
npm run dev         # 构建 dist/extension.js
npm run build       # 构建并打包 .vsix
```

在 VS Code 中按 F5 启动扩展开发宿主即可调试。

## 目录结构

```text
src/
├── extension.ts   # 入口
├── config.ts      # 功能开关配置读取
├── commands.ts    # 命令注册
├── mention.ts     # 引用文本生成
├── git.ts         # Git 命令封装
├── gitHistory.ts  # 文件 Git 历史
├── gitignore.ts   # 加入 .gitignore
├── format.ts      # Prettier 格式化 Provider
└── constants.ts   # 命令 ID
```

## 致谢

感谢以下项目与社区：

- [Prettier](https://prettier.io/)：提供格式化引擎；
- [prettier-plugin-markdown-compact-tables](https://github.com/cudoment/prettier-plugin-markdown-compact-tables)：提供 Markdown 紧凑表格排版；
- [git-liner](https://github.com/crazykun/git-liner)：文件 Git 历史功能的参考；
- [VS Code](https://code.visualstudio.com/) 与扩展社区。

以及所有使用、反馈和建议的朋友。
