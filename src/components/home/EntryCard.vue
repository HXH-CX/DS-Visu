<script setup lang="ts">
/**
 * EntryCard.vue — 首页入口卡片
 * 深浅双主题支持
 */
import { ArrowRight } from 'lucide-vue-next';

interface Props {
  title: string;
  subtitle: string;
  description: string;
  accentColor: 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'lime' | 'teal' | 'sky';
  icon: 'sequence' | 'linked' | 'stack' | 'queue' | 'app' | 'tree' | 'sort' | 'graph' | 'search';
  isDark?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isDark: true,
});

const emit = defineEmits<{
  enter: [type: string];
}>();

// 深色配色
const darkMap: Record<Props['accentColor'], {
  iconFrom: string; iconTo: string;
  textGradient: string; glowColor: string; glowHover: string;
  accentHex: string;
}> = {
  blue: {
    iconFrom: 'from-blue-500', iconTo: 'to-cyan-400',
    textGradient: 'from-blue-400 to-cyan-300',
    glowColor: 'rgba(59, 130, 246, 0.5)',
    glowHover: 'hover:shadow-blue-500/40',
    accentHex: '#60A5FA',
  },
  indigo: {
    iconFrom: 'from-violet-500', iconTo: 'to-fuchsia-400',
    textGradient: 'from-violet-400 to-fuchsia-300',
    glowColor: 'rgba(139, 92, 246, 0.5)',
    glowHover: 'hover:shadow-violet-500/40',
    accentHex: '#A78BFA',
  },
  emerald: {
    iconFrom: 'from-emerald-500', iconTo: 'to-teal-400',
    textGradient: 'from-emerald-400 to-teal-300',
    glowColor: 'rgba(16, 185, 129, 0.5)',
    glowHover: 'hover:shadow-emerald-500/40',
    accentHex: '#34D399',
  },
  amber: {
    iconFrom: 'from-amber-500', iconTo: 'to-orange-400',
    textGradient: 'from-amber-400 to-orange-300',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    glowHover: 'hover:shadow-amber-500/40',
    accentHex: '#FBBF24',
  },
  rose: {
    iconFrom: 'from-pink-500', iconTo: 'to-rose-400',
    textGradient: 'from-pink-400 to-rose-300',
    glowColor: 'rgba(244, 63, 94, 0.5)',
    glowHover: 'hover:shadow-rose-500/40',
    accentHex: '#FB7185',
  },
  cyan: {
    iconFrom: 'from-cyan-500', iconTo: 'to-sky-400',
    textGradient: 'from-cyan-400 to-sky-300',
    glowColor: 'rgba(6, 182, 212, 0.5)',
    glowHover: 'hover:shadow-cyan-500/40',
    accentHex: '#22D3EE',
  },
  lime: {
    iconFrom: 'from-lime-500', iconTo: 'to-green-400',
    textGradient: 'from-lime-400 to-green-300',
    glowColor: 'rgba(132, 204, 22, 0.5)',
    glowHover: 'hover:shadow-lime-500/40',
    accentHex: '#A3E635',
  },
  teal: {
    iconFrom: 'from-teal-500', iconTo: 'to-emerald-400',
    textGradient: 'from-teal-400 to-emerald-300',
    glowColor: 'rgba(20, 184, 166, 0.5)',
    glowHover: 'hover:shadow-teal-500/40',
    accentHex: '#2DD4BF',
  },
  sky: {
    iconFrom: 'from-sky-500', iconTo: 'to-cyan-400',
    textGradient: 'from-sky-400 to-cyan-300',
    glowColor: 'rgba(14, 165, 233, 0.5)',
    glowHover: 'hover:shadow-sky-500/40',
    accentHex: '#38BDF8',
  },
};

