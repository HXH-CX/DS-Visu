# AGENTS.md — AI 代理指令

> 本文件指导所有参与 DS-Visu 项目实现的 AI 编码代理。  
> 在开始任何编码工作前，请先阅读此文件 + `PRD.md` + `TechDesign.md`。

---

## 1. 项目一句话介绍

**DS-Visu** 是一个面向大学生的数据结构可视化教学站（纯前端）。当前已覆盖顺序表、链表（4 种）、栈（2 种）、队列（2 种）、栈的应用（括号匹配 / 表达式转换）、二叉树（4 种遍历）、排序（5 种算法）、图（DFS / BFS / Prim / Kruskal / Dijkstra）与查找（顺序 / 二分 / BST / 哈希），核心是：SVG 画布实时渲染数据结构 + 可播放/暂停/单步/调速的动画系统 + C / Python 伪代码同步高亮。

---

## 2. 技术栈（严格遵守）

| 用途 | 选型 | 版本约束 |
|------|------|----------|
| 构建 | Vite | 6.x |
| 框架 | Vue 3 | 3.5+，**必须用 Composition API + `<script setup>`** |
| 语言 | TypeScript | 5.x，**严格模式 (`strict: true`)** |
| 样式 | TailwindCSS | 3.4+ |
| 图标 | lucide-vue-next | 最新版 |
| 可视化 | 纯 SVG | **不引入 d3 / echarts / vis.js** |

### 禁止引入的依赖

- ❌ Pinia / Vuex（用 composables + provide/inject）
- ❌ Vue Router（只有两个页面，`v-if` 切换）
- ❌ GSAP / Framer Motion（用 CSS transition）
- ❌ highlight.js / prism.js（只需要行号 + 单行高亮）
- ❌ Element Plus / Ant Design（自定义简洁 UI）
- ❌ 任何后端框架（纯前端）

---

## 3. 项目目录结构（严格遵守）

```
src/
├── main.ts
├── App.vue
├── style.css                 # 只放 Tailwind 指令 + 极少量全局样式
│
├── types/
│   ├── index.ts              # 统一导出
│   ├── sequence-list.ts
│   ├── linked-list.ts
│   ├── stack.ts
│   ├── queue.ts
│   ├── application.ts        # 括号匹配 / 表达式转换
│   ├── tree.ts               # 二叉树与四种遍历
│   ├── sort.ts               # 5 种排序
│   ├── graph.ts              # 无向图 DFS / BFS
│   ├── search.ts             # 顺序 / 二分 / BST / 哈希查找
│   └── animation.ts          # Step / 速度 / 动画状态
│
├── composables/              # 每个文件导出一个 useXxx 函数
│   ├── useSequenceList.ts
│   ├── useLinkedList.ts
│   ├── useStack.ts
│   ├── useQueue.ts
│   ├── useTree.ts
│   ├── useSort.ts
│   ├── useGraph.ts
│   ├── useSearch.ts
│   ├── useStudyTools.ts
│   ├── useBracketMatch.ts
│   ├── useExpressionConvert.ts
│   ├── usePolishConvert.ts
│   ├── useAnimation.ts
│   ├── useCodeLanguage.ts
│   └── useTheme.ts
│
├── data/
│   ├── code-snippets.ts              # 顺序表伪代码
│   ├── code-snippets-linked-list.ts  # 链表伪代码
│   ├── code-snippets-stack.ts        # 栈伪代码 + 预设场景
│   ├── code-snippets-queue.ts        # 队列伪代码 + 预设场景
│   ├── code-snippets-app.ts          # 应用伪代码 + 预设输入
│   ├── code-snippets-tree.ts         # 二叉树伪代码 + 预设树
│   ├── code-snippets-sort.ts         # 排序伪代码 + 示例数据
│   ├── code-snippets-graph.ts        # 图伪代码 + 预设图
│   └── code-snippets-search.ts       # 查找伪代码 + 预设数据
│
├── components/
│   ├── home/
│   │   ├── HomeView.vue
│   │   ├── FloatingNodes.vue
│   │   └── EntryCard.vue
│   ├── workspace/
│   │   ├── WorkspaceView.vue
│   │   ├── OperationPanel.vue          # 顺序表 / 链表
│   │   ├── StackOperationPanel.vue
│   │   ├── QueueOperationPanel.vue
│   │   ├── ApplicationOperationPanel.vue
│   │   ├── TreeOperationPanel.vue
│   │   ├── SortOperationPanel.vue
│   │   ├── GraphOperationPanel.vue
│   │   ├── SearchOperationPanel.vue
│   │   ├── CodePanel.vue
│   │   └── PlayControls.vue
│   └── canvas/
│       ├── SequenceListCanvas.vue
│       ├── LinkedListCanvas.vue
│       ├── StackCanvas.vue
│       ├── QueueCanvas.vue
│       ├── BracketCanvas.vue
│       ├── ExpressionCanvas.vue
│       ├── PolishCanvas.vue
│       ├── TreeCanvas.vue
│       ├── SortCanvas.vue
│       ├── GraphCanvas.vue
│       ├── ArraySearchCanvas.vue
│       ├── BstSearchCanvas.vue
│       └── HashSearchCanvas.vue
```

