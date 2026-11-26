# DS-Visu · 数据结构可视化教学站

面向《数据结构》课程的交互式可视化工具。用实时动画把顺序表、链表等基本结构"跑起来"，配合 C 语言伪代码同步高亮，帮助初学者看懂每一步到底改了什么。

纯前端、免登录、打开即用。

## 功能

### 顺序表

- 随机建表、插入、删除、修改、查找
- 插入/删除时元素的整体后移、前移过程可视化
- 预设演示场景（基础操作、头插尾删）

### 链表（4 种形态）

- 单向链表 / 单向循环链表 / 双向链表 / 双向循环链表，一键切换
- 节点按 `prev | data | next` 三格展示（双向），支持头插、尾插、中间插入、删除、查找
- 插入时新节点先"游离"在目标空隙上方：
  - 前驱 `next` 箭头从左侧指入新节点
  - 后继 `prev` 箭头从右侧绕入新节点（循环链表尾插时为 `head.prev`）
  - 最后一步落入主链，完成连接
- 删除时入边、出边同时红色闪烁断开，随后绕过并释放节点

### 播放控制

- 播放 / 暂停 / 继续 / 单步 / 重置
- 0.5x、1x、1.5x、2x 四档速度
- 快捷键：`Space` 播放/暂停，`→` 单步

> 重置语义：动画未播完 → 回滚到操作前；已播完（操作已提交）→ 只清空动画步骤，不回退数据。

### 其他

- 深浅双主题，跟随系统并记忆到 `localStorage`
- C 语言伪代码面板，当前执行行高亮 + 中文注释
- 桌面与移动端自适应

## 技术栈

| 用途 | 选型 |
| --- | --- |
| 构建 | Vite 6 |
| 框架 | Vue 3（Composition API + `<script setup>`） |
| 语言 | TypeScript（strict） |
| 样式 | TailwindCSS 3 |
| 图标 | lucide-vue-next |
| 可视化 | 纯 SVG + CSS transition，无图表库 |

无 Pinia / Vue Router / 动画库 / 后端服务。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物在 dist/
npm run preview  # 预览构建产物
```

## 目录结构

```
src/
├─ components/
│  ├─ home/       首页、漂浮节点背景、入口卡片
│  ├─ workspace/  工作台、操作面板、播放控制、代码面板
│  └─ canvas/     顺序表 / 链表 SVG 画布
├─ composables/
│  ├─ useSequenceList.ts   顺序表状态与操作（返回 Step[]）
│  ├─ useLinkedList.ts     链表状态与操作（4 种形态）
│  ├─ useAnimation.ts      动画播放引擎
│  └─ useTheme.ts          主题切换
├─ data/          伪代码片段、预设场景
├─ types/         状态与 Step 类型定义
└─ utils/
```

数据结构操作统一返回 `Step[]`，每步包含 `action / codeLine / note`，由动画引擎逐步执行并驱动 SVG 与代码高亮。

## 进度

- [x] 顺序表
- [x] 单向链表、单向循环链表
- [x] 双向链表、双向循环链表
- [ ] 栈、队列
- [ ] 部署上线

PRD 与设计细节见 `PRD.md`、`TechDesign.md`，编码规范见 `AGENTS.md`。
