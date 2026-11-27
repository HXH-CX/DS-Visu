<script setup lang="ts">
/**
 * StackOperationPanel.vue — 栈的操作面板
 *
 * 入栈 / 出栈 / 取栈顶 / 随机建栈 / 清空 + 预设演示
 */
import { ref, computed } from 'vue';
import { Plus, Minus, Eye, Trash2, Shuffle, Play } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { StackState, StackKind } from '@/types';
import { STACK_PRESET_SCENES } from '@/data/code-snippets-stack';

interface Props {
  state: StackState;
  kind: StackKind;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  push: [value: number | string];
  pop: [];
  peek: [];
  clear: [];
  createRandom: [count: number];
  playPreset: [sceneId: string];
}>();

const { theme } = useTheme();

const pushValue = ref<string>('42');
const createCount = ref(4);

const isSeq = computed(() => props.kind === 'sequential');
const kindLabel = computed(() => (isSeq.value ? '顺序栈' : '链栈'));
const maxCount = computed(() => (isSeq.value ? Math.max(props.state.capacity, 1) : 12));

const isEmpty = computed(() =>
  isSeq.value ? props.state.top < 0 : props.state.topId === null
);
const isFull = computed(() =>
  isSeq.value ? props.state.top >= props.state.capacity - 1 : false
);
const canOperate = computed(() => !props.disabled);

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function onPush() {
  const raw = pushValue.value.trim();
  if (raw === '') return;
  const v = isNaN(Number(raw)) ? raw : Number(raw);
  emit('push', v);
}

function onRandom() {
  emit('createRandom', clamp(createCount.value, 1, maxCount.value));
}

function onClear() {
  emit('clear');
}
</script>

<template>
  <div
    class="h-full flex flex-col rounded-xl overflow-hidden border transition-colors"
    :class="theme === 'dark'
      ? 'bg-slate-900/80 border-slate-700'
      : 'bg-white border-slate-200 shadow-sm'"
  >
    <!-- 头部 -->
    <div
      class="px-4 py-3 border-b"
      :class="theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'"
    >
      <h3
        class="font-bold text-base"
        :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
      >
        栈操作
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        {{ kindLabel }} · length = {{ state.length }}
        <template v-if="isSeq"> / capacity = {{ state.capacity }}</template>
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 预设场景 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          快速开始
        </div>
        <div class="space-y-2">
          <button
            v-for="scene in STACK_PRESET_SCENES"
            :key="scene.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-blue-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-700'"
            :disabled="!canOperate"
            @click="emit('playPreset', scene.id)"
          >
            <div class="font-semibold flex items-center gap-1.5">
              <Play class="w-3.5 h-3.5" />
              {{ scene.name }}
            </div>
            <div
              class="text-xs mt-1"
              :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
            >
              {{ scene.description }}
            </div>
          </button>
        </div>
      </div>

      <!-- 随机建栈 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          建栈
        </div>
        <div class="flex items-center gap-2">
          <input
            v-model.number="createCount"
            type="number"
            min="1"
            :max="maxCount"
            class="w-16 px-2 py-1.5 rounded-md border text-center text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200'
              : 'bg-white border-slate-300 text-slate-800'"
          />
          <span
            class="text-xs"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            个元素（1 ~ {{ maxCount }}）
          </span>
          <button
            class="px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1 transition-colors disabled:opacity-50"
            :class="theme === 'dark'
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white'"
            :disabled="!canOperate"
            @click="onRandom"
          >
            <Shuffle class="w-3.5 h-3.5" />
            随机
          </button>
        </div>
      </div>

      <!-- 入栈 -->
      <div class="space-y-2">
        <label
          class="block text-xs mb-1 font-medium"
          :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
        >
          入栈元素值
        </label>
        <input
          v-model="pushValue"
          type="text"
          placeholder="数字或字母，如 42 或 A"
          class="w-full px-3 py-2 rounded-md border text-sm font-mono"
          :class="theme === 'dark'
            ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-blue-500'
            : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'"
        />
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-600'"
          :disabled="!canOperate || isFull"
          @click="onPush"
        >
          <Plus class="w-4 h-4" />
          入栈 push
        </button>
        <p
          v-if="isFull"
          class="text-xs"
          :class="theme === 'dark' ? 'text-amber-400' : 'text-amber-600'"
        >
          栈已满，请先出栈
        </p>
      </div>

      <!-- 出栈 / 取栈顶 -->
      <div class="grid grid-cols-2 gap-2">
        <button
          class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-red-600 hover:bg-red-500' : 'bg-red-500 hover:bg-red-600'"
          :disabled="!canOperate || isEmpty"
          @click="emit('pop')"
        >
          <Minus class="w-4 h-4" />
          出栈 pop
        </button>
        <button
          class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-amber-500 hover:bg-amber-600'"
          :disabled="!canOperate || isEmpty"
          @click="emit('peek')"
        >
          <Eye class="w-4 h-4" />
          取栈顶
        </button>
      </div>

      <!-- 清空 -->
      <button
        class="w-full py-2 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
        :class="theme === 'dark'
          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'"
        :disabled="!canOperate"
        @click="onClear"
      >
        <Trash2 class="w-4 h-4" />
        清空栈
      </button>
    </div>
  </div>
</template>
