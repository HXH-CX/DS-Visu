/**
 * useAnimation.ts — 动画播放引擎
 *
 * 核心流程：
 *   play(steps) → 按 speed 间隔逐个执行 step.action()
 *   pause()     → 清除定时器，记住当前 index
 *   step()      → 执行一次 step（不自动继续）
 *   reset()     → 清空所有状态
 */
import { ref, computed } from 'vue';
import { SPEED_MAP, type SpeedKey, type Step } from '@/types';

export function useAnimation() {
  const steps = ref<Step[]>([]);
  const currentIndex = ref(-1);
  const speed = ref<SpeedKey>('1x');
  const isPlaying = ref(false);
  const isPaused = ref(false);

  let timerId: number | null = null;

  const totalSteps = computed(() => steps.value.length);
  const hasStarted = computed(() => currentIndex.value >= 0);
  const isFinished = computed(() =>
    steps.value.length > 0 && currentIndex.value >= steps.value.length - 1 && !isPlaying.value
  );

  function clearTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function scheduleNext() {
    clearTimer();
    if (currentIndex.value >= steps.value.length - 1) {
      // 执行完了
      isPlaying.value = false;
      isPaused.value = false;
      return;
    }
    const delay = SPEED_MAP[speed.value];
    timerId = window.setTimeout(() => {
      tick();
    }, delay);
  }

  function tick() {
    if (currentIndex.value < steps.value.length - 1) {
      currentIndex.value++;
      steps.value[currentIndex.value].action();
      scheduleNext();
    } else {
      isPlaying.value = false;
    }
  }

  /** 从头播放一组步骤 */
  function play(newSteps?: Step[]) {
    if (newSteps) {
      steps.value = newSteps;
      currentIndex.value = -1;
    }
    if (steps.value.length === 0) return;

    // 暂停中 → 直接继续，不要重头再来（否则会把已执行的步骤再执行一次，数据错乱）
    if (isPaused.value) {
      resume();
      return;
    }
    // 单步/中途停下但未播完 → 从当前位置继续
    if (currentIndex.value >= 0 && currentIndex.value < steps.value.length - 1) {
      clearTimer();
      isPlaying.value = true;
      scheduleNext();
      return;
    }

    clearTimer();
    isPlaying.value = true;
    isPaused.value = false;

    currentIndex.value = 0;
    steps.value[0].action();
    scheduleNext();
  }

  /** 暂停 */
  function pause() {
    if (!isPlaying.value) return;
    clearTimer();
    isPlaying.value = false;
    isPaused.value = true;
  }

  /** 继续（从暂停处） */
  function resume() {
    if (!isPaused.value) return;
    isPlaying.value = true;
    isPaused.value = false;
    scheduleNext();
  }

  /** 单步执行 */
  function step() {
    if (steps.value.length === 0) return;
    if (currentIndex.value < 0) {
      // 还没开始，执行第一步
      currentIndex.value = 0;
      steps.value[0].action();
    } else if (currentIndex.value < steps.value.length - 1) {
      clearTimer();
      currentIndex.value++;
      steps.value[currentIndex.value].action();
    }
    isPlaying.value = false;
    isPaused.value = false;
  }

  /** 重置（清空所有状态） */
  function reset() {
    clearTimer();
    steps.value = [];
    currentIndex.value = -1;
    isPlaying.value = false;
    isPaused.value = false;
  }

  function setSpeed(s: SpeedKey) {
    speed.value = s;
    // 如果正在播放，重新调度
    if (isPlaying.value) {
      scheduleNext();
    }
  }

  return {
    // 状态
    steps,
    currentIndex,
    speed,
    isPlaying,
    isPaused,
    totalSteps,
    hasStarted,
    isFinished,
    // 控制
    play,
    pause,
    resume,
    step,
    reset,
    setSpeed,
  };
}
