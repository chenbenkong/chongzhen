# chongzhen

> 「崇祯直聘」相关项目的主仓库 / 开发工作区 —— 含大量开发调试产物与设计文档，**可运行的游戏版本见子仓库 `chongzhen-game`**。

## 项目简介

本仓库（`chongzhen`）是「崇祯直聘」相关项目的**主仓库 / 工作区**，主要用于存放开发过程中的调试输出、脚本与产品设计文档。**根目录并不包含可独立在浏览器中直接运行的 `index.html`**，因此本仓库**未启用 GitHub Pages、无法作为静态站点部署**。

真正可玩、可运行的游戏实现位于子目录 **`chongzhen-game/`**，该目录已作为独立仓库 **[chongzhen-game](https://github.com/chenbenkong/chongzhen-game)** 单独部署到 GitHub Pages。

## 仓库内容说明

根目录主要包括：

- **调试 / 诊断产物**：大量 `.txt`（如 `ab2.txt`、`verify_e2e*.txt`、`react_out.txt`）、`.cjs` / `.mjs`（如 `check_lines.cjs`、`diag_node*.mjs`、`read_v9.cjs`）等运行与诊断输出日志、脚本。
- **转换 / 辅助脚本**：如 `convert-md-to-ts.js`、`update-seduction.js`、`update-seduction2.js`、`fetch.js`。
- **产品设计文档**：`事件11.md`、`chongzhen线事件汇总.docx` 等事件线与设计说明（`.md` / `.docx`）。
- **界面截图**：`01-menu.png`、`02-fail.png`、`02-game.png`、`03-after-next.png` 等。
- **实际游戏代码（子目录）**：`chongzhen-game/`。

> ⚠️ 本仓库含众多 AI 编码助手 / 代理的配置目录（`.claude`、`.codebuddy`、`.augment`、`.windsurf` 等），均为开发辅助元数据，与游戏运行无关。

## 技术栈

- 运行时：Node.js（调试 / 转换脚本使用 CommonJS `.cjs` 与 ESM `.mjs`）。
- 游戏本体：见子仓库 `chongzhen-game`（独立部署，技术栈以其 README 为准）。

## 目录结构（概览）

```text
chongzhen/
├── chongzhen-game/      # 真正可运行的游戏（已作为独立仓库部署）
├── *.txt                # 调试 / 验证输出日志
├── *.cjs / *.mjs        # 调试与诊断脚本
├── *.js                 # 转换 / 辅助脚本（如 MDX→TS、文案更新）
├── 事件11.md            # 事件线设计文档
├── chongzhen线事件汇总.docx  # 汇总设计文档
├── 0*.png               # 界面截图
└── .<agent>/            # 各类 AI 编码助手配置目录（元数据）
```

## 本地运行

本仓库**不是可运行版本**。请前往可运行版本：

1. 游戏本体（推荐）：
   ```bash
   # 克隆独立部署的游戏仓库
   git clone https://github.com/chenbenkong/chongzhen-game.git
   cd chongzhen-game
   # 按该仓库 README 安装依赖并启动
   ```
2. 在线试玩：见 **[chongzhen-game](https://github.com/chenbenkong/chongzhen-game)** 的 GitHub Pages 地址。

如仅需查阅本仓库内的设计文档或调试脚本，可直接阅读根目录对应的 `.md` / `.docx` / `.txt` 文件，无需构建。

## 在线演示

- 本仓库：未部署（未启用 GitHub Pages，根目录无可运行 `index.html`）。
- 可运行版本：见 **[chongzhen-game](https://github.com/chenbenkong/chongzhen-game)** 仓库的 GitHub Pages。

## 说明 / 备注

- 这是「崇祯直聘」项目的**开发工作区 / 主仓库**，沉淀调试与文档，并非发布产物。
- 若要游玩或二次开发，请以 `chongzhen-game` 子仓库为准。
- 根目录大量 `.txt` / `.cjs` / `.mjs` 为过程产物，可忽略或用于排查历史问题。