---

## 4. 编码规范

### 4.1 Vue 组件

```vue
<!-- ✅ 正确示例 -->
<script setup lang="ts">
import { ref, computed } from 'vue';
import { SomeType } from '@/types';

// Props 必须用 defineProps + TypeScript 类型
interface Props {
  value: number;
  status: 'normal' | 'active' | 'deleting';
}
const props = defineProps<Props>();

// Emits 必须用 defineEmits + 类型
const emit = defineEmits<{
  click: [id: string];
}>();

// 组件名用 PascalCase
</script>

<template>
  <div class="..."></div>
</template>

<style scoped>
/* 尽量不用，能用 Tailwind 就不用 */
</style>
```

### 4.2 TypeScript

```typescript
// ✅ 必须用 const 断言替代 enum
export type NodeStatus = 'normal' | 'active' | 'deleting' | 'inserting';

// ✅ 路径别名统一用 @/
// tsconfig.json 中配置: "paths": { "@/*": ["src/*"] }
import type { ListNode } from '@/types';

// ✅ reactive 用于对象，ref 用于原始值
// ❌ 不要 ref({ ... }) 包裹整个对象（除非明确需要 .value 替换）
```

### 4.3 TailwindCSS

```html
<!-- ✅ 优先用类名 -->
<div class="flex items-center gap-4 p-6 bg-blue-50 rounded-lg">

<!-- ❌ 不要写自定义 CSS 规则，除非 Tailwind 无法表达 -->
<!-- ❌ 不要用 @apply -->
```

---

## 5. 关键实现提示

### 5.1 动画系统（useAnimation）

动画是整个项目的核心，理解这个流程至关重要：

```
每个"操作"（如 insert）返回 Step[] 数组
Step = { action: () => void, codeLine: number, note: string }

useAnimation.play(steps) 启动播放：
  - 用 setTimeout 链（或 setInterval）按 speed 间隔执行每个 step
  - 每个 step 执行时：调用 action() 更新 reactive state → Vue 响应式触发 DOM 更新
  - 同时更新 currentCodeLine 和 currentNote → CodePanel 高亮
  - SVG 上的 transition 属性让变化有平滑动画效果

暂停 = 清除定时器 + 记住当前 index
单步 = 执行一次 step，不自动继续
继续 = 从暂停处恢复定时器
重置 = 清空所有状态
```

### 5.2 数据结构（composables）

```
useSequenceList.ts / useLinkedList.ts 内部：

1. 维护一个 ref<State> state
2. 每个操作函数返回 Step[]，而不是直接改 state
3. Step 内部通过闭包引用 state，action() 中修改 state 的某个字段

示例（顺序表插入）：
function insert(index: number, value: number): Step[] {
  const steps: Step[] = [];
  
  // Step 1: 检查容量
  steps.push({
    action: () => { /* 标记某个元素为 active */ },
    codeLine: 2,
    note: '检查容量是否足够',
  });
  
  // Step 2: 后移元素 (从后往前)
  for (let i = state.value.length - 1; i >= index; i--) {
    steps.push({
      action: () => { state.value.elements[i + 1] = { ...state.value.elements[i] }; },
      codeLine: 4,
      note: `将下标 ${i} 的元素后移到 ${i + 1}`,
    });
  }
  
  // Step 3: 插入新元素
  steps.push({
    action: () => { state.value.elements[index] = { value, index, status: 'inserting' }; },
    codeLine: 6,
    note: `在下标 ${index} 插入元素 ${value}`,
  });
  
  // Step 4: 更新 length
  steps.push({
    action: () => { state.value.length++; },
    codeLine: 8,
    note: '表长 +1',
  });
  
  return steps;
}
```

### 5.3 SVG 渲染

```vue
<!-- LinkedListNode.vue 示例 -->
<template>
  <g
    :transform="`translate(${node.x}, ${node.y})`"
    class="transition-all duration-300"
  >
    <!-- 值域 -->
    <rect
      x="0" y="0"
      :width="NODE_WIDTH - POINTER_WIDTH"
      :height="NODE_HEIGHT"
      :fill="fillColor"
      :stroke="strokeColor"
      rx="4"
    />
    <text
      :x="(NODE_WIDTH - POINTER_WIDTH) / 2"
      :y="NODE_HEIGHT / 2 + 5"
      text-anchor="middle"
      class="text-sm font-semibold"
    >
      {{ node.value }}
    </text>
    
    <!-- 指针域 -->
    <rect
      :x="NODE_WIDTH - POINTER_WIDTH"
      y="0"
      :width="POINTER_WIDTH"
      :height="NODE_HEIGHT"
      fill="#F1F5F9"
      stroke="#94A3B8"
    />
  </g>
</template>
```

