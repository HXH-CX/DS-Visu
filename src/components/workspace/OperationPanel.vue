<script setup lang="ts">
/**
 * OperationPanel.vue — 操作面板
 *
 * 顺序表的所有操作按钮 + 参数输入：
 *   创建（随机）
 *   插入（位置 + 值）
 *   删除（位置）
 *   修改（位置 + 值）
 *   查找（值）
 *   清空
 */
import { ref, computed } from 'vue';
import { Plus, Minus, Pencil, Search, Trash2, Shuffle, Play } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { SequenceListState, LinkedListState } from '@/types';
import { SEQ_PRESET_SCENES } from '@/data/code-snippets';
import { LL_PRESET_SCENES } from '@/data/code-snippets-linked-list';

interface Props {
  state: SequenceListState | LinkedListState;
  listType?: 'sequence' | 'linked';
  disabled?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  createRandom: [count: number, capacity: number];
  insert: [index: number, value: number | string];
  remove: [index: number];
  update: [index: number, value: number | string];
  find: [value: number | string];
  clear: [];
  playPreset: [sceneId: string];
}>();

const { theme } = useTheme();

const activeTab = ref<'insert' | 'remove' | 'update' | 'find'>('insert');

// 链表没有 capacity，用 length 代替
const capacity = computed(() =>
  'capacity' in props.state ? (props.state as SequenceListState).capacity : Math.max(props.state.length, 10)
);
const isLinked = computed(() => props.listType === 'linked');

/** 预设场景：顺序表与单链表各用各的 */
const presetScenes = computed(() => (isLinked.value ? LL_PRESET_SCENES : SEQ_PRESET_SCENES));

// 插入参数（1 基：第几个位置）
const insertIndex = ref(1);
const insertValue = ref<string>('42');

// 删除参数（1 基：第几个元素）
const removeIndex = ref(1);

// 修改参数
const updateIndex = ref(0);
const updateValue = ref<string>('99');

// 查找参数
const findValue = ref<string>('');

// 容量 / 创建数量
const createCount = ref(5);
const createCapacity = ref(10);

const canOperate = computed(() => !props.disabled);

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function onInsert() {
  // 界面按 1 基序位输入（插入到第 i 个位置），内部换成 0 基下标
  const pos = clamp(insertIndex.value, 1, props.state.length + 1);
  emit('insert', pos - 1, insertValue.value);
}

function onRemove() {
  // 界面按 1 基序位输入（第 i 个），内部换成 0 基下标
  const pos = clamp(removeIndex.value, 1, props.state.length);
  emit('remove', pos - 1);
}

function onUpdate() {
  const idx = clamp(updateIndex.value, 0, props.state.length - 1);
  emit('update', idx, updateValue.value);
}

function onFind() {
  if (findValue.value === '') return;
  // 尝试数字，失败就用字符串
  const v = isNaN(Number(findValue.value)) ? findValue.value : Number(findValue.value);
  emit('find', v);
}

function onRandom() {
  const c = clamp(createCount.value, 1, capacity.value);
  const cap = clamp(createCapacity.value, 5, 20);
  emit('createRandom', c, cap);
}

function onClear() {
  emit('clear');
}

function onPlayPreset(id: string) {
  emit('playPreset', id);
}

