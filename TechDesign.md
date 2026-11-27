# 技术设计文档 (Tech Design) — DS-Visu

> **版本**: v2.4  
> **日期**: 2026-11-27  
> **状态**: 已实现（顺序表 / 链表 / 栈 / 队列 / 栈的应用 / 二叉树 / 排序 / 图 / 查找）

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
    │   ├── sequence-list.ts      # 顺序表
    │   ├── linked-list.ts        # 链表（4 种形态）
    │   ├── stack.ts              # 顺序栈 / 链栈
    │   ├── queue.ts              # 循环队列 / 链队列
    │   ├── application.ts        # 括号匹配 / 表达式转换
    │   ├── tree.ts               # 二叉树与四种遍历
    │   ├── sort.ts               # 5 种排序
    │   ├── graph.ts              # 无向带权图 DFS / BFS / Prim / Kruskal / Dijkstra
    │   ├── search.ts             # 顺序 / 二分 / BST / 哈希查找
    │   └── animation.ts          # Step / 速度 / 动画状态
    │
    ├── composables/              # 组合式函数（状态 + 逻辑）
    │   ├── useSequenceList.ts    # 顺序表数据结构 + 操作逻辑
    │   ├── useLinkedList.ts      # 链表数据结构 + 操作逻辑
    │   ├── useStack.ts           # 顺序栈 / 链栈
    │   ├── useQueue.ts           # 循环队列 / 链队列
    │   ├── useTree.ts            # 二叉树四种遍历
    │   ├── useSort.ts            # 5 种排序算法
    │   ├── useGraph.ts           # 无向带权图 DFS / BFS / Prim / Kruskal / Dijkstra
    │   ├── useSearch.ts          # 顺序 / 二分 / BST / 哈希查找
    │   ├── useStudyTools.ts      # 书签 / 学习笔记（localStorage）
    │   ├── useBracketMatch.ts    # 括号匹配
    │   ├── useExpressionConvert.ts # 中缀 → 后缀 / 前缀
    │   ├── usePolishConvert.ts   # 后缀 / 前缀 → 中缀
    │   ├── useAnimation.ts       # 动画播放控制（播放/暂停/单步/速度）
    │   ├── useCodeLanguage.ts    # C / Python 伪代码语言切换（localStorage）
    │   └── useTheme.ts           # 深浅主题切换
    │
    ├── data/                     # 静态数据
    │   ├── code-snippets.ts      # 顺序表伪代码
    │   ├── code-snippets-linked-list.ts # 链表伪代码
    │   ├── code-snippets-stack.ts       # 栈伪代码 + 预设场景
    │   ├── code-snippets-queue.ts       # 队列伪代码 + 预设场景
    │   ├── code-snippets-app.ts         # 应用伪代码 + 预设输入
    │   ├── code-snippets-tree.ts        # 二叉树伪代码 + 预设树
    │   ├── code-snippets-sort.ts        # 排序伪代码 + 示例数据
    │   ├── code-snippets-graph.ts       # 图伪代码 + 预设图
    │   └── code-snippets-search.ts      # 查找伪代码 + 预设数据
    │
    ├── components/               # 可复用组件
    │   ├── home/                 # 首页组件
    │   │   ├── HomeView.vue      # 首页整体
    │   │   ├── FloatingNodes.vue # 动效背景
    │   │   └── EntryCard.vue     # 入口卡片（9 个模块）
    │   │
    │   ├── workspace/            # 工作台组件
    │   │   ├── WorkspaceView.vue # 工作台整体布局 + Tab 切换
    │   │   ├── OperationPanel.vue        # 顺序表 / 链表操作面板
    │   │   ├── StackOperationPanel.vue   # 栈操作面板
    │   │   ├── QueueOperationPanel.vue   # 队列操作面板
    │   │   ├── ApplicationOperationPanel.vue # 栈的应用面板
    │   │   ├── TreeOperationPanel.vue    # 二叉树操作面板
    │   │   ├── SortOperationPanel.vue    # 排序操作面板
    │   │   ├── GraphOperationPanel.vue   # 图操作面板
    │   │   ├── SearchOperationPanel.vue  # 查找操作面板
    │   │   ├── CodePanel.vue     # 底部代码对照面板
    │   │   └── PlayControls.vue  # 播放控制栏
    │   │
    │   ├── canvas/               # 画布内组件
    │   │   ├── SequenceListCanvas.vue  # 顺序表 SVG 渲染
    │   │   ├── LinkedListCanvas.vue    # 链表 SVG 渲染
    │   │   ├── StackCanvas.vue         # 顺序栈 / 链栈
    │   │   ├── QueueCanvas.vue         # 循环队列 / 链队列
    │   │   ├── BracketCanvas.vue       # 括号匹配
    │   │   ├── ExpressionCanvas.vue    # 中缀转前后缀
    │   │   ├── PolishCanvas.vue        # 前后缀转中缀
    │   │   ├── TreeCanvas.vue          # 二叉树
    │   │   ├── SortCanvas.vue          # 排序柱状图
    │   │   ├── GraphCanvas.vue         # 无向图 + 存储结构
    │   │   ├── ArraySearchCanvas.vue   # 顺序 / 二分查找数组
    │   │   ├── BstSearchCanvas.vue     # 二叉搜索树查找
    │   │   └── HashSearchCanvas.vue    # 哈希表（链地址法）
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
│  各结构 composables (useXxx)           CodePanel 计算属性   │
│  (数据结构操作 + 返回 Step[])                            │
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
OperationPanel 发出事件 → 调用对应 useXxx 的操作（如 insert / push / traverse）
    │
    ▼
