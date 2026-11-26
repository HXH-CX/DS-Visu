<script setup lang="ts">
/**
 * WorkspaceView.vue — 工作台主视图
 *
 * 组装顺序表的：
 *   TabBar（顶部） + 左 OperationPanel + 中 Canvas + 下 CodePanel + PlayControls
 */
import { computed, watch } from 'vue';
import { ArrowLeft, BarChart3, Sun, Moon } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import { useAnimation } from '@/composables/useAnimation';
import { useSequenceList } from '@/composables/useSequenceList';
import { SEQ_PRESET_SCENES } from '@/data/code-snippets';

import SequenceListCanvas from '@/components/canvas/SequenceListCanvas.vue';
import CodePanel from '@/components/workspace/CodePanel.vue';
import OperationPanel from '@/components/workspace/OperationPanel.vue';
import PlayControls from '@/components/workspace/PlayControls.vue';

const props = defineProps<{
  initialTab?: 'sequence' | 'linked';
}>();

const emit = defineEmits<{
  back: [];
}>();

const { theme, toggle } = useTheme();

// ========== 顺序表 composable ==========
const list = useSequenceList();

// ========== 动画引擎 ==========
const anim = useAnimation();

const isBusy = computed(() => anim.isPlaying.value);

// ========== 事件处理 ==========

function handleInsert(index: number, value: number | string) {
  anim.reset();
  const steps = list.insert(index, value);
  anim.play(steps);
}
function handleRemove(index: number) {
  anim.reset();
  const steps = list.remove(index);
  anim.play(steps);
}
function handleUpdate(index: number, value: number | string) {
  anim.reset();
  const steps = list.update(index, value);
  anim.play(steps);
}
function handleFind(value: number | string) {
  anim.reset();
  const steps = list.find(value);
  anim.play(steps);
}
function handleCreateRandom(count: number, capacity: number) {
  anim.reset();
  list.randomFill(count, capacity);
}
function handleClear() {
  anim.reset();
  list.clear();
}

function handlePlayPreset(sceneId: string) {
  anim.reset();
  const scene = SEQ_PRESET_SCENES.find((s) => s.id === sceneId);
  if (!scene) return;

  // 先随机建表（按操作序列第一个来估算初始大小）
  // 简化：先随机建 3 个，然后依次播放每个操作
  list.randomFill(3, 10);

  // 把每个操作变成 Step[] 合并播放
  const allSteps: Parameters<typeof anim.play>[0] = [];
  for (const op of scene.operations) {
    let opSteps: Awaited<ReturnType<typeof list.insert>> | null = null;
    switch (op.type) {
      case 'insert':
        opSteps = list.insert(op.index ?? list.state.length, op.value as number | string);
        break;
      case 'remove':
        opSteps = list.remove(op.index ?? list.state.length - 1);
        break;
      case 'update':
        opSteps = list.update(op.index ?? 0, op.value as number | string);
        break;
      case 'find':
        opSteps = list.find(op.findValue as number | string);
        break;
    }
    if (opSteps) allSteps.push(...opSteps);
  }
  anim.play(allSteps);
}

// ========== 页面加载时初始化一下 ==========
watch(
  () => props.initialTab,
  () => {
    // 自动随机填 5 个元素让画布有东西看
    list.randomFill(5, 10);
  },
  { immediate: true }
);

// ========== 键盘快捷键 ==========
import { onMounted, onUnmounted } from 'vue';
function handleKeydown(e: KeyboardEvent) {
  if (e.target instanceof HTMLInputElement) return; // 输入框里不触发
  if (e.code === 'Space') {
    e.preventDefault();
    if (anim.isPlaying.value) anim.pause();
    else if (anim.isPaused.value) anim.resume();
    else if (anim.steps.value.length > 0) anim.play();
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
      class="px-6 py-4 flex items-center justify-between border-b transition-colors"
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

        <!-- Logo + 标题 -->
        <div class="flex items-center gap-2.5">
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center"
            :class="theme === 'dark'
              ? 'bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 shadow-md shadow-violet-500/30'
              : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm shadow-blue-500/20'"
          >
            <BarChart3 class="w-4 h-4 text-white" />
          </div>
          <div>
            <div class="font-bold text-sm">顺序表 · 工作台</div>
            <div
              class="text-xs font-mono"
              :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
            >
              DS-Visu / Sequence List
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：快捷键提示 + 主题切换 -->
      <div class="flex items-center gap-4">
        <div
          class="hidden md:flex items-center gap-2 text-xs"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          <kbd class="px-1.5 py-0.5 rounded" :class="theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'">Space</kbd> 播放/暂停
          <kbd class="px-1.5 py-0.5 rounded" :class="theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'">→</kbd> 单步
          <kbd class="px-1.5 py-0.5 rounded" :class="theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'">Esc</kbd> 返回
        </div>

        <!-- 主题切换 -->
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
    <main class="flex-1 grid gap-4 p-4 md:p-6 overflow-hidden"
      style="grid-template-columns: 280px 1fr; grid-template-rows: 1fr auto minmax(180px, 220px);"
    >
      <!-- 左：操作面板 -->
      <aside class="row-span-3 min-h-0">
        <OperationPanel
          :state="list.state"
          :disabled="isBusy"
          @create-random="handleCreateRandom"
          @insert="handleInsert"
          @remove="handleRemove"
          @update="handleUpdate"
          @find="handleFind"
          @clear="handleClear"
          @play-preset="handlePlayPreset"
        />
      </aside>

      <!-- 中：Canvas -->
      <section class="min-h-0 overflow-hidden rounded-xl border transition-colors"
        :class="theme === 'dark'
          ? 'bg-slate-900/50 border-slate-800'
          : 'bg-white border-slate-200 shadow-sm'"
      >
        <SequenceListCanvas :state="list.state" />
      </section>

      <!-- 下：PlayControls（横跨 canvas 和 code） -->
      <div class="col-start-2">
        <PlayControls
          :is-playing="anim.isPlaying.value"
          :is-paused="anim.isPaused.value"
          :has-started="anim.hasStarted.value"
          :is-finished="anim.isFinished.value"
          :total-steps="anim.totalSteps.value"
          :current-step-index="anim.currentIndex.value"
          :speed="anim.speed.value"
          @play="anim.play()"
          @pause="anim.pause()"
          @resume="anim.resume()"
          @step="anim.step()"
          @reset="anim.reset()"
          @set-speed="anim.setSpeed"
        />
      </div>

      <!-- 最下：代码面板 -->
      <section class="col-start-2 min-h-0">
        <CodePanel
          :current-code="list.currentCode.value"
          :current-step-index="anim.currentIndex.value"
          :steps="anim.steps.value"
          :current-note="list.currentNote.value"
        />
      </section>
    </main>
  </div>
</template>
