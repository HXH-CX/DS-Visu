<script setup lang="ts">
/**
 * WorkspaceView.vue — 工作台主视图
 * 支持顺序表 / 链表 / 栈 Tab 切换
 */
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { ArrowLeft, Sun, Moon } from 'lucide-vue-next';
import type { StackKind, QueueKind } from '@/types';
import { useTheme } from '@/composables/useTheme';
import { useAnimation } from '@/composables/useAnimation';
import { useSequenceList } from '@/composables/useSequenceList';
import { useLinkedList } from '@/composables/useLinkedList';
import { useStack } from '@/composables/useStack';
import { useQueue } from '@/composables/useQueue';
import { SEQ_PRESET_SCENES } from '@/data/code-snippets';
import { LL_PRESET_SCENES } from '@/data/code-snippets-linked-list';
import { STACK_PRESET_SCENES } from '@/data/code-snippets-stack';
import { QUEUE_PRESET_SCENES } from '@/data/code-snippets-queue';

import SequenceListCanvas from '@/components/canvas/SequenceListCanvas.vue';
import LinkedListCanvas from '@/components/canvas/LinkedListCanvas.vue';
import StackCanvas from '@/components/canvas/StackCanvas.vue';
import QueueCanvas from '@/components/canvas/QueueCanvas.vue';
import CodePanel from '@/components/workspace/CodePanel.vue';
import OperationPanel from '@/components/workspace/OperationPanel.vue';
import StackOperationPanel from '@/components/workspace/StackOperationPanel.vue';
import QueueOperationPanel from '@/components/workspace/QueueOperationPanel.vue';
import PlayControls from '@/components/workspace/PlayControls.vue';

const props = defineProps<{
  initialTab?: 'sequence' | 'linked' | 'stack' | 'queue';
}>();
const emit = defineEmits<{ back: [] }>();

const { theme, toggle } = useTheme();

// ========== Tab 状态 ==========
const activeTab = ref<'sequence' | 'linked' | 'stack' | 'queue'>(props.initialTab ?? 'sequence');

// ========== 链表类型 ==========
const linkedListType = ref<'single' | 'circular' | 'double' | 'doubleCircular'>('single');

/** 按 next 链收集当前链表的数据值（不含头结点） */
function collectLinkedValues(): (number | string)[] {
  const s = llList.state;
  const out: (number | string)[] = [];
  let cur = s.headId ? s.nodes[s.headId]?.nextId ?? null : null;
  let guard = 0;
  while (cur && cur !== s.headId && guard++ < 200) {
    const n = s.nodes[cur];
    if (!n) break;
    out.push(n.value);
    cur = n.nextId;
  }
  return out;
}

function setLinkedType(t: typeof linkedListType.value) {
  if (t === linkedListType.value) return;
  // 切换结构时保留现有数据，不重置元素
  const vals = collectLinkedValues();
  linkedListType.value = t;
  llList.setListType(t);
  llList.quickBuild(vals.length > 0 ? vals : [10, 20, 30, 40, 50]);
  anim.reset();
  stateSnapshot = null;
}
const linkedTypes: { key: typeof linkedListType.value; label: string; hint: string }[] = [
  { key: 'single', label: '单向链表', hint: 'Singly' },
  { key: 'circular', label: '单向循环', hint: 'Circular' },
  { key: 'double', label: '双向链表', hint: 'Doubly' },
  { key: 'doubleCircular', label: '双向循环', hint: 'D.Circular' },
];

// ========== composables ==========
const seqList = useSequenceList();
const llList = useLinkedList();
const stack = useStack();
const queue = useQueue();
const anim = useAnimation();

// ========== 栈的实现方式 ==========
const stackKind = ref<StackKind>('sequential');
const stackKinds: { key: StackKind; label: string; hint: string }[] = [
  { key: 'sequential', label: '顺序栈', hint: 'Sequential Stack' },
  { key: 'linked', label: '链栈', hint: 'Linked Stack' },
];
function setStackKind(k: StackKind) {
  if (k === stackKind.value) return;
  stackKind.value = k;
  stack.setKind(k);
  anim.reset();
  stateSnapshot = null;
}