composable 执行操作逻辑，同时生成 Step[] 步骤序列
    │
    ▼
useAnimation 接收 Step[]，进入"播放"状态
    │
    ▼
定时器每 tick 执行一个 Step：
    ├── 调用 action() 更新结构状态与当前注释
    ├── CodePanel 根据 currentIndex 高亮对应 codeLine
    └── Canvas watch 到数据变化 → 触发 SVG 更新 + CSS 过渡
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

### 4.4 C / Python 伪代码片段

```typescript
// data/code-snippets.ts
export interface CodeSnippet {
  lines: string[];    // C 伪代码，行号从 1 开始，与 Step.codeLine 对应
  python?: string[];  // Python 版本，行数必须与 lines 严格一致
}
```

> 两种语言共用同一套 `Step.codeLine`，因此 `python` 数组必须与 `lines` 等长；C 中纯 `}` 行在 Python 侧用注释或空行占位，保证高亮行号不偏移。

### 4.5 其他结构（栈 / 队列 / 二叉树）

```typescript
// types/stack.ts
export type StackKind = 'sequential' | 'linked';
export interface StackState {
  kind: StackKind;
  capacity: number;
  elements: StackElement[];          // 顺序栈：0 → 栈顶
  top: number;                       // -1 表示空栈
  nodes: Record<string, StackNode>;  // 链栈
  topId: string | null;
  length: number;
}

// types/queue.ts
export type QueueKind = 'circular' | 'linked';
export interface QueueState {
  kind: QueueKind;
  capacity: number;
  elements: QueueElement[];          // 循环队列已占用槽位
  front: number;
  rear: number;                      // 队尾下一空位
  nodes: Record<string, QueueNode>;  // 链队列
  frontId: string | null;
  rearId: string | null;
  length: number;
}

// types/tree.ts
export type TreeTraversal = 'preorder' | 'inorder' | 'postorder' | 'levelorder';
export interface TreeNode {
  id: string;
  value: number | string;
  leftId: string | null;
  rightId: string | null;
  status: 'normal' | 'visiting' | 'visited' | 'queued';
}
export interface TreeState {
  rootId: string | null;
  nodes: Record<string, TreeNode>;
  visitOrder: (number | string)[];   // 实时遍历序列
}
```

### 4.6 排序（Sort）

```typescript
// types/sort.ts
export type SortAlgorithm = 'bubble' | 'selection' | 'insertion' | 'quick' | 'heap';
export type SortBarStatus = 'normal' | 'comparing' | 'swapping' | 'pivot' | 'sorted';

export interface SortBar {
  id: string;
  value: number;
  status: SortBarStatus;
}

export interface SortState {
  bars: SortBar[];        // 下标即柱子位置，排序时交换 value
  algorithm: SortAlgorithm;
  comparisons: number;    // 比较次数
  swaps: number;          // 交换 / 移动次数
}
```

### 4.7 图（Graph）