**关键**: 位置变化（x, y）用 `transform` + CSS transition，这样链表重新布局时节点会平滑滑到新位置。

### 5.4 C / Python 伪代码

```typescript
// data/code-snippets.ts
// 每种操作的伪代码单独存，按行号组织

export const SEQUENCE_LIST_INSERT = {
  lines: [
    'Status ListInsert(SqList &L, int i, ElemType e) {',
    '  if (L.length >= L.maxsize) return OVERFLOW;',    // codeLine 1
    '  if (i < 1 || i > L.length + 1) return ERROR;',  // codeLine 2
    '  for (int j = L.length; j >= i; j--) {',         // codeLine 3
    '    L.data[j] = L.data[j - 1];',                  // codeLine 4
    '  }',                                              // codeLine 5
    '  L.data[i - 1] = e;',                             // codeLine 6
    '  L.length++;',                                    // codeLine 7
    '  return OK;',                                     // codeLine 8
    '}',                                                // codeLine 9
  ],
  annotations: {
    1: '检查是否满表',
    2: '检查插入位置是否合法',
    3: '从最后一个元素开始，依次后移',
    4: '将前一个元素移到后一个位置',
    6: '在目标位置填入新元素',
    7: '表长增加 1',
  },
};
```

**注意**: 代码中的行号与 Step 中的 `codeLine` 对应，**两边从 1 开始计数**。

**Python 版本**: `CodeSnippet` 可选 `python?: string[]`，行数必须与 `lines` 完全一致（C 中纯 `}` 行用注释或空行占位）。CodePanel 切换语言时复用同一套 `codeLine` 高亮，因此两者绝不能错位；当前语言通过 `useCodeLanguage` 持久化到 `localStorage`（键 `ds-visu-code-lang`）。

---

## 6. 颜色常量

不要在各组件里硬编码颜色值，统一用 Tailwind 类名。关键颜色参考 `PRD.md §4.1`：

| 用途 | Tailwind 类 |
|------|-------------|
| 默认节点边框 | `border-blue-500` |
| 默认节点填充 | `bg-blue-100` |
| 操作高亮 | `bg-amber-400` / `border-amber-500` |
| 删除标记 | `bg-red-400` / `border-red-500` |
| 链表箭头 | `stroke-indigo-500` |
| 头指针文字 | `text-red-500` |
| 代码当前行 | `bg-sky-100` |
| 页面背景 | `bg-slate-50` |

---

## 7. 开发检查清单

在认为功能"完成"前，逐项检查：

- [ ] TypeScript 严格模式下无任何编译错误
- [ ] 每个 Vue 组件都有明确的 Props 类型定义
- [ ] 每个 `emit` 都有类型定义
- [ ] 动画播放可暂停、可单步、可调速（0.5x~2x）
- [ ] 动画过程中点击"重置"能立即停止并恢复初始状态
- [ ] SVG 上无硬编码的魔数（集中在常量文件）
- [ ] 颜色全部用 Tailwind 类，无 inline `style="color: ..."`
- [ ] 首屏（首页 + 工作台）加载 < 2s（构建产物 < 500KB gzip）
- [ ] 预设演示场景能完整跑通无 JS 报错

---

## 8. 实施顺序建议

不要同时做所有功能，按以下顺序迭代：

1. ✅ **脚手架** — Vite + Vue 3 + TS + Tailwind 初始化，能跑起来
2. ✅ **首页** — HomeView + FloatingNodes + EntryCard，从首页能进入工作台
3. ✅ **顺序表核心** — useSequenceList + SequenceListCanvas + CodePanel
4. ✅ **播放控制** — useAnimation + PlayControls，暂停/单步/调速/重置
5. ✅ **链表核心** — useLinkedList + LinkedListCanvas（4 种形态）
6. ✅ **栈 / 队列** — useStack + useQueue 及对应画布与面板
7. ✅ **栈的应用** — 括号匹配、中缀↔前后缀转换
8. ✅ **二叉树** — useTree + TreeCanvas + TreeOperationPanel（4 种遍历）
9. ✅ **排序** — useSort + SortCanvas + SortOperationPanel（5 种算法）
10. ✅ **图** — useGraph + GraphCanvas + GraphOperationPanel（DFS / BFS / Prim / Kruskal / Dijkstra）
11. ✅ **查找** — useSearch + 三个查找画布 + SearchOperationPanel（顺序 / 二分 / BST / 哈希）
12. ✅ **学习辅助** — useStudyTools + 收藏星标 + 笔记抽屉（localStorage 持久化）
13. ✅ **多语言伪代码** — useCodeLanguage + CodePanel，C / Python 切换并记忆（C++ 待补）
14. ⬜ **部署** — Trae deployment 上线（待办）

---

## 9. 交付物

编码完成后，最终交付：
- `dist/` 可部署目录
- 所有功能跑通的在线 Demo（Trae 部署地址）
- 修改过的 `PRD.md` / `TechDesign.md`（如有偏离原设计）
