# 英语学习工作台（English Learning Workbench）

面向英语初学者的响应式学习工作台：预置《新概念英语》第一册 144 课 + 第二册 96 课索引与双语教学示例对话，集成词汇记忆、分类词库、核心句型、语法知识库、四类习题、影子跟读、AI 口语陪练与手写笔记知识库。纯静态前端，无需构建工具，源码可直接部署到 GitHub Pages 或任意静态服务器。

> 版本：v4.0.0 ｜ 协议：MIT ｜ 详细档案见 [`docs/工作台档案.md`](docs/工作台档案.md)

## 功能一览

| 模块 | 能力 |
|---|---|
| 今日单词 | 默认 30 词可自定义（5–100）；英式 IPA、词性、中文释义、例句、记忆法；行内 🔊 与【朗读全部单词】；点词标记「已掌握 / 待复习」；艾宾浩斯间隔 1/2/4/7/15/30/60 天。共 734 词条 |
| 课文阅读 | 240 课课号宫格直达，想学哪课点哪课；中英逐句对照、逐句英音、全文朗读；可编辑替换为自有教材内容，也可新增任意书籍（如《走遍美国》） |
| 分类词库 / 核心句型 / 语法知识库 | 23 个场景与词性分类 + 专项刷题；47 条核心句型（语法解析 + 拓展变体）；24 条语法（定义 + 正误例句 + 易错点） |
| 习题练习 | 单选 / 英汉互译 / 句型改写 / 听力选择共 50 题，自动批改、逐题解析、错题自动入库 |
| 经典影子跟读 | 逐句原声 → 留白复述 → 录音回放对比；同步影子模式、语速、留白、逐句高亮 |
| 一段话 → 影子跟读 | 粘贴英文自动切句；粘贴中文可由 AI 改写成 A1–A2 英式短句并附译文；一键载入跟读或跳入逐词纠错 |
| AI 口语陪练 | 自由对话、句子批改、跟读纠错三种模式，支持连续语音对话；英式 `en-GB` 朗读回复；反馈简短、只挑最关键的 1–2 点 |
| 我的知识库 | 手写笔记拍照/选图上传（自动压缩、单条 ≤6 张）、在线手写板、文字笔记；分类 / 标签 / 置顶 / 归档；自动索引与全文检索、命中原因高亮 |
| 全局搜索 | 跨词条 / 课文 / 课号 / 句型 / 语法 / 手写笔记索引；新增书籍课文自动可搜 |

## 快速开始（离线即可用）

无需 Node、无需打包，任意静态服务器即可：

```bash
cd english-workbench
python -m http.server 8000
# 浏览器打开 http://127.0.0.1:8000
```

不配置云端时页面自动进入**离线模式**：单词、课文、习题、跟读、手写知识库全部可用，数据暂存浏览器 `localStorage`；跨设备同步与 AI 陪练不可用，顶部会显示「离线模式 · 请按 README 配置 config.js」。

## 启用云端同步与 AI 陪练（可选）

项目使用 WorkBuddy 云服务 SDK 的浏览器公开配置（`publishableKey` 等，非私钥）。接入步骤：

1. 复制示例配置：`cp config.example.js config.js`
2. 在 WorkBuddy 云服务中创建/激活应用环境，取得 `publicConfig` 的 `endpoint`、`oauthRelayBaseUrl`、`publishableKey` 三项公开值（以当前平台实际界面为准）
3. 填入 `config.js`，刷新页面即可启用云端同步、大模型陪练与段落 AI 改写
4. `config.js` 已写入 `.gitignore`，**不要提交到仓库**

### 数据库表结构（示例）

应用使用一个 JSONB 表保存个人空间；建表与最小权限语句如下：

```sql
CREATE TABLE english_spaces (
  space_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE english_spaces ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON TABLE public.english_spaces TO authenticated, anon;

CREATE POLICY english_spaces_select ON english_spaces FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY english_spaces_insert ON english_spaces FOR INSERT TO authenticated, anon WITH CHECK (true);
CREATE POLICY english_spaces_update ON english_spaces FOR UPDATE TO authenticated, anon USING (true) WITH CHECK (true);
```

