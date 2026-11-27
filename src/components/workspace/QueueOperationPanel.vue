<script setup lang="ts">
/**
 * QueueOperationPanel.vue — 队列的操作面板
 *
 * 入队 / 出队 / 取队头 / 随机建队 / 清空 + 预设演示
 */
import { ref, computed } from 'vue';
import { Plus, Minus, Eye, Trash2, Shuffle, Play } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { QueueState, QueueKind } from '@/types';
import { QUEUE_PRESET_SCENES } from '@/data/code-snippets-queue';

interface Props {
  state: QueueState;
  kind: QueueKind;
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  enqueue: [value: number | string];
  dequeue: [];
  getFront: [];
  clear: [];
  createRandom: [count: number];
  playPreset: [sceneId: string];
}>();

const { theme } = useTheme();

const enqueueValue = ref<string>('42');
const createCount = ref(4);

const isCircular = computed(() => props.kind === 'circular');
const kindLabel = computed(() => (isCircular.value ? '循环队列' : '链队列'));
const maxCount = computed(() => (isCircular.value ? Math.max(props.state.capacity - 1, 1) : 12));

const isEmpty = computed(() =>
  isCircular.value ? props.state.front === props.state.rear : props.state.frontId === null
);
const isFull = computed(() =>
  isCircular.value
    ? (props.state.rear + 1) % props.state.capacity === props.state.front
    : false
);
const canOperate = computed(() => !props.disabled);

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function onEnqueue() {
  const raw = enqueueValue.value.trim();
  if (raw === '') return;
  const v = isNaN(Number(raw)) ? raw : Number(raw);
  emit('enqueue', v);
}

function onRandom() {
  emit('createRandom', clamp(createCount.value, 1, maxCount.value));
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
        队列操作
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        {{ kindLabel }} · length = {{ state.length }}
        <template v-if="isCircular"> / 可存 {{ state.capacity - 1 }}</template>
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
            v-for="scene in QUEUE_PRESET_SCENES"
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

      <!-- 随机建队 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          建队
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
              ? 'bg-amber-600 hover:bg-amber-500 text-white'
              : 'bg-amber-500 hover:bg-amber-600 text-white'"
            :disabled="!canOperate"
            @click="onRandom"
          >
            <Shuffle class="w-3.5 h-3.5" />
            随机
          </button>
        </div>
      </div>

      <!-- 入队 -->
      <div class="space-y-2">
        <label
          class="block text-xs mb-1 font-medium"
          :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
        >
          入队元素值
        </label>
        <input
          v-model="enqueueValue"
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
          @click="onEnqueue"
        >
          <Plus class="w-4 h-4" />
          入队 enqueue
        </button>
        <p
          v-if="isFull"
          class="text-xs"
          :class="theme === 'dark' ? 'text-amber-400' : 'text-amber-600'"
        >
          队列已满，请先出队
        </p>
      </div>

      <!-- 出队 / 取队头 -->
      <div class="grid grid-cols-2 gap-2">
        <button
          class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-red-600 hover:bg-red-500' : 'bg-red-500 hover:bg-red-600'"
          :disabled="!canOperate || isEmpty"
          @click="emit('dequeue')"
        >
          <Minus class="w-4 h-4" />
          出队 dequeue
        </button>
        <button
          class="py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-amber-500 hover:bg-amber-600'"
          :disabled="!canOperate || isEmpty"
          @click="emit('getFront')"
        >
          <Eye class="w-4 h-4" />
          取队头
        </button>
      </div>

      <!-- 清空 -->
      <button
        class="w-full py-2 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
        :class="theme === 'dark'
          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'"
        :disabled="!canOperate"
        @click="emit('clear')"
      >
        <Trash2 class="w-4 h-4" />
        清空队列
      </button>
    </div>
  </div>
</template>
