# 技术设计文档 (Tech Design) — DS-Visu

> **版本**: v1.0  
> **日期**: 2026-11-26  
> **状态**: 已确认

---

## 1. 技术栈

| 分类 | 选型 | 版本 | 说明 |
|------|------|------|------|
| **构建工具** | Vite | 6.x | 极速 HMR，原生 ESM |
| **框架** | Vue 3 | 3.5+ | Composition API，`<script setup>` |
| **语言** | TypeScript | 5.x | 类型安全 |
| **样式** | TailwindCSS | 3.4+ | 原子化 CSS，无需预处理器 |
| **可视化** | 纯 SVG | — | 无额外依赖，CSS 动画驱动 |
| **图标** | Lucide Vue Next | 0.4xx | 轻量图标库 |
| **代码高亮** | 自研行号 + CSS | — | 不需要 highlight.js，只需高亮当前行 |
| **部署** | Trae Deployment | — | 一键静态站部署 |

> **不引入 Pinia / Vuex**：应用简单，组件间状态传递用 `provide/inject` 足够。  
> **不引入 Vue Router**：只有两个页面（首页 / 工作台），用条件渲染切换即可。  
> **不引入后端**：纯前端应用，所有数据在浏览器端处理。

---

## 2. 项目目录结构

```
ds-visu/
├── index.html                    # 入口 HTML
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── public/
│   └── favicon.ico
└── src/
    ├── main.ts                   # 入口文件，挂载 Vue App
    ├── App.vue                   # 根组件，负责页面切换
    ├── style.css                 # Tailwind 指令 + 全局样式
    │
    ├── types/                    # 类型定义
    │   ├── index.ts              # 公共类型导出
    │   ├── sequence-list.ts      # 顺序表相关类型
    │   └── linked-list.ts        # 链表相关类型
    │
    ├── composables/              # 组合式函数（状态 + 逻辑）
    │   ├── useSequenceList.ts    # 顺序表数据结构 + 操作逻辑
    │   ├── useLinkedList.ts      # 链表数据结构 + 操作逻辑
    │   ├── useAnimation.ts       # 动画播放控制（播放/暂停/单步/速度）
    │   └── useCodeHighlight.ts   # 代码高亮 + 注释文本
    │
    ├── data/                     # 静态数据
    │   ├── preset-scenes.ts      # 预设演示场景
    │   └── code-snippets.ts      # C 语言伪代码片段（按操作分段）
    │
    ├── components/               # 可复用组件
    │   ├── home/                 # 首页组件
    │   │   ├── HomeView.vue      # 首页整体
    │   │   ├── FloatingNodes.vue # 动效背景
    │   │   └── EntryCard.vue     # 入口卡片（顺序表/链表）
    │   │
    │   ├── workspace/            # 工作台组件
    │   │   ├── WorkspaceView.vue # 工作台整体布局
    │   │   ├── TabBar.vue        # 顶部 Tab 切换
    │   │   ├── OperationPanel.vue# 左侧操作面板（通用）
    │   │   ├── CanvasArea.vue    # 中间画布区域（容器）
    │   │   └── CodePanel.vue     # 底部代码对照面板
    │   │
    │   ├── canvas/               # 画布内组件
    │   │   ├── SequenceListCanvas.vue  # 顺序表 SVG 渲染
    │   │   ├── LinkedListCanvas.vue    # 链表 SVG 渲染
    │   │   ├── SequenceNode.vue        # 顺序表单个格子
    │   │   └── LinkedListNode.vue      # 链表单个节点
    │   │
    │   └── ui/                   # 通用 UI 组件
    │       ├── Button.vue        # 按钮
    │       ├── Input.vue         # 输入框
    │       ├── SpeedControl.vue  # 速度控制
    │       └── PlayControls.vue  # 播放控制栏
    │
    └── utils/                     # 工具函数
        └── anim.ts                # 动画相关工具（requestAnimationFrame 封装等）
```

---

## 3. 核心架构设计

### 3.1 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                     App.vue                             │
│  (页面切换: HomeView ↔ WorkspaceView)                    │
└────────┬────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│                  WorkspaceView.vue                      │
│  ┌──────────┬──────────────────────┬─────────────────┐  │
│  │Operation │     CanvasArea       │   CodePanel     │  │
│  │  Panel   │  ┌────────────────┐  │                 │  │
│  │          │  │  SVG 画布       │  │  C 语言伪代码   │  │
│  │          │  │  (动画渲染)     │  │  + 行高亮      │  │
│  │          │  └────────────────┘  │                 │  │
│  └────┬─────┴──────────┬───────────┴────────┬────────┘  │
│       │                │                    │           │
│       ▼                ▼                    ▼           │
│  useSequenceList / useLinkedList      useCodeHighlight  │
│  (数据结构操作 + 步骤序列)                               │
│       │                │                                │
│       ▼                ▼                                │
│          useAnimation (播放引擎)                         │
│  ┌──────────────────────────────────┐                   │
│  │  步骤队列 (Step[])               │                   │
│  │  定时器 (setTimeout / rAF)        │                   │
│  │  当前步骤 index                  │                   │
│  └──────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