// ========== 队列的实现方式 ==========
const queueKind = ref<QueueKind>('circular');
const queueKinds: { key: QueueKind; label: string; hint: string }[] = [
  { key: 'circular', label: '循环队列', hint: 'Circular Queue' },
  { key: 'linked', label: '链队列', hint: 'Linked Queue' },
];
function setQueueKind(k: QueueKind) {
  if (k === queueKind.value) return;
  queueKind.value = k;
  queue.setKind(k);
  anim.reset();
  stateSnapshot = null;
}

// 当前激活的 list（根据 Tab）
const currentList = computed(() => (activeTab.value === 'sequence' ? seqList : llList));

// 统一当前 state 引用（给模板用）
const currentState = computed(() => currentList.value.state);
/** 当前 Tab 对应的完整状态（快照 / 回滚用，包含栈、队列） */
const activeState = computed(() =>
  activeTab.value === 'stack'
    ? stack.state
    : activeTab.value === 'queue'
      ? queue.state
      : currentList.value.state
);
const currentCode = computed(() =>
  activeTab.value === 'stack'
    ? stack.currentCode.value
    : activeTab.value === 'queue'
      ? queue.currentCode.value
      : currentList.value.currentCode.value
);
const currentNote = computed(() =>
  activeTab.value === 'stack'
    ? stack.currentNote.value
    : activeTab.value === 'queue'
      ? queue.currentNote.value
      : currentList.value.currentNote.value
);

// Tab 元信息
const tabs = [
  { key: 'sequence' as const, label: '顺序表', title: '顺序表 · 工作台', subtitle: 'Sequence List' },
  { key: 'linked' as const, label: '单链表', title: '单链表 · 工作台', subtitle: 'Singly Linked List' },
  { key: 'stack' as const, label: '栈', title: '栈 · 工作台', subtitle: 'Stack' },
  { key: 'queue' as const, label: '队列', title: '队列 · 工作台', subtitle: 'Queue' },
];

const currentTitle = computed(() => tabs.find((t) => t.key === activeTab.value)!.title);
const currentSubtitle = computed(() => tabs.find((t) => t.key === activeTab.value)!.subtitle);

// ========== 操作事件 ==========
const isBusy = computed(() => anim.isPlaying.value);

// 动画开始前的状态快照：重置时恢复，避免停在动画中间态
let stateSnapshot: string | null = null;
function snapshotState() {
  stateSnapshot = JSON.stringify(activeState.value);
}
function restoreState() {
  if (!stateSnapshot) return;
  const obj = JSON.parse(stateSnapshot) as Record<string, unknown>;
  for (const k of Object.keys(obj)) {
    (activeState.value as unknown as Record<string, unknown>)[k] = obj[k];
  }
}
function playSteps(steps: Parameters<typeof anim.play>[0]) {
  snapshotState();
  anim.play(steps);
}
function onReset() {
  anim.reset();
  restoreState();
}
/** 播放按钮：播完就不响应，避免把已完成的操作回滚重放 */
function onPlay() {
  if (anim.isFinished.value) return;
  anim.play();
}

// 动画播完 = 本次操作已生效，丢弃快照
// 之后点重置只清空动画，不会把已删除/已插入的元素还原
watch(
  () => anim.isFinished.value,
  (v) => { if (v) stateSnapshot = null; }
);

function doInsert(index: number, value: number | string) {
  anim.reset();
  playSteps(currentList.value.insert(index, value));
}
function doRemove(index: number) {
  anim.reset();
  playSteps(currentList.value.remove(index));
}
function doUpdate(index: number, value: number | string) {
  anim.reset();
  if (activeTab.value === 'sequence') {
    playSteps(seqList.update(index, value));
  } else {
    playSteps(llList.insert(index, value));
  }
}
function doFind(value: number | string) {
  anim.reset();
  playSteps(currentList.value.find(value));
}
function doCreateRandom(count: number, capacity: number) {
  anim.reset();
  stateSnapshot = null;
  if (activeTab.value === 'sequence') seqList.randomFill(count, capacity);
  else {
    const vals: (number | string)[] = [];
    for (let i = 0; i < count; i++) vals.push(Math.floor(Math.random() * 90) + 10);
    llList.quickBuild(vals);
  }
}
function doClear() {
  anim.reset();
  stateSnapshot = null;
  currentList.value.clear();
}

