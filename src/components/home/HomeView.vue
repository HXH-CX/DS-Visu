<script setup lang="ts">
/**
 * HomeView.vue — 首页（深浅双主题）
 */
import { BarChart3, Code2, Play, Sparkles, Sun, Moon } from 'lucide-vue-next';
import FloatingNodes from './FloatingNodes.vue';
import EntryCard from './EntryCard.vue';
import { useTheme } from '@/composables/useTheme';
import { useStudyTools, STUDY_TAB_LABELS } from '@/composables/useStudyTools';

const { theme, toggle } = useTheme();
const { bookmarks } = useStudyTools();

const emit = defineEmits<{
  enter: [type: 'sequence' | 'linked' | 'stack' | 'queue' | 'app' | 'tree' | 'sort' | 'graph' | 'search'];
}>();

function handleEnter(type: string) {
  if (
    type === 'sequence' ||
    type === 'linked' ||
    type === 'stack' ||
    type === 'queue' ||
    type === 'app' ||
    type === 'tree' ||
    type === 'sort' ||
    type === 'graph' ||
    type === 'search'
  )
    emit('enter', type);
}
</script>

<template>
  <div class="relative min-h-screen">
    <!-- 粒子背景 -->
    <FloatingNodes />

    <!-- 主内容 -->
    <div class="relative z-10 min-h-screen flex flex-col">
      <!-- ========== 顶部导航 ========== -->
      <header
        class="px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between animate-fade-in-up"
      >
        <!-- Logo + 品牌 -->
        <div class="flex items-center gap-3">
          <!-- 深色 Logo -->
          <template v-if="theme === 'dark'">
            <div class="relative w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <div class="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-400 via-violet-400 to-pink-400 blur-md opacity-60 -z-10" />
              <BarChart3 class="w-5 h-5 text-white" />
            </div>
            <span class="text-lg font-bold text-white tracking-tight">DS-Visu</span>
          </template>
          <!-- 浅色 Logo -->
          <template v-else>
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
              <BarChart3 class="w-5 h-5 text-white" />
            </div>
            <span class="text-lg font-bold text-slate-800 tracking-tight">DS-Visu</span>
          </template>
        </div>

        <!-- 右侧：主题切换 + 状态 -->
        <div class="flex items-center gap-3">
          <!-- 状态标签（深浅切换） -->
          <div
            class="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-colors"
            :class="theme === 'dark'
              ? 'glass text-slate-300'
              : 'glass-light text-slate-600'"
          >
            <Code2
              class="w-4 h-4"
              :class="theme === 'dark' ? 'text-blue-400' : 'text-blue-500'"
            />
            <span>C 语言伪代码对照</span>
            <div
              class="w-1.5 h-1.5 rounded-full"
              :class="theme === 'dark' ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-500'"
            />
          </div>

          <!-- 主题切换按钮 -->
          <button
            class="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110"
            :class="theme === 'dark'
              ? 'glass text-amber-300 hover:text-amber-200'
              : 'glass-light text-indigo-600 hover:text-indigo-500'"
            :title="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            @click="toggle"
          >
            <Sun v-if="theme === 'dark'" class="w-5 h-5" />
            <Moon v-else class="w-5 h-5" />
          </button>
        </div>
      </header>

      <!-- ========== Hero 区域 ========== -->
      <main class="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 -mt-4 sm:-mt-8">
        <div class="text-center mb-10 sm:mb-14 max-w-3xl">
          <!-- 小标签 -->
          <div
            class="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium mb-6 sm:mb-8 animate-fade-in-up delay-100 transition-colors"
            :class="theme === 'dark'
              ? 'glass text-slate-200'
              : 'glass-light text-slate-600'"
          >
            <Sparkles
              class="w-3.5 h-3.5"
              :class="theme === 'dark' ? 'text-pink-400' : 'text-pink-500'"
            />
            <span>交互式动画 · 零门槛上手 · 完全免费</span>
          </div>

          <!-- 主标题 -->
          <h1
            class="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-5 tracking-tight leading-[1.05] animate-fade-in-up delay-200"
          >
            <span
              :class="theme === 'dark' ? 'text-white' : 'text-slate-800'"
            >数据结构，</span>
            <br />
            <span class="text-gradient-shine">一看就懂</span>
          </h1>

          <!-- 副标题 -->
          <p
            class="text-base sm:text-lg md:text-xl leading-relaxed max-w-xl mx-auto px-2 animate-fade-in-up delay-300 transition-colors"
            :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-600'"
          >
            通过
            <span
              class="font-semibold"
              :class="theme === 'dark' ? 'text-blue-400' : 'text-blue-600'"
            >实时动画</span>
            ，把课本上的顺序表、链表、栈、队列
            <br class="hidden md:block" />
            从
            <span
              class="font-semibold"
              :class="theme === 'dark' ? 'text-pink-400' : 'text-pink-600'"
            >静态图示</span>
            变成可以
            <span
              class="font-semibold"
              :class="theme === 'dark' ? 'text-violet-400' : 'text-violet-600'"
            >操作的活结构</span>
            。
          </p>

          <!-- CTA 按钮 -->
          <div class="mt-8 flex items-center justify-center gap-4 animate-fade-in-up delay-400">
            <button
              class="group relative px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500 text-white font-semibold text-base shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 transition-all hover:-translate-y-0.5"
              @click="handleEnter('sequence')"
            >
              <span class="relative z-10 flex items-center gap-2">
                <Play class="w-4 h-4" />
                立即开始
              </span>
            </button>
          </div>
        </div>

        <!-- 我的收藏 -->
        <div
          v-if="bookmarks.length > 0"
          class="w-full max-w-7xl flex flex-wrap items-center gap-2 animate-fade-in-up"
        >
          <span
            class="text-xs font-semibold uppercase tracking-wider mr-1"
            :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
          >
            我的收藏
          </span>
          <button
            v-for="key in bookmarks"
            :key="key"
            class="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:scale-105"
            :class="theme === 'dark'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
              : 'bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100'"
            @click="handleEnter(key)"
          >
            {{ STUDY_TAB_LABELS[key] }}
          </button>
        </div>

        <!-- 入口卡片组 -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 w-full max-w-7xl animate-fade-in-up delay-500">
          <EntryCard
            title="顺序表"
            subtitle="Sequential List"
            description="数组实现的线性表，按下标随机访问。插入、删除时元素整体后移/前移的过程一目了然。"
            accent-color="blue"
            icon="sequence"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="链表"
            subtitle="Linked List · 4 种形态"
            description="指针串联的节点，含单向、单向循环、双向、双向循环。看清每一个指针断开与重新连接的瞬间。"
            accent-color="indigo"
            icon="linked"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="栈"
            subtitle="Stack · 顺序栈 / 链栈"
            description="后进先出的线性结构。看清 push 入栈、pop 出栈时栈顶指针如何移动，两种实现的差异一目了然。"
            accent-color="emerald"
            icon="stack"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="队列"
            subtitle="Queue · 循环队列 / 链队列"
            description="先进先出的线性结构。看清 front 与 rear 指针在循环队列中如何回绕，以及链队列头尾指针的移动。"
            accent-color="amber"
            icon="queue"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="二叉树"
            subtitle="Binary Tree · 四种遍历"
            description="链式存储的二叉树。前序、中序、后序与层次遍历逐结点动画，访问顺序实时记录在画布下方。"
            accent-color="cyan"
            icon="tree"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="排序"
            subtitle="Sorting · 5 种算法"
            description="冒泡、选择、插入、快速、堆排序。柱状图逐次比较与交换，算法效率差异一眼可见。"
            accent-color="lime"
            icon="sort"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="栈的应用"
            subtitle="Applications · 括号匹配 / 中缀↔前后缀"
            description="用栈解决真实问题：括号匹配逐字符入栈比对；中缀表达式转换为后缀/前缀，并可一键把结果再转回中缀。"
            accent-color="rose"
            icon="app"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="图"
            subtitle="Graph · DFS / BFS"
            description="无向图的邻接矩阵与邻接表存储。深度优先沿路径深入、广度优先逐层扩展，递归栈与队列内容同步可见。"
            accent-color="teal"
            icon="graph"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
          <EntryCard
            title="查找"
            subtitle="Search · 顺序 / 二分 / BST / 哈希"
            description="顺序查找逐个比较，二分查找收缩区间；二叉搜索树沿比较路径深入，哈希表先定位桶再沿链查找。"
            accent-color="sky"
            icon="search"
            :is-dark="theme === 'dark'"
            @enter="handleEnter"
          />
        </div>

        <!-- 底部特性 -->
        <div
          class="mt-10 sm:mt-14 flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-3 text-xs sm:text-sm transition-colors"
          :class="theme === 'dark' ? 'text-slate-400' : 'text-slate-500'"
        >
          <div class="flex items-center gap-2">
            <div
              class="w-2 h-2 rounded-full"
              :class="theme === 'dark' ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-emerald-500'"
            />
            <span>纯前端，无需登录</span>
          </div>
          <div class="flex items-center gap-2">
            <div
              class="w-2 h-2 rounded-full"
              :class="theme === 'dark' ? 'bg-blue-400 shadow-sm shadow-blue-400/50' : 'bg-blue-500'"
            />
            <span>C 语言伪代码同步高亮</span>
          </div>
          <div class="flex items-center gap-2">
            <div
              class="w-2 h-2 rounded-full"
              :class="theme === 'dark' ? 'bg-violet-400 shadow-sm shadow-violet-400/50' : 'bg-violet-500'"
            />
            <span>暂停 / 单步 / 调速</span>
          </div>
          <div class="flex items-center gap-2">
            <div
              class="w-2 h-2 rounded-full"
              :class="theme === 'dark' ? 'bg-pink-400 shadow-sm shadow-pink-400/50' : 'bg-pink-500'"
            />
            <span>预设演示场景</span>
          </div>
        </div>
      </main>

      <!-- 底部 -->
      <footer
        class="px-4 sm:px-8 py-5 sm:py-6 text-center text-xs sm:text-sm transition-colors"
        :class="theme === 'dark' ? 'text-slate-500' : 'text-slate-400'"
      >
        <p>为《数据结构》课程打造 · Made with Vue 3 + TailwindCSS</p>
      </footer>
    </div>
  </div>
</template>