```typescript
// types/graph.ts
export type GraphKind = 'matrix' | 'list';                // 存储结构
export type GraphNodeStatus = 'normal' | 'visiting' | 'visited' | 'queued';
export type GraphAlgorithm = 'dfs' | 'bfs';
export type GraphOpType = 'init' | GraphAlgorithm;

export interface GraphNode {
  id: string;
  label: string;
  x: number;              // 预设固定坐标
  y: number;
  status: GraphNodeStatus;
}

export type GraphEdgeStatus = 'normal' | 'candidate' | 'selected' | 'rejected';

export interface GraphEdge {
  id: string;
  from: string;
  to: string;             // 无向边，from / to 不分方向
  weight: number;
  status: GraphEdgeStatus;
}

export interface GraphState {
  kind: GraphKind;
  nodes: GraphNode[];
  edges: GraphEdge[];
  algorithm: GraphAlgorithm;  // 最近一次运行的算法
  startId: string | null;
  visitOrder: string[];   // 访问序列
  dfsStack: string[];     // DFS 递归栈
  bfsQueue: string[];     // BFS 辅助队列
  distance: Record<string, number>;  // Dijkstra 距离，-1 表示 ∞
}
```

### 4.8 查找（Search）

```typescript
// types/search.ts
export type SearchKind = 'sequential' | 'binary' | 'bst' | 'hash';
export type SearchCellStatus = 'normal' | 'comparing' | 'found' | 'excluded';
export type BstNodeStatus = 'normal' | 'visiting' | 'found';
export type SearchOpType = 'init' | SearchKind;

export interface SearchCell { id: string; value: number; status: SearchCellStatus; }

export interface BstNode {
  id: string;
  value: number;
  leftId: string | null;
  rightId: string | null;
  status: BstNodeStatus;
}

export interface BstState {
  rootId: string | null;
  nodes: Record<string, BstNode>;
  searchPath: number[];   // 查找路径上的结点值
  foundId: string | null;
}

export interface HashBucket {
  index: number;
  entries: { key: number; status: SearchCellStatus }[];  // 链地址法
  status: SearchCellStatus;
}

export interface SearchState {
  kind: SearchKind;
  cells: SearchCell[];        // 顺序 / 二分
  target: number | null;
  foundIndex: number | null;  // null 未查 / -1 失败 / >=0 命中下标
  low: number;
  high: number;
  mid: number;
  comparisons: number;        // 三种视图共用
  bst: BstState;
  hash: { buckets: HashBucket[]; found: boolean | null };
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

### 6.4 二叉树渲染

```
             root
             (1)
           /     \
         (2)     (3)
         / \     / \
       (4) (5) (6) (7)
```

- 水平坐标 = 中序遍历序号 × 水平间距；垂直坐标 = 深度 × 层距
- 先画父子连线（`<line>`），再画圆形结点（`<circle>` + `<text>`）
- 结点颜色按 `status`：普通蓝 / 访问中黄 / 已访问绿 / 已入队紫
- 画布底部一行显示 `visitOrder` 遍历序列
- 水平按中序排布可保证任意形态（含斜树）都不重叠，画布高度随最大深度自适应

### 6.5 排序柱状图渲染

- 柱子按下标水平排列，宽度固定，高度 = `value / maxValue × 最大高度`
- 排序过程中不移动柱子，只交换 `value`，靠 `y` / `height` 的 CSS transition 形成高度变化动画
- 颜色区分：未排序蓝 / 比较中黄 / 交换红 / 枢轴紫 / 已归位绿
- 顶部信息行显示算法名、比较次数与交换 / 移动次数
- 数据规模默认 8 个，画布宽度随数据量自适应

### 6.6 图画布与存储结构渲染

- 顶点坐标由预设数据提供，遍历过程中位置不变，只按 `status` 改变填充 / 描边颜色
- 无向边用直线绘制，不画箭头；边中点显示权值标签
- 边颜色：已选绿、候选黄虚线、舍弃红虚线；普通边按两端结点状态着色
- 起点用虚线圆环标记
- 画布下方依次显示：访问序列、DFS 递归栈、BFS 辅助队列、Dijkstra 距离表、当前存储结构
- 存储结构：
  - 邻接矩阵：`n × n` 表格，行列头为顶点标签，非零格显示边权并高亮
  - 邻接表：每行「顶点 → 邻接点(权值)…」，无边时显示 `NULL`
- 遍历时栈 / 队列内容用圆角小标签横向排列，直观看到压栈、出栈与入队、出队

### 6.7 查找画布渲染

- **数组视图（顺序 / 二分）**：单元格横向排列（54 × 50），比较中黄、命中绿、已排除灰
  - 顺序查找在单元格下方显示扫描指针 `i`
  - 二分查找在单元格上方画当前区间括号 `[low, high]`，下方显示 `mid` 指针
- **二叉搜索树**：复用二叉树布局（中序序号定 x、深度定 y），路径结点变黄、命中变绿，底部显示查找路径
- **哈希表**：7 个桶纵向排列，左侧为桶下标徽标，右侧为单链结点；先高亮目标桶，再沿链逐个比较，链尾显示 `NULL`
- 三种视图顶部统一显示算法名、数据规模与比较次数，底部显示查找成功 / 失败结果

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

### 7.4 useStack / useQueue — 栈与队列

```typescript
// composables/useStack.ts
export function useStack(initialKind: StackKind = 'sequential') {
  const state = reactive<StackState>({ ... });
  const currentCode = ref<'init' | 'push' | 'pop' | 'peek'>('init');
  const currentNote = ref<string>('');

  function setKind(kind: StackKind): void { ... }        // 保留元素切换实现
  function quickBuild(values: (number | string)[]): void { ... }
  function push(value: number | string): Step[] { ... }
  function pop(): Step[] { ... }
  function peek(): Step[] { ... }
  function clear(): void { ... }

  return { state, currentCode, currentNote, setKind, quickBuild, push, pop, peek, clear };
}