// ========== 栈操作 ==========
function doPush(value: number | string) {
  anim.reset();
  playSteps(stack.push(value));
}
function doPop() {
  anim.reset();
  playSteps(stack.pop());
}
function doPeek() {
  anim.reset();
  playSteps(stack.peek());
}
function doStackRandom(count: number) {
  anim.reset();
  stateSnapshot = null;
  const vals: number[] = [];
  for (let i = 0; i < count; i++) vals.push(Math.floor(Math.random() * 90) + 10);
  stack.quickBuild(vals);
}
function doStackClear() {
  anim.reset();
  stateSnapshot = null;
  stack.clear();
}

// ========== 队列操作 ==========
function doEnqueue(value: number | string) {
  anim.reset();
  playSteps(queue.enqueue(value));
}
function doDequeue() {
  anim.reset();
  playSteps(queue.dequeue());
}
function doGetFront() {
  anim.reset();
  playSteps(queue.getFront());
}
function doQueueRandom(count: number) {
  anim.reset();
  stateSnapshot = null;
  const vals: number[] = [];
  for (let i = 0; i < count; i++) vals.push(Math.floor(Math.random() * 90) + 10);
  queue.quickBuild(vals);
}
function doQueueClear() {
  anim.reset();
  stateSnapshot = null;
  queue.clear();
}

function doPlayPreset(sceneId: string) {
  anim.reset();

  if (activeTab.value === 'stack') {
    const scene = STACK_PRESET_SCENES.find((s) => s.id === sceneId);
    if (!scene) return;
    stack.quickBuild([]);
    const allSteps: Parameters<typeof anim.play>[0] = [];
    for (const op of scene.operations) {
      if (op.type === 'push') allSteps.push(...stack.push(op.value as number | string));
      else if (op.type === 'pop') allSteps.push(...stack.pop());
      else allSteps.push(...stack.peek());
    }
    playSteps(allSteps);
    return;
  }

  if (activeTab.value === 'queue') {
    const scene = QUEUE_PRESET_SCENES.find((s) => s.id === sceneId);
    if (!scene) return;
    queue.quickBuild([]);
    const allSteps: Parameters<typeof anim.play>[0] = [];
    for (const op of scene.operations) {
      if (op.type === 'enqueue') allSteps.push(...queue.enqueue(op.value as number | string));
      else if (op.type === 'dequeue') allSteps.push(...queue.dequeue());
      else allSteps.push(...queue.getFront());
    }
    playSteps(allSteps);
    return;
  }

  const scenes = activeTab.value === 'sequence' ? SEQ_PRESET_SCENES : LL_PRESET_SCENES;
  const scene = scenes.find((s) => s.id === sceneId);
  if (!scene) return;

  // 初始建表
  if (activeTab.value === 'sequence') {
    seqList.randomFill(3, 10);
  } else {
    llList.quickBuild([10, 20, 30, 40, 50]);
  }

  const allSteps: Parameters<typeof anim.play>[0] = [];
  for (const op of scene.operations) {
    if (activeTab.value === 'sequence') {
      switch (op.type) {
        case 'insert': allSteps.push(...seqList.insert(op.index ?? seqList.state.length, op.value as number | string)); break;
        case 'remove': allSteps.push(...seqList.remove(op.index ?? seqList.state.length - 1)); break;
        case 'update': allSteps.push(...seqList.update(op.index ?? 0, op.value as number | string)); break;
        case 'find': allSteps.push(...seqList.find(op.findValue as number | string)); break;
      }
    } else {
      switch (op.type) {
        case 'insert': allSteps.push(...llList.insert(op.index ?? llList.state.length, op.value as number | string)); break;
        case 'remove': allSteps.push(...llList.remove(op.index ?? llList.state.length - 1)); break;
        case 'find': allSteps.push(...llList.find(op.findValue as number | string)); break;
      }
    }
  }
  playSteps(allSteps);
}

