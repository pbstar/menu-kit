<p align="center"><img src="images/icon.png" width="96" alt="Pbstar"></p>

# Pbstar - 代码引用与格式化

面向日常开发：右键快速复制文件、目录或代码片段的引用，并支持 Prettier 一键格式化。

## 功能

### 1. 复制引用

在资源管理器右键文件或目录，或在编辑器中选中代码后右键，复制可直接粘贴到 AI 编程对话的引用：

| 场景 | 菜单 | 剪贴板内容 |
| --- | --- | --- |
| 资源管理器 · 文件/目录 | Pbstar：复制引用资源 | 文件或目录的相对路径 |
| 编辑器 · 选中代码 | Pbstar：复制引用选中内容 | 相对路径 + 行号范围 |

引用格式与 Claude Code 等 AI 编程工具兼容，粘贴到对话输入框即可使用。

### 2. 格式化代码

在编辑器中右键，使用插件内置的最新稳定版 Prettier 格式化：

- **Pbstar：格式化代码**：格式化整个文档；
- **Pbstar：格式化选中内容**：只格式化选区。

会读取项目内的 Prettier 配置文件与 `.editorconfig`，解析器按文件扩展名自动推断。

## 开发

```bash
npm install
npm run typecheck   # 类型检查
npm run compile     # 构建 dist/extension.js
npm run package     # 打包 .vsix
```

在 VS Code 中按 F5 启动扩展开发宿主即可调试。

## 目录结构

```text
src/
├── extension.ts   # 入口
├── commands.ts    # 命令注册
├── mention.ts     # 引用文本生成
├── format.ts      # Prettier 格式化
└── constants.ts   # 命令 ID
```