// Tab 配置
interface TabDef {
  key: typeof activeTab.value;
  label: string;
  icon: any;
}
const allTabs: TabDef[] = [
  { key: 'insert', label: '插入', icon: Plus },
  { key: 'remove', label: '删除', icon: Minus },
  { key: 'update', label: '修改', icon: Pencil },
  { key: 'find', label: '查找', icon: Search },
];
const tabs = computed(() =>
  allTabs.filter((t) => !isLinked.value || t.key !== 'update')
);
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
        {{ isLinked ? '单链表操作' : '顺序表操作' }}
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        <template v-if="isLinked">length = {{ state.length }} · 带头结点 · 链式存储</template>
        <template v-else>length = {{ state.length }} / capacity = {{ capacity }}</template>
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
            v-for="scene in presetScenes"
            :key="scene.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-blue-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-700'"
            :disabled="!canOperate"
            @click="onPlayPreset(scene.id)"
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

      <!-- 随机创建 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          建表
        </div>
        <div class="flex items-center gap-2">
          <input
            v-model.number="createCount"
            type="number"
            min="1"
            max="20"
            class="w-16 px-2 py-1.5 rounded-md border text-center text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200'
              : 'bg-white border-slate-300 text-slate-800'"
          />
          <span
            class="text-xs"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            个{{ isLinked ? '结点' : '元素，容量' }}
          </span>
          <input
            v-if="!isLinked"
            v-model.number="createCapacity"
            type="number"
            min="5"
            max="20"
            class="w-16 px-2 py-1.5 rounded-md border text-center text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200'
              : 'bg-white border-slate-300 text-slate-800'"
          />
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

      <!-- Tab 切换 -->
      <div
        class="flex rounded-lg p-1 border"
        :class="theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'"
      >
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-sm font-medium transition-all"
          :class="activeTab === tab.key
            ? (theme === 'dark' ? 'bg-blue-600 text-white shadow' : 'bg-white text-blue-600 shadow-sm')
            : (theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')"
          @click="activeTab = tab.key"
        >
          <component :is="tab.icon" class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">{{ tab.label }}</span>
        </button>
      </div>

      <!-- 插入面板 -->
      <div v-if="activeTab === 'insert'" class="space-y-3">
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            插入到第几个位置 (1 ~ {{ state.length + 1 }}，{{ state.length + 1 }} = 尾部)
          </label>
          <input
            v-model.number="insertIndex"
            type="number"
            :min="1"
            :max="state.length + 1"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-blue-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'"
          />
        </div>
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            元素值
          </label>
          <input
            v-model="insertValue"
            type="text"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-blue-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'"
          />
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-600'"
          :disabled="!canOperate || (!isLinked && state.length >= capacity)"
          @click="onInsert"
        >
          <Plus class="w-4 h-4" />
          执行插入
        </button>
      </div>

      <!-- 删除面板 -->
      <div v-if="activeTab === 'remove'" class="space-y-3">
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            删除第几个 (1 ~ {{ Math.max(1, state.length) }})
          </label>
          <input
            v-model.number="removeIndex"
            type="number"
            :min="1"
            :max="Math.max(1, state.length)"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-red-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-red-500'"
          />
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-red-600 hover:bg-red-500' : 'bg-red-500 hover:bg-red-600'"
          :disabled="!canOperate || state.length === 0"
          @click="onRemove"
        >
          <Minus class="w-4 h-4" />
          执行删除
        </button>
      </div>

      <!-- 修改面板 -->
      <div v-if="activeTab === 'update'" class="space-y-3">
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            位置 (0 ~ {{ Math.max(0, state.length - 1) }})
          </label>
          <input
            v-model.number="updateIndex"
            type="number"
            :min="0"
            :max="state.length - 1"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-amber-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-amber-500'"
          />
        </div>
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            新值
          </label>
          <input
            v-model="updateValue"
            type="text"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-amber-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-amber-500'"
          />
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-amber-500 hover:bg-amber-600'"
          :disabled="!canOperate || state.length === 0"
          @click="onUpdate"
        >
          <Pencil class="w-4 h-4" />
          执行修改
        </button>
      </div>

      <!-- 查找面板 -->
      <div v-if="activeTab === 'find'" class="space-y-3">
        <div>
          <label
            class="block text-xs mb-1 font-medium"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
          >
            要查找的值
          </label>
          <input
            v-model="findValue"
            type="text"
            placeholder="数字或字母，如 30 或 A"
            class="w-full px-3 py-2 rounded-md border text-sm font-mono"
            :class="theme === 'dark'
              ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-violet-500'
              : 'bg-white border-slate-300 text-slate-800 focus:border-violet-500'"
          />
        </div>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark' ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-500 hover:bg-violet-600'"
          :disabled="!canOperate || !findValue"
          @click="onFind"
        >
          <Search class="w-4 h-4" />
          执行查找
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
        清空{{ isLinked ? '链表' : '顺序表' }}
      </button>
    </div>
  </div>
</template>