// ========== Tab 切换时重建 ==========
watch(
  activeTab,
  (newTab) => {
    anim.reset();
    stateSnapshot = null;
    if (newTab === 'sequence') seqList.randomFill(5, 10);
    else if (newTab === 'linked') llList.quickBuild([10, 20, 30, 40, 50]);
    else if (newTab === 'stack') stack.quickBuild([10, 20, 30]);
    else queue.quickBuild([10, 20, 30]);
  },
  { immediate: true }
);

// ========== 快捷键 ==========
function handleKeydown(e: KeyboardEvent) {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (anim.isPlaying.value) anim.pause();
    else if (anim.isPaused.value) anim.resume();
    else if (anim.steps.value.length > 0) onPlay();
  } else if (e.code === 'ArrowRight') {
    e.preventDefault();
    anim.step();
  } else if (e.code === 'Escape') {
    emit('back');
  }
}
onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <div
    class="min-h-screen flex flex-col transition-colors duration-500"
    :class="theme === 'dark'
      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100'
      : 'bg-slate-50 text-slate-800'"
  >
    <!-- ========== 顶部 ========== -->
    <header
      class="px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 border-b transition-colors"
      :class="theme === 'dark'
        ? 'border-slate-800 bg-slate-950/50 backdrop-blur'
        : 'border-slate-200 bg-white/70 backdrop-blur'"
    >
      <div class="flex items-center gap-4">
        <!-- 返回 -->
        <button
          class="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-105"
          :class="theme === 'dark'
            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="emit('back')"
          title="返回首页 (Esc)"
        >
          <ArrowLeft class="w-4 h-4" />
        </button>

        <!-- Tab 切换 -->
        <div
          class="flex rounded-lg p-1 border"
          :class="theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-100 border-slate-200'"
        >
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="px-4 py-1.5 rounded-md text-sm font-semibold transition-all"
            :class="activeTab === tab.key
              ? 'bg-gradient-to-r from-blue-500 to-violet-500 text-white shadow-md'
              : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- 当前标题 -->
        <div class="hidden sm:block">
          <div class="font-bold text-sm">{{ currentTitle }}</div>
          <div
            class="text-xs font-mono"
            :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
          >
            DS-Visu / {{ currentSubtitle }}
          </div>
        </div>
      </div>

      <!-- 链表类型二级选择器（只在链表 Tab 时显示） -->
      <div v-if="activeTab === 'linked'" class="hidden md:flex items-center gap-2">
        <div
          class="flex rounded-lg p-1 border"
          :class="theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-100 border-slate-200'"
        >
          <button
            v-for="lt in linkedTypes"
            :key="lt.key"
            class="px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap"
            :class="linkedListType === lt.key
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
              : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
            @click="setLinkedType(lt.key)"
            :title="lt.hint"
          >
            {{ lt.label }}
          </button>
        </div>
      </div>

      <!-- 栈实现方式选择器（只在栈 Tab 时显示） -->
      <div v-else-if="activeTab === 'stack'" class="hidden md:flex items-center gap-2">
        <div
          class="flex rounded-lg p-1 border"
          :class="theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-100 border-slate-200'"
        >
          <button
            v-for="sk in stackKinds"
            :key="sk.key"
            class="px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap"
            :class="stackKind === sk.key
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
              : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
            @click="setStackKind(sk.key)"
            :title="sk.hint"
          >
            {{ sk.label }}
          </button>
        </div>
      </div>

      <!-- 队列实现方式选择器（只在队列 Tab 时显示） -->
      <div v-else-if="activeTab === 'queue'" class="hidden md:flex items-center gap-2">
        <div
          class="flex rounded-lg p-1 border"
          :class="theme === 'dark' ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-100 border-slate-200'"
        >
          <button
            v-for="qk in queueKinds"
            :key="qk.key"
            class="px-3 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap"
            :class="queueKind === qk.key
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
              : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
            @click="setQueueKind(qk.key)"
            :title="qk.hint"
          >
            {{ qk.label }}
          </button>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="flex items-center gap-4">
        <div
          class="hidden md:flex items-center gap-2 text-xs"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          <kbd class="px-1.5 py-0.5 rounded" :class="theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'">Space</kbd> 播放/暂停
          <kbd class="px-1.5 py-0.5 rounded" :class="theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'">→</kbd> 单步
        </div>

        <button
          class="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-110"
          :class="theme === 'dark'
            ? 'bg-slate-800 text-amber-300 hover:text-amber-200'
            : 'bg-slate-100 text-indigo-600 hover:text-indigo-500'"
          @click="toggle"
        >
          <Sun v-if="theme === 'dark'" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>
      </div>
    </header>

    <!-- ========== 主内容 ========== -->
    <main class="flex-1 flex flex-col lg:flex-row gap-3 md:gap-4 p-3 md:p-6 overflow-auto lg:overflow-hidden">
      <!-- 左：操作面板（手机端在上方，占满宽度） -->
      <aside class="w-full lg:w-[280px] shrink-0">
        <QueueOperationPanel
          v-if="activeTab === 'queue'"
          :state="queue.state"
          :kind="queueKind"
          :disabled="isBusy"
          @enqueue="doEnqueue"
          @dequeue="doDequeue"
          @get-front="doGetFront"
          @clear="doQueueClear"
          @create-random="doQueueRandom"
          @play-preset="doPlayPreset"
        />
        <StackOperationPanel
          v-else-if="activeTab === 'stack'"
          :state="stack.state"
          :kind="stackKind"
          :disabled="isBusy"
          @push="doPush"
          @pop="doPop"
          @peek="doPeek"
          @clear="doStackClear"
          @create-random="doStackRandom"
          @play-preset="doPlayPreset"
        />
        <OperationPanel
          v-else
          :state="currentState"
          :list-type="activeTab === 'sequence' ? 'sequence' : 'linked'"
          :disabled="isBusy"
          @create-random="doCreateRandom"
          @insert="doInsert"
          @remove="doRemove"
          @update="doUpdate"
          @find="doFind"
          @clear="doClear"
          @play-preset="doPlayPreset"
        />
      </aside>

      <!-- 右：Canvas + PlayControls + CodePanel -->
      <div class="flex-1 flex flex-col gap-4 min-w-0 overflow-auto">
        <!-- Canvas -->
        <section
          class="rounded-xl border transition-colors shrink-0"
          :class="theme === 'dark'
            ? 'bg-slate-900/50 border-slate-800'
            : 'bg-white border-slate-200 shadow-sm'"
        >
          <!-- 用 key 强制切换时彻底重建，避免 SVG 渲染残留 -->
          <SequenceListCanvas v-if="activeTab === 'sequence'" key="seq" :state="seqList.state" />
          <LinkedListCanvas v-else-if="activeTab === 'linked'" key="ll" :state="llList.state" />
          <StackCanvas v-else-if="activeTab === 'stack'" key="stack" :state="stack.state" />
          <QueueCanvas v-else key="queue" :state="queue.state" />
        </section>

        <!-- PlayControls -->
        <div class="shrink-0">
          <PlayControls
            :is-playing="anim.isPlaying.value"
            :is-paused="anim.isPaused.value"
            :has-started="anim.hasStarted.value"
            :is-finished="anim.isFinished.value"
            :total-steps="anim.totalSteps.value"
            :current-step-index="anim.currentIndex.value"
            :speed="anim.speed.value"
            @play="onPlay"
            @pause="anim.pause()"
            @resume="anim.resume()"
            @step="anim.step()"
            @reset="onReset"
            @set-speed="anim.setSpeed"
          />
        </div>

        <!-- CodePanel -->
        <section class="shrink-0">
          <CodePanel
            :list-type="activeTab"
            :stack-type="stackKind"
            :queue-type="queueKind"
            :current-code="currentCode"
            :current-step-index="anim.currentIndex.value"
            :steps="anim.steps.value"
            :current-note="currentNote"
          />
        </section>
      </div>
    </main>
  </div>
</template>