### 3.2 数据流

```
用户点击按钮
    │
    ▼
OperationPanel 发出事件 → 调用 useSequenceList.insert(i, val)
    │
    ▼
useSequenceList 执行操作逻辑，同时生成 Step[] 步骤序列
    │
    ▼
useAnimation 接收 Step[]，进入"播放"状态
    │
    ▼
定时器每 tick 执行一个 Step：
    ├── 更新数据结构状态 (state.ref)
    ├── 设置当前代码行号 (currentCodeLine.ref)
    ├── 设置操作注释文本 (operationNote.ref)
    └── CanvasArea watch 到数据变化 → 触发 SVG 更新 + CSS 过渡
```

---

## 4. 数据模型

### 4.1 顺序表 (SequenceList)

```typescript
// types/sequence-list.ts

// 顺序表元素
export interface SeqElement {
  value: number | string;
  index: number;       // 当前在表中的下标
  status: 'normal' | 'active' | 'deleting' | 'inserting';
}

// 顺序表完整状态
export interface SequenceListState {
  elements: SeqElement[];
  capacity: number;    // 总容量
  length: number;      // 当前长度
}
```

### 4.2 链表 (LinkedList)

```typescript
// types/linked-list.ts

// 链表节点
export interface ListNode {
  id: string;          // 唯一标识（用于 SVG key）
  value: number | string;
  nextId: string | null;   // 下一节点 id；null 表示尾部
  status: 'normal' | 'active' | 'deleting' | 'inserting' | 'pointer';
  // 可视化位置（由布局算法计算）
  x: number;
  y: number;
}

// 链表完整状态
export interface LinkedListState {
  nodes: Map<string, ListNode>;
  headId: string | null;
  hasHeadNode: boolean;  // 是否带头结点
  length: number;
}
```

### 4.3 动画步骤 (Step)

```typescript
// composables/useAnimation.ts

// 单个动画步骤
export interface Step {
  // 要执行的函数：更新状态
  action: () => void;
  
  // 该步骤对应的代码行号（用于高亮）
  codeLine: number;
  
  // 该步骤的中文注释（显示在代码旁）
  note: string;
  
  // 动画时长（ms），不填则用默认值
  duration?: number;
}
```

### 4.4 C 语言伪代码片段

```typescript
// data/code-snippets.ts

export interface CodeSnippet {
  // 顺序表 - 插入操作伪代码（带行号）
  sequenceListInsert: {
    lines: string[];   // ["1. Status ListInsert(SqList &L, int i, ElemType e) {", ...]
    // 每行对应的说明
    annotations: Record<number, string>;
  };
  // ... 其他操作类似
}
```

---

## 5. 动画系统设计

### 5.1 核心思路

**不使用 GSAP / Framer Motion 等第三方动画库**，原因：
1. 动画本质是 **状态变化 → DOM 更新 → CSS transition**
2. Vue 3 的 `reactive` + `watch` 天然适合驱动这种变化
3. 减少依赖包体积

### 5.2 动画驱动流程

```
Step 队列: [Step1, Step2, Step3, ...]
              │
              ▼
         ┌─────────┐
         │ 定时器   │ ← 根据 speed 计算 delay
         └────┬────┘
              │ 每次 tick
              ▼
    ┌────────────────────┐
    │ 1. 执行 step.action │ → 更新 reactive state
    │ 2. 设置 codeLine   │ → 更新代码高亮
    │ 3. 设置 note       │ → 更新注释文本
    │ 4. 等待 duration   │
    └────────────────────┘
              │
              ▼
         下一个 Step
```

### 5.3 速度控制

```typescript
// 速度倍率 → 动画时长缩放
const SPEED_MAP = {
  '0.5x': 2000,   // 基础间隔 2000ms
  '1x':   1000,
  '1.5x': 667,
  '2x':   500,
} as const;
```

### 5.4 暂停/单步实现

- **暂停**: 记录当前 step index，清除定时器
- **单步**: 执行一次 tick，不自动继续
- **继续**: 从暂停位置恢复定时器

---

## 6. SVG 可视化设计

### 6.1 顺序表渲染

```
┌────────────────────────────────────────────────────────┐
│  下标:    [0]   [1]   [2]   [3]   [4]   [5]   [6]   [7]  │  ← capacity = 8
│           ↓     ↓     ↓     ↓     ↓     ↓     ↓     ↓  │
│         ┌─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┐│
│  数组框: │  5  │  7  │  1  │  99 │  3  │     │     │     ││
│         └─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┘│
│  length = 5  ▲                              ▲            │
│              └──── 已有元素 ────┘  └── 空槽位 ──┘         │
└────────────────────────────────────────────────────────┘
```

- 元素矩形用 `fill` 控制颜色（蓝色默认 / 黄色高亮）
- 插入时用 `transition: all 300ms` 让元素平滑右移
- 被删除元素添加 `opacity: 0` + `transform: scale(0.8)` 淡出

