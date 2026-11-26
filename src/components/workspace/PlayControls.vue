<script setup lang="ts">
/**
 * PlayControls.vue — 播放控制栏
 *
 * 播放 / 暂停 / 继续 / 单步 / 重置 + 速度调节 + 进度显示
 */
import { computed } from 'vue';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-vue-next';
import type { SpeedKey } from '@/types';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{
  isPlaying: boolean;
  isPaused: boolean;
  hasStarted: boolean;
  isFinished: boolean;
  totalSteps: number;
  currentStepIndex: number;
  speed: SpeedKey;
}>();

const emit = defineEmits<{
  play: [];
  pause: [];
  resume: [];
  step: [];
  reset: [];
  setSpeed: [s: SpeedKey];
}>();

const { theme } = useTheme();

const speeds: SpeedKey[] = ['0.5x', '1x', '1.5x', '2x'];

const progress = computed(() => {
  if (props.totalSteps === 0) return 0;
  return Math.round(((props.currentStepIndex + 1) / props.totalSteps) * 100);
});
</script>

<template>
  <div
    class="rounded-xl border transition-colors overflow-hidden"
    :class="theme === 'dark'
      ? 'bg-slate-900/80 border-slate-700'
      : 'bg-white border-slate-200 shadow-sm'"
  >
    <div class="px-4 py-3 flex items-center justify-between gap-4">
      <!-- 左：播放按钮组 -->
      <div class="flex items-center gap-2">
        <!-- 播放 / 暂停 / 继续 -->
        <button
          v-if="!isPlaying && !isPaused"
          class="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-40"
          :disabled="totalSteps === 0 || isFinished"
          @click="emit('play')"
          title="播放 (Space)"
        >
          <Play class="w-4 h-4" />
        </button>

        <button
          v-else-if="isPlaying"
          class="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 transition-all"
          @click="emit('pause')"
          title="暂停"
        >
          <Pause class="w-4 h-4" />
        </button>

        <button
          v-else-if="isPaused"
          class="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 transition-all"
          @click="emit('resume')"
          title="继续"
        >
          <Play class="w-4 h-4" />
        </button>

        <!-- 单步 -->
        <button
          class="w-10 h-10 rounded-lg border flex items-center justify-center transition-all hover:scale-105 disabled:opacity-40"
          :class="theme === 'dark'
            ? 'border-slate-700 text-slate-300 hover:border-blue-500 hover:text-blue-400'
            : 'border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-500'"
          :disabled="isPlaying || totalSteps === 0"
          @click="emit('step')"
          title="单步 →"
        >
          <SkipForward class="w-4 h-4" />
        </button>

        <!-- 重置 -->
        <button
          class="w-10 h-10 rounded-lg border flex items-center justify-center transition-all hover:scale-105"
          :class="theme === 'dark'
            ? 'border-slate-700 text-slate-400 hover:border-red-500 hover:text-red-400'
            : 'border-slate-300 text-slate-500 hover:border-red-400 hover:text-red-500'"
          @click="emit('reset')"
          title="重置"
        >
          <RotateCcw class="w-4 h-4" />
        </button>
      </div>

      <!-- 中：进度条 + 步数 -->
      <div class="flex-1 max-w-md">
        <div class="flex items-center justify-between mb-1">
          <span
            class="text-xs font-mono"
            :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
          >
            {{ currentStepIndex + 1 }} / {{ totalSteps || 0 }} 步
          </span>
          <span
            v-if="isFinished"
            class="text-xs font-semibold text-emerald-500"
          >
            ✅ 完成
          </span>
          <span
            v-else-if="isPaused"
            class="text-xs font-semibold text-amber-500"
          >
            ⏸ 暂停
          </span>
        </div>
        <!-- 进度条 -->
        <div
          class="h-1.5 rounded-full overflow-hidden"
          :class="theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'"
        >
          <div
            class="h-full rounded-full transition-all duration-300"
            :class="isPlaying
              ? 'bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500'
              : (theme === 'dark' ? 'bg-slate-400' : 'bg-slate-400')"
            :style="{ width: progress + '%' }"
          />
        </div>
      </div>

      <!-- 右：速度 -->
      <div class="flex items-center gap-1">
        <span
          class="text-xs mr-1 hidden sm:inline"
          :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
        >
          速度
        </span>
        <button
          v-for="s in speeds"
          :key="s"
          class="px-2 py-1 rounded-md text-xs font-mono font-semibold transition-all"
          :class="speed === s
            ? 'bg-blue-500 text-white shadow'
            : (theme === 'dark'
              ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200')"
          @click="emit('setSpeed', s)"
        >
          {{ s }}
        </button>
      </div>
    </div>
  </div>
</template>