// composables/useQueue.ts —— 与 useStack 对称
export function useQueue(initialKind: QueueKind = 'circular') {
  // enqueue / dequeue / getFront / quickBuild / setKind / clear
}
```

### 7.5 useTree — 二叉树遍历

```typescript
// composables/useTree.ts
export function useTree() {
  const state = reactive<TreeState>({ rootId: null, nodes: {}, visitOrder: [] });
  const currentCode = ref<TreeOpType>('init');
  const currentNote = ref<string>('');

  function buildFromLevelOrder(values: (number | string | null)[]): void { ... }
  function buildPreset(presetId: string): void { ... }
  function randomTree(): void { ... }
  function preorder(): Step[] { ... }
  function inorder(): Step[] { ... }
  function postorder(): Step[] { ... }
  function levelorder(): Step[] { ... }   // 队列模拟 + queued 状态
  function traverse(type: TreeTraversal): Step[] { ... }

  return { state, currentCode, currentNote, /* 上述方法 */ };
}
```

### 7.6 应用类 composables

```typescript
// composables/useBracketMatch.ts
// state: input / chars / stack / result；run(): Step[]

// composables/useExpressionConvert.ts
// 中缀 → 后缀 / 前缀；setInput / setTarget / run(): Step[]

// composables/usePolishConvert.ts
// 后缀 / 前缀 → 中缀；setInput / setTarget / run(): Step[]
```

### 7.7 useSort — 排序算法

```typescript
// composables/useSort.ts
export function useSort() {
  const state = reactive<SortState>({ bars: [], algorithm: 'bubble', comparisons: 0, swaps: 0 });
  const currentCode = ref<SortOpType>('init');

  function quickBuild(values: number[]): void { ... }
  function buildPreset(presetId: string): void { ... }
  function randomData(count?: number): void { ... }
  function bubble(): Step[] { ... }
  function selection(): Step[] { ... }
  function insertion(): Step[] { ... }
  function quick(): Step[] { ... }
  function heap(): Step[] { ... }
  function run(algorithm: SortAlgorithm): Step[] { ... }

  return { state, currentCode, currentNote, /* 上述方法 */ };
}
```

> 生成步骤时用局部数组模拟，`action` 中再修改 reactive state；注意用 `const` 捕获循环下标，避免闭包引用被后续递增改变。

### 7.8 useGraph — 图的遍历 / 生成树 / 最短路径

```typescript
// composables/useGraph.ts
export function useGraph() {
  const state = reactive<GraphState>({
    kind: 'matrix', nodes: [], edges: [], algorithm: 'dfs', startId: null,
    visitOrder: [], dfsStack: [], bfsQueue: [], distance: {},
  });
  const currentCode = ref<GraphOpType>('init');

  function buildPreset(presetId: string): void { ... }   // 加载带权预设图
  function setKind(kind: GraphKind): void { ... }        // 切换存储结构
  function setStart(id: string): void { ... }            // 切换起点并清空痕迹
  function clear(): void { ... }
  function dfs(): Step[] { ... }                         // 递归模拟：进入压栈，回溯出栈
  function bfs(): Step[] { ... }                         // 队列模拟：入队 queued，出队 visiting
  function prim(): Step[] { ... }                        // 候选边取最小，扩展生成树
  function kruskal(): Step[] { ... }                     // 边按权升序 + 并查集判环
  function dijkstra(): Step[] { ... }                    // 初始化距离 + 逐轮选最近点 + 松弛
  function run(algorithm: GraphAlgorithm): Step[] { ... }

  return { state, currentCode, currentNote, /* 上述方法 */ };
}
```

> 邻居顺序按 `edges` 数组出现顺序收集；DFS 用局部 `visited` 集合做递归生成，BFS 用局部队列生成；Prim 用局部集合记录树内顶点，Kruskal 用局部并查集，Dijkstra 用局部 `dist` 数组。`action` 只负责改状态与辅助结构。

### 7.9 useSearch — 四种查找

```typescript
// composables/useSearch.ts
export function useSearch() {
  const state = reactive<SearchState>({
    kind: 'sequential', cells: [], target: null, foundIndex: null,
    low: -1, high: -1, mid: -1, comparisons: 0,
    bst: { rootId: null, nodes: {}, searchPath: [], foundId: null },
    hash: { buckets: [], found: null },
  });
  const currentCode = ref<SearchOpType>('sequential');

  function buildPreset(presetId: string): void { ... }   // 按 kind 分发预设
  function setKind(kind: SearchKind): void { ... }        // 切换方法 / 视图
  function setTarget(value: number): void { ... }
  function randomData(): void { ... }
  function clear(): void { ... }
  function sequentialSearch(target: number): Step[] { ... }
  function binarySearch(target: number): Step[] { ... }
  function bstSearch(target: number): Step[] { ... }
  function hashSearch(target: number): Step[] { ... }
  function run(): Step[] { ... }                          // 按 kind 分发

  return { state, currentCode, currentNote, /* 上述方法 */ };
}
```

> 二分查找要求升序，切换方法时自动排序；BST 按插入顺序建树，可形成平衡树或斜树；哈希表固定 7 个桶，冲突用链地址法。

### 7.10 useStudyTools — 书签与笔记

```typescript
// composables/useStudyTools.ts
export function useStudyTools() {
  // 模块级单例：bookmarks / notes 在首页与工作台之间共享
  const bookmarks = ref<StudyTabKey[]>(loadBookmarks());
  const notes = reactive<Record<StudyTabKey, string>>(loadNotes());

  // 模块级 watch，不随组件卸载销毁，保证 localStorage 持续写入
  watch(bookmarks, save, { deep: true });
  watch(notes, save, { deep: true });

  function isBookmarked(tab: string): boolean { ... }
  function toggleBookmark(tab: string): void { ... }

  return { bookmarks, notes, isBookmarked, toggleBookmark };
}
```

> 笔记通过 `v-model="notes[activeTab]"` 直接写入 reactive 对象；书签按模块 Tab 存储，首页读取同一份单例渲染「我的收藏」。localStorage 键为 `ds-visu-bookmarks` 与 `ds-visu-notes`。

### 7.11 useCodeLanguage — 伪代码语言切换

```typescript
// composables/useCodeLanguage.ts
export type CodeLanguage = 'c' | 'python';