### 6.2 链表渲染（带头结点示例）

```
  head ──▶ [■] ──▶ [5] ──▶ [7] ──▶ [1] ──▶ [3] ──▶ null
           │       │       │       │       │
           ▼       ▼       ▼       ▼       ▼
         头结点   节点1    节点2    节点3    节点4
```

- 每个节点：左半（值域）+ 右半（指针域）
- 节点位置由布局算法计算（水平排列，间距固定）
- 箭头用 SVG `<path>` + `marker-end` 绘制
- 头指针用红色文字 "head" + 箭头指向头结点
- 节点位置变化时，CSS `transform: translateX()` 过渡

### 6.3 链表布局算法

```typescript
// 给定 nodes Map 和 headId，计算每个节点的 x, y 坐标
function layoutLinkedList(nodes: Map<string, ListNode>, headId: string | null) {
  const NODE_WIDTH = 72;
  const NODE_HEIGHT = 48;
  const GAP = 24;  // 节点间距
  const START_X = 60;
  const Y = 100;
  
  let currentId = headId;
  let index = 0;
  
  while (currentId) {
    const node = nodes.get(currentId);
    if (node) {
      node.x = START_X + index * (NODE_WIDTH + GAP);
      node.y = Y;
      index++;
      currentId = node.nextId;
    }
  }
}
```

---

## 7. 组合式函数设计

### 7.1 useAnimation — 播放引擎

```typescript
// composables/useAnimation.ts
export function useAnimation() {
  const isPlaying = ref(false);
  const isPaused = ref(false);
  const currentStepIndex = ref(-1);
  const speed = ref<SpeedKey>('1x');
  
  let steps: Step[] = [];
  let timerId: number | null = null;
  
  // 开始播放一组步骤
  function play(newSteps: Step[]) { ... }
  
  // 暂停
  function pause() { ... }
  
  // 单步执行
  function step() { ... }
  
  // 重置
  function reset() { ... }
  
  // 设置速度
  function setSpeed(s: SpeedKey) { ... }
  
  return { isPlaying, isPaused, currentStepIndex, speed, play, pause, step, reset, setSpeed };
}
```

### 7.2 useSequenceList — 顺序表操作

```typescript
// composables/useSequenceList.ts
export function useSequenceList() {
  const state = ref<SequenceListState>({ ... });
  
  // 每个操作返回 Step[] 步骤序列
  function init(capacity: number): Step[] { ... }
  function insert(index: number, value: number | string): Step[] { ... }
  function remove(index: number): Step[] { ... }
  function update(index: number, value: number | string): Step[] { ... }
  function find(value: number | string): Step[] { ... }
  
  // 直接生成随机数据（无动画）
  function randomFill(count: number, capacity: number): void { ... }
  
  return { state, init, insert, remove, update, find, randomFill };
}
```

### 7.3 useLinkedList — 链表操作

```typescript
// composables/useLinkedList.ts
export function useLinkedList() {
  const state = ref<LinkedListState>({ ... });
  
  function init(hasHeadNode: boolean): Step[] { ... }
  function createByHeadInsert(values: (number | string)[]): Step[] { ... }
  function createByTailInsert(values: (number | string)[]): Step[] { ... }
  function insert(index: number, value: number | string): Step[] { ... }
  function remove(index: number): Step[] { ... }
  function find(value: number | string): Step[] { ... }
  
  return { state, init, createByHeadInsert, createByTailInsert, insert, remove, find };
}
```

---

## 8. 构建与部署

### 8.1 开发

```bash
# 安装依赖
npm install

# 启动开发服务器（Vite 默认 http://localhost:5173）
npm run dev

# 类型检查
npm run type-check
```

### 8.2 构建

```bash
npm run build    # 输出到 dist/ 目录
npm run preview  # 本地预览构建产物
```

### 8.3 部署

使用 Trae 内置 deployment 插件，将 `dist/` 目录一键部署为静态网站。

---

## 9. 关键设计决策记录 (ADR)

| # | 决策 | 选择 | 理由 |
|---|------|------|------|
| 1 | 动画库 | 不用第三方，纯 CSS transition | 动画可分解为状态变化，Vue 响应式驱动足够 |
| 2 | 状态管理 | 不用 Pinia，用 composables + provide/inject | 应用规模小，组件层级不深 |
| 3 | 路由 | 不用 Vue Router，条件渲染切换 | 只有两个页面，router 增加不必要的复杂度 |
| 4 | 代码高亮 | 自研，只高亮当前行 | highlight.js 太重，我们只需要行号 + 当前行样式 |
| 5 | 链表节点位置 | 每次变化重新布局算法计算 | 节点顺序变化后重新排列，简单可靠 |
| 6 | 速度控制 | 用定时器间隔实现 | 简单直接，不需要 requestAnimationFrame 精确计时 |
| 7 | 图标 | Lucide Vue Next | 轻量、风格一致、Tree-shakeable |