> ⚠️ **公开部署安全提醒**：上述策略是「凭空间码访问」（`USING(true)`），空间码等同于访问凭证，且未授予 DELETE。若面向不特定公众长期开放，建议改为账号登录 + `owner_id` 行级隔离，不要在公开空间存放敏感内容。源码不含任何私钥，但 `config.js` 绑定你的具体应用空间，请勿泄露或提交。

## 部署到 GitHub Pages

1. 将本目录作为仓库根目录推送到 `main` 分支
2. 仓库 → **Settings** → **Pages** → Build and deployment → Source 选 `Deploy from a branch`，Branch 选 `main`、目录 `/ (root)` → Save
3. 等待部署完成后，用 `https://<用户名>.github.io/<仓库名>/` 打开
4. 若启用云端能力，另需按上节准备你自己的 `config.js`（**不要**把本地 `config.js` 提交到公开仓库；GitHub Pages 只能读取已提交的文件，公开站点建议保持离线模式或改用自有后端）

## 目录结构

```text
english-workbench/
├── index.html          页面外壳与脚本加载顺序
├── styles.css          浅色响应式样式（手机 / 平板 / 桌面）
├── app.js              主应用：云端读写、状态迁移、导航、词汇、习题、搜索、经典跟读
├── coach.js            AI 口语陪练引擎与三模式界面
├── kb.js               我的知识库：手写图片上传、整理、索引与检索
├── para.js             一段话 → 影子跟读切句与 AI 改写
├── lessons.js          新概念 1（144 课）+ 2（96 课）教学示例对话生成
├── curriculum.js       词库、句型、语法、题库数据层
├── config.example.js   云端公开配置示例（需复制为 config.js）
├── docs/工作台档案.md   脱敏版工作台档案（七节 + 验证记录 + UAT 验收单）
└── LICENSE             MIT 协议
```

## 能力边界与版权说明（务必阅读）

1. **课文不是官方原文**：《新概念英语》课文与译文属版权出版物，本仓库不批量复制教材原文。课号与标题按教材通行体系建立，240 篇正文是按每课主题编写的**教学示例对话**；词条、音标、例句、语法讲解与习题解析为教学自编。如需使用正版教材内容，请在课文详情中自行录入你合法持有的文本（仅保存在你的个人空间，不随源码分发）。
2. **发音与语音识别**：
   - 全站请求 `en-GB` 并优选系统英式音色，但**是否真为英音取决于设备是否安装英语（英国）语音包**，「我的」页会显示当前命中的音色，不伪装。
   - 跟读纠错基于浏览器语音识别，只能做「目标句 ↔ 识别文字」的逐词比对（漏词、错词、多词、置信度提示），**测不了音准、重音、连读、语调**，文字吻合度不是发音评分。
   - Chrome / Edge 语音识别需要联网与麦克风授权；失败时页面明确提示并支持手动输入降级。
3. **手写照片不做 OCR**：图片本身无法全文检索，请在笔记里填「手写转录 / 索引关键词」，之后即可按索引搜出。图片在浏览器压缩后随个人空间同步，单条 ≤6 张、全库约 2.7 MB 上限，建议定期导出 JSON 备份。
4. **中文段落 AI 改写**需要已配置云端且登录；未登录时会明确提示原因，可改贴英文直接切句跟读。

## 常见问题

| 现象 | 处理 |
|---|---|
| 页面显示「离线模式 · 请按 README 配置 config.js」 | 正常降级；想启用同步与 AI 就按上节复制并填写 `config.js` |
| 没有英式发音 | 操作系统语言设置中安装「英语（英国）」语音包；在「我的 → 发音音色」核对 |
| 语音识别报错 | 检查麦克风授权与网络；可直接在输入框打字，功能不中断 |
| 换设备想继续上次进度 | 两端打开同一个分享链接（同一空间码）即可 |
| 误删笔记 | 「我的 → 导出 JSON 备份」可定期备份并导入恢复 |

## 协议

MIT License，详见 [`LICENSE`](LICENSE)。使用第三方教材内容、外部 AI 服务或语音包时，请另行遵守各自的使用条款。