const language = ref<CodeLanguage>(load());
watch(language, (v) => localStorage.setItem('ds-visu-code-lang', v));

export function useCodeLanguage() {
  function setLanguage(lang: CodeLanguage): void { language.value = lang; }
  return { language, setLanguage };
}
```

> CodePanel 的 `codeData` 仍返回 C 片段；`displayLines` 在语言为 Python 且 `snippet.python` 存在时改用 Python 数组，否则回退 C。两种语言行号一一对应，`Step.codeLine` 无需改动即可同步高亮。localStorage 键为 `ds-visu-code-lang`。

---

## 8. 构建与部署

### 8.1 开发

```bash
# 安装依赖
npm install

# 启动开发服务器（Vite 默认 http://localhost:5173）
npm run dev

# 类型检查 + 构建（vue-tsc -b && vite build）
npm run build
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
| 8 | 二叉树布局 | 中序序号定 x、深度定 y | 无需额外布局库，任意形态不重叠 |
| 9 | 二叉树建树 | 层序数组（`2i+1 / 2i+2`） | 便于预设与随机生成，代码直观 |
| 10 | 排序柱状图 | 柱子位置固定，交换 value | 高度过渡更自然，DOM key 稳定 |
| 11 | 图顶点布局 | 预设固定坐标 + 无向直线 | 小规模教学图无需布局算法，动画中位置稳定便于观察栈 / 队列变化 |
| 12 | 查找模块合并在一个 Tab | 四种方法共用 `SearchState`，按 kind 切换视图 | 复用播放 / 代码面板 / 快照回滚，避免四套重复的状态管理 |
