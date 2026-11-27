<script setup lang="ts">
/**
 * ApplicationOperationPanel.vue — 栈的应用操作面板
 *
 * 括号匹配 / 中缀转后缀 / 中缀转前缀 / 后缀转中缀 / 前缀转中缀 共用：
 * 输入串 + 预设示例 + 开始 / 清空；前向转换出结果后可一键转回中缀。
 */
import { ref, computed, watch } from 'vue';
import { Play, Trash2, Sparkles, CornerDownLeft } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import type { AppKind } from '@/types';
import {
  BRACKET_PRESETS,
  CONVERT_PRESETS,
  POSTFIX_PRESETS,
  PREFIX_PRESETS,
} from '@/data/code-snippets-app';

interface Props {
  kind: AppKind;
  disabled?: boolean;
  /** 当前模式的实际输入（由父组件同步） */
  currentInput?: string;
  /** 前向转换产生的结果，可供“转回中缀” */
  result?: string;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  run: [input: string];
  clear: [];
  reverse: [];
}>();

const { theme } = useTheme();

function defaultFor(kind: AppKind) {
  if (kind === 'bracket') return BRACKET_PRESETS[0].input;
  if (kind === 'postfixToInfix') return POSTFIX_PRESETS[0].input;
  if (kind === 'prefixToInfix') return PREFIX_PRESETS[0].input;
  return CONVERT_PRESETS[0].input;
}

const input = ref<string>(props.currentInput ?? defaultFor(props.kind));

// 输入框内容跟随父组件的实际输入（切换模式 / 一键反转时同步）
watch(
  () => props.currentInput,
  (v) => {
    if (typeof v === 'string' && v !== input.value) input.value = v;
  }
);

const isBracket = computed(() => props.kind === 'bracket');
const isForward = computed(() => props.kind === 'postfix' || props.kind === 'prefix');
const isReverse = computed(
  () => props.kind === 'postfixToInfix' || props.kind === 'prefixToInfix'
);

const presets = computed(() => {
  if (isBracket.value) return BRACKET_PRESETS;
  if (isReverse.value) {
    return props.kind === 'postfixToInfix' ? POSTFIX_PRESETS : PREFIX_PRESETS;
  }
  return CONVERT_PRESETS;
});

const title = computed(() => {
  switch (props.kind) {
    case 'bracket': return '括号匹配';
    case 'postfix': return '中缀转后缀';
    case 'prefix': return '中缀转前缀';
    case 'postfixToInfix': return '后缀转中缀';
    default: return '前缀转中缀';
  }
});
const subtitle = computed(() => {
  switch (props.kind) {
    case 'bracket': return 'Bracket Match';
    case 'postfix': return 'Infix → Postfix';
    case 'prefix': return 'Infix → Prefix';
    case 'postfixToInfix': return 'Postfix → Infix';
    default: return 'Prefix → Infix';
  }
});
const inputLabel = computed(() => {
  if (isBracket.value) return '括号串';
  if (isReverse.value) return '后缀 / 前缀表达式';
  return '中缀表达式';
});
const hint = computed(() => {
  if (isBracket.value) return '支持 ( ) [ ] { } 三种括号，可混合嵌套';
  if (isReverse.value) return '仅支持字母/数字与 + - * /（不含括号），如 ABC*+';
  return '仅支持单个字母/数字与 + - * / ( )，如 A+B*C';
});
const placeholder = computed(() => {
  if (isBracket.value) return '例如：{[()]}';
  if (isReverse.value) return props.kind === 'postfixToInfix' ? '例如：ABC*+' : '例如：+A*BC';
  return '例如：A+B*C';
});
const runLabel = computed(() => (isBracket.value ? '开始匹配' : '开始转换'));
const canOperate = computed(() => !props.disabled);
/** 前向转换完成后展示“转回中缀”按钮 */
const showReverse = computed(() => isForward.value && !!props.result);

function onRun() {
  emit('run', input.value);
}
function onPreset(text: string) {
  input.value = text;
  emit('run', text);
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
      <h3 class="font-bold text-base" :class="theme === 'dark' ? 'text-white' : 'text-slate-800'">
        栈的应用 · {{ title }}
      </h3>
      <div
        class="mt-1 text-xs font-mono"
        :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
      >
        {{ subtitle }}
      </div>
    </div>

    <div class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 预设示例 -->
      <div>
        <div
          class="text-xs font-semibold mb-2 uppercase tracking-wider"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          快速开始
        </div>
        <div class="space-y-2">
          <button
            v-for="scene in presets"
            :key="scene.id"
            class="w-full text-left p-2.5 rounded-lg border transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="theme === 'dark'
              ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-700 hover:border-pink-500 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:bg-pink-50 hover:border-pink-300 text-slate-700'"
            :disabled="!canOperate"
            @click="onPreset(scene.input)"
          >
            <div class="font-semibold flex items-center gap-1.5">
              <Play class="w-3.5 h-3.5" />
              {{ scene.name }}
            </div>
            <div
              class="text-xs mt-1 font-mono"
              :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
            >
              {{ scene.description }}
            </div>
          </button>
        </div>
      </div>

      <!-- 输入 -->
      <div class="space-y-2">
        <label
          class="block text-xs mb-1 font-medium"
          :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
        >
          {{ inputLabel }}
        </label>
        <input
          v-model="input"
          type="text"
          :placeholder="placeholder"
          class="w-full px-3 py-2 rounded-md border text-sm font-mono"
          :class="theme === 'dark'
            ? 'bg-slate-800 border-slate-600 text-slate-200 focus:border-pink-500'
            : 'bg-white border-slate-300 text-slate-800 focus:border-pink-500'"
          @keyup.enter="onRun"
        />
        <p class="text-xs" :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'">
          {{ hint }}
        </p>
        <button
          class="w-full py-2 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
          :class="theme === 'dark'
            ? 'bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400'
            : 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600'"
          :disabled="!canOperate || input.trim() === ''"
          @click="onRun"
        >
          <Sparkles class="w-4 h-4" />
          {{ runLabel }}
        </button>
      </div>

      <!-- 前向结果 → 转回中缀 -->
      <button
        v-if="showReverse"
        class="w-full py-2 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
        :class="theme === 'dark'
          ? 'bg-emerald-900/30 border-emerald-600 text-emerald-300 hover:bg-emerald-900/50'
          : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'"
        :disabled="!canOperate"
        @click="emit('reverse')"
      >
        <CornerDownLeft class="w-4 h-4" />
        将结果 {{ result }} 转回中缀
      </button>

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
        清空
      </button>
    </div>
  </div>
</template>