// 浅色配色
const lightMap: Record<Props['accentColor'], {
  iconFrom: string; iconTo: string;
  textGradient: string; glowColor: string; glowHover: string;
  accentHex: string;
}> = {
  blue: {
    iconFrom: 'from-blue-500', iconTo: 'to-blue-600',
    textGradient: 'from-blue-600 to-cyan-500',
    glowColor: 'rgba(59, 130, 246, 0.18)',
    glowHover: 'hover:shadow-blue-400/40',
    accentHex: '#2563EB',
  },
  indigo: {
    iconFrom: 'from-indigo-500', iconTo: 'to-violet-600',
    textGradient: 'from-indigo-600 to-violet-500',
    glowColor: 'rgba(99, 102, 241, 0.18)',
    glowHover: 'hover:shadow-indigo-400/40',
    accentHex: '#4F46E5',
  },
  emerald: {
    iconFrom: 'from-emerald-500', iconTo: 'to-teal-600',
    textGradient: 'from-emerald-600 to-teal-500',
    glowColor: 'rgba(16, 185, 129, 0.18)',
    glowHover: 'hover:shadow-emerald-400/40',
    accentHex: '#059669',
  },
  amber: {
    iconFrom: 'from-amber-500', iconTo: 'to-orange-600',
    textGradient: 'from-amber-600 to-orange-500',
    glowColor: 'rgba(245, 158, 11, 0.18)',
    glowHover: 'hover:shadow-amber-400/40',
    accentHex: '#D97706',
  },
  rose: {
    iconFrom: 'from-pink-500', iconTo: 'to-rose-600',
    textGradient: 'from-pink-600 to-rose-500',
    glowColor: 'rgba(244, 63, 94, 0.18)',
    glowHover: 'hover:shadow-rose-400/40',
    accentHex: '#E11D48',
  },
  cyan: {
    iconFrom: 'from-cyan-500', iconTo: 'to-teal-600',
    textGradient: 'from-cyan-600 to-teal-500',
    glowColor: 'rgba(6, 182, 212, 0.18)',
    glowHover: 'hover:shadow-cyan-400/40',
    accentHex: '#0891B2',
  },
  lime: {
    iconFrom: 'from-lime-500', iconTo: 'to-green-600',
    textGradient: 'from-lime-600 to-green-500',
    glowColor: 'rgba(132, 204, 22, 0.18)',
    glowHover: 'hover:shadow-lime-400/40',
    accentHex: '#4D7C0F',
  },
  teal: {
    iconFrom: 'from-teal-500', iconTo: 'to-emerald-600',
    textGradient: 'from-teal-600 to-emerald-500',
    glowColor: 'rgba(20, 184, 166, 0.18)',
    glowHover: 'hover:shadow-teal-400/40',
    accentHex: '#0D9488',
  },
  sky: {
    iconFrom: 'from-sky-500', iconTo: 'to-cyan-600',
    textGradient: 'from-sky-600 to-cyan-500',
    glowColor: 'rgba(14, 165, 233, 0.18)',
    glowHover: 'hover:shadow-sky-400/40',
    accentHex: '#0284C7',
  },
};

const c = props.isDark ? darkMap[props.accentColor] : lightMap[props.accentColor];
</script>

<template>
  <button
    class="group relative w-full text-left card-shine card-flow-border overflow-hidden rounded-2xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
    :class="[
      isDark ? 'glass-card' : 'glass-card-light',
      c.glowHover,
    ]"
    @click="emit('enter', props.icon)"
  >
    <!-- 背景光晕（hover 点亮） -->
    <div
      class="absolute -top-20 -right-20 w-48 h-48 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-3xl"
      :style="{ backgroundColor: c.glowColor }"
    />

    <!-- 卡片内容 -->
    <div class="relative p-8">
      <!-- 头部 -->
      <div class="flex items-start justify-between mb-6">
        <!-- 图标 -->
        <div class="relative">
          <div
            class="w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg"
            :class="[c.iconFrom, c.iconTo]"
          >
            <!-- 顺序表图标 -->
            <svg v-if="icon === 'sequence'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="1" y="6" width="8" height="20" rx="2" fill="white" fill-opacity="0.9" />
              <rect x="11.5" y="6" width="8" height="20" rx="2" fill="white" fill-opacity="0.7" />
              <rect x="22" y="6" width="9" height="20" rx="2" fill="white" fill-opacity="0.5" />
              <text x="5" y="19" text-anchor="middle" font-size="9" fill="#1E293B" font-weight="700" font-family="JetBrains Mono">A</text>
              <text x="15" y="19" text-anchor="middle" font-size="9" fill="#1E293B" font-weight="700" font-family="JetBrains Mono">B</text>
              <text x="25" y="19" text-anchor="middle" font-size="9" fill="#1E293B" font-weight="700" font-family="JetBrains Mono">C</text>
            </svg>
            <!-- 链表图标 -->
            <svg v-else-if="icon === 'linked'" width="32" height="32" viewBox="0 0 36 32" fill="none">
              <rect x="1" y="9" width="11" height="14" rx="2" fill="white" fill-opacity="0.9" />
              <rect x="24" y="9" width="11" height="14" rx="2" fill="white" fill-opacity="0.7" />
              <path d="M12 16 L24 16" stroke="white" stroke-width="2" marker-end="url(#carr)" />
              <defs>
                <marker id="carr" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
                  <path d="M0,0 L6,2.5 L0,5 Z" fill="white" />
                </marker>
              </defs>
              <text x="6.5" y="18" text-anchor="middle" font-size="8" fill="#1E293B" font-weight="700" font-family="JetBrains Mono">1</text>
              <text x="29.5" y="18" text-anchor="middle" font-size="8" fill="#1E293B" font-weight="700" font-family="JetBrains Mono">2</text>
            </svg>
            <!-- 栈图标：三层容器 + 向上箭头 -->
            <svg v-else-if="icon === 'stack'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="4" y="20" width="24" height="7" rx="2" fill="white" fill-opacity="0.5" />
              <rect x="4" y="12" width="24" height="7" rx="2" fill="white" fill-opacity="0.75" />
              <rect x="4" y="4" width="24" height="7" rx="2" fill="white" fill-opacity="0.95" />
              <path d="M27.5 15.5 L27.5 8" stroke="white" stroke-width="1.8" stroke-linecap="round" />
              <path d="M25.5 10 L27.5 7.5 L29.5 10" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <!-- 应用图标：一对括号 + 中心点（括号匹配） -->
            <svg v-else-if="icon === 'app'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M11 4 C6 4 6 11 6 16 C6 21 6 28 11 28" stroke="white" stroke-width="2.4" stroke-linecap="round" fill="none" />
              <path d="M21 4 C26 4 26 11 26 16 C26 21 26 28 21 28" stroke="white" stroke-width="2.4" stroke-linecap="round" fill="none" fill-opacity="0.75" />
              <circle cx="16" cy="16" r="2.4" fill="white" />
            </svg>
            <!-- 二叉树图标：根 + 左右孩子 -->
            <svg v-else-if="icon === 'tree'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M16 9 L8 17 M16 9 L24 17 M8 17 L4 25 M8 17 L12 25" stroke="white" stroke-width="1.6" stroke-opacity="0.85" stroke-linecap="round" />
              <circle cx="16" cy="8" r="4" fill="white" />
              <circle cx="8" cy="17" r="3.4" fill="white" fill-opacity="0.85" />
              <circle cx="24" cy="17" r="3.4" fill="white" fill-opacity="0.85" />
              <circle cx="4" cy="25" r="2.6" fill="white" fill-opacity="0.65" />
              <circle cx="12" cy="25" r="2.6" fill="white" fill-opacity="0.65" />
            </svg>
            <!-- 排序图标：高低不一的柱子 -->
            <svg v-else-if="icon === 'sort'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="18" width="5" height="11" rx="1.5" fill="white" fill-opacity="0.65" />
              <rect x="10.5" y="12" width="5" height="17" rx="1.5" fill="white" fill-opacity="0.8" />
              <rect x="18" y="7" width="5" height="22" rx="1.5" fill="white" fill-opacity="0.9" />
              <rect x="25.5" y="3" width="5" height="26" rx="1.5" fill="white" />
            </svg>
            <!-- 图图标：三角形顶点 + 连线 -->
            <svg v-else-if="icon === 'graph'" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M9 9 L23 9 M9 9 L16 24 M23 9 L16 24" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.85" />
              <circle cx="9" cy="9" r="4" fill="white" />
              <circle cx="23" cy="9" r="4" fill="white" fill-opacity="0.85" />
              <circle cx="16" cy="24" r="4" fill="white" fill-opacity="0.7" />
            </svg>
            <!-- 查找图标：柱子 + 放大镜 -->
            <svg v-else-if="icon === 'search'" width="32" height="32" viewBox="0 0 34 32" fill="none">
              <rect x="2" y="16" width="5" height="12" rx="1.5" fill="white" fill-opacity="0.55" />
              <rect x="9.5" y="11" width="5" height="17" rx="1.5" fill="white" fill-opacity="0.7" />
              <rect x="17" y="6" width="5" height="22" rx="1.5" fill="white" fill-opacity="0.85" />
              <circle cx="25" cy="19" r="6.5" stroke="white" stroke-width="2.2" fill="none" />
              <path d="M29.5 23.5 L33 27" stroke="white" stroke-width="2.2" stroke-linecap="round" />
            </svg>
            <!-- 队列图标：管道 + 三个球（FIFO） -->
            <svg v-else width="34" height="32" viewBox="0 0 34 32" fill="none">
              <rect x="2" y="10" width="30" height="12" rx="6" fill="rgba(255,255,255,0.18)" stroke="white" stroke-width="1.6" />
              <circle cx="10" cy="16" r="3.4" fill="white" />
              <circle cx="18" cy="16" r="3.4" fill="white" fill-opacity="0.75" />
              <circle cx="26" cy="16" r="3.4" fill="white" fill-opacity="0.5" />
            </svg>
          </div>
          <!-- 光晕 -->
          <div
            class="absolute inset-0 rounded-2xl blur-xl opacity-40 -z-10"
            :class="[c.iconFrom, c.iconTo]"
          />
        </div>

        <!-- 版本标签 -->
        <span
          class="text-xs px-2.5 py-1 rounded-full border"
          :class="isDark
            ? 'bg-white/10 text-slate-300 border-white/10'
            : 'bg-slate-100 text-slate-500 border-slate-200'"
        >
          v1.0
        </span>
      </div>

      <!-- 标题 -->
      <h3
        class="text-2xl font-extrabold mb-1.5 bg-gradient-to-r bg-clip-text text-transparent"
        :class="c.textGradient"
      >
        {{ title }}
      </h3>
      <p
        class="text-xs font-mono mb-4 tracking-wider uppercase"
        :class="isDark ? 'text-slate-500' : 'text-slate-400'"
      >
        {{ subtitle }}
      </p>

      <!-- 描述 -->
      <p
        class="text-sm leading-relaxed mb-6"
        :class="isDark ? 'text-slate-400' : 'text-slate-600'"
      >
        {{ description }}
      </p>

      <!-- 进入按钮 -->
      <div class="flex items-center gap-2 text-sm font-semibold relative" :style="{ color: c.accentHex }">
        <span>开始探索</span>
        <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        <div
          class="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-full"
          :style="{ backgroundColor: c.accentHex }"
        />
      </div>
    </div>
  </button>
</template>
