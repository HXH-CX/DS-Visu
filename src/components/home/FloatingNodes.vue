<script setup lang="ts">
/**
 * FloatingNodes.vue — 首页动效背景
 * Canvas 粒子连线 + SVG 数据结构元素 + 鼠标视差
 * 支持 light / dark 两套主题
 */
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useTheme } from '@/composables/useTheme';

const { theme } = useTheme();

// ========== Canvas 粒子 ==========
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

const canvasRef = ref<HTMLCanvasElement | null>(null);
let particles: Particle[] = [];
let mouse = { x: -1000, y: -1000 };
let rafId: number | null = null;
let width = 0;
let height = 0;

// 浅色 / 深色两套粒子颜色
const PARTICLE_COLORS_DARK = [
  'rgba(96, 165, 250,',   // blue-400
  'rgba(167, 139, 250,',  // violet-400
  'rgba(244, 114, 182,',  // pink-400
  'rgba(52, 211, 153,',   // emerald-400
];
const PARTICLE_COLORS_LIGHT = [
  'rgba(59, 130, 246,',   // blue-500
  'rgba(139, 92, 246,',   // violet-500
  'rgba(236, 72, 153,',   // pink-500
  'rgba(16, 185, 129,',   // emerald-500
];

function initCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  width = window.innerWidth;
  height = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);

  const count = Math.min(80, Math.floor((width * height) / 18000));
  const colors = theme.value === 'dark' ? PARTICLE_COLORS_DARK : PARTICLE_COLORS_LIGHT;
  particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

function drawParticles() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
  }

  // 粒子间连线（距离 < 140）
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        const opacity = (1 - dist / 140) * (theme.value === 'dark' ? 0.3 : 0.15);
        ctx.strokeStyle = theme.value === 'dark'
          ? `rgba(147, 197, 253, ${opacity})`
          : `rgba(96, 165, 250, ${opacity})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }

    // 鼠标连到附近粒子（距离 < 180）
    const dx = particles[i].x - mouse.x;
    const dy = particles[i].y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 180) {
      const opacity = (1 - dist / 180) * (theme.value === 'dark' ? 0.5 : 0.4);
      ctx.strokeStyle = theme.value === 'dark'
        ? `rgba(244, 114, 182, ${opacity})`
        : `rgba(236, 72, 153, ${opacity})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mouse.x, mouse.y);
      ctx.lineTo(particles[i].x, particles[i].y);
      ctx.stroke();
    }
  }

  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color + '0.9)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
    ctx.fillStyle = p.color + '0.15)';
    ctx.fill();
  }

  rafId = requestAnimationFrame(drawParticles);
}

function handleMouseMove(e: MouseEvent) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}
function handleMouseLeave() {
  mouse.x = -1000;
  mouse.y = -1000;
}
function handleResize() {
  initCanvas();
}

// 主题变化时重建粒子（颜色换一套）
watch(theme, () => {
  initCanvas();
});

// ========== SVG 漂浮节点 ==========
interface SvgNode {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  colorDark: string;
  colorLight: string;
  value: string;
  type: 'box' | 'circle';
}

const svgNodes = ref<SvgNode[]>([]);

function initSvgNodes() {
  const values = ['A', 'B', 'C', 'D', '1', '2', '3', '4', 'null', 'head', 'top'];
  const colorsDark = ['#60A5FA', '#A78BFA', '#F472B6', '#34D399', '#FBBF24'];
  const colorsLight = ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
  const types: ('box' | 'circle')[] = ['box', 'circle'];

  const list: SvgNode[] = [];
  for (let i = 0; i < 12; i++) {
    list.push({
      id: i,
      x: 5 + Math.random() * 90,
      y: 10 + Math.random() * 80,
      size: 32 + Math.random() * 32,
      delay: Math.random() * 6,
      duration: 10 + Math.random() * 8,
      colorDark: colorsDark[Math.floor(Math.random() * colorsDark.length)],
      colorLight: colorsLight[Math.floor(Math.random() * colorsLight.length)],
      value: values[Math.floor(Math.random() * values.length)],
      type: types[Math.floor(Math.random() * types.length)],
    });
  }
  svgNodes.value = list;
}

// 视差
const parallaxOffset = ref({ x: 0, y: 0 });
function handleParallax(e: MouseEvent) {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  parallaxOffset.value = {
    x: (e.clientX - cx) * 0.02,
    y: (e.clientY - cy) * 0.02,
  };
}

onMounted(() => {
  initCanvas();
  drawParticles();
  initSvgNodes();
  window.addEventListener('resize', handleResize);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseleave', handleMouseLeave);
  window.addEventListener('mousemove', handleParallax);
});

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('mousemove', handleMouseMove);
  window.removeEventListener('mouseleave', handleMouseLeave);
  window.removeEventListener('mousemove', handleParallax);
});
</script>

<template>
  <div class="fixed inset-0 overflow-hidden pointer-events-none z-0">
    <!-- ========== 深色背景 ========== -->
    <template v-if="theme === 'dark'">
      <div class="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 50% 30%, rgba(59, 130, 246, 0.25) 0%, transparent 60%)" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 80% 70%, rgba(139, 92, 246, 0.18) 0%, transparent 50%)" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 20% 80%, rgba(236, 72, 153, 0.12) 0%, transparent 50%)" />
      <svg class="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="dark-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#64748B" stroke-width="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dark-grid)" />
      </svg>
    </template>

    <!-- ========== 浅色背景 ========== -->
    <template v-else>
      <div class="absolute inset-0 bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 50% 30%, rgba(59, 130, 246, 0.12) 0%, transparent 60%)" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 80% 70%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)" />
      <div class="absolute inset-0" style="background: radial-gradient(ellipse at 20% 80%, rgba(236, 72, 153, 0.08) 0%, transparent 50%)" />
      <svg class="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="light-grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#94A3B8" stroke-width="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#light-grid)" />
      </svg>
      <!-- 浅色光晕 -->
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-glow-pulse" />
      <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-glow-pulse" style="animation-delay: 2s" />
    </template>

    <!-- Canvas 粒子连线层（两套主题共用） -->
    <canvas ref="canvasRef" class="particle-canvas" />

    <!-- SVG 漂浮节点（主题切换颜色） -->
    <svg
      class="absolute inset-0 w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      :style="{
        transform: `translate(${parallaxOffset.x}px, ${parallaxOffset.y}px)`,
        transition: 'transform 0.3s ease-out',
      }"
    >
      <!-- 漂浮节点 -->
      <g
        v-for="node in svgNodes"
        :key="node.id"
        :transform="`translate(${node.x}%, ${node.y}%)`"
        :style="{
          animation: `float-medium ${node.duration}s ease-in-out ${node.delay}s infinite`,
          opacity: theme === 'dark' ? 0.55 : 0.5,
        }"
      >
        <template v-if="node.type === 'box'">
          <rect
            :x="'-' + node.size / 2"
            :y="'-' + node.size / 4"
            :width="node.size"
            :height="node.size * 0.5"
            rx="6"
            :fill="theme === 'dark' ? node.colorDark : node.colorLight"
            :fill-opacity="theme === 'dark' ? 0.2 : 0.15"
            :stroke="theme === 'dark' ? node.colorDark : node.colorLight"
            stroke-width="1.5"
          />
          <text
            :x="0"
            :y="node.size * 0.18"
            text-anchor="middle"
            :fill="theme === 'dark' ? 'white' : '#1E293B'"
            font-size="11"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
          >
            {{ node.value }}
          </text>
        </template>
        <template v-else>
          <circle
            cx="0"
            cy="0"
            :r="node.size * 0.35"
            :fill="theme === 'dark' ? node.colorDark : node.colorLight"
            :fill-opacity="theme === 'dark' ? 0.2 : 0.15"
            :stroke="theme === 'dark' ? node.colorDark : node.colorLight"
            stroke-width="1.5"
          />
          <text
            x="0"
            y="4"
            text-anchor="middle"
            :fill="theme === 'dark' ? 'white' : '#1E293B'"
            font-size="11"
            font-weight="700"
            font-family="JetBrains Mono, monospace"
          >
            {{ node.value }}
          </text>
        </template>
      </g>

      <!-- 装饰箭头 -->
      <defs>
        <marker id="arrow-multi" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8 Z" :fill="theme === 'dark' ? '#60A5FA' : '#3B82F6'" />
        </marker>
      </defs>
      <g :opacity="theme === 'dark' ? 0.35 : 0.25">
        <path
          v-for="i in 3"
          :key="'arr-' + i"
          :d="`M ${15 + i * 25}% ${15 + i * 20}% Q ${40 + i * 12}% ${5 + i * 10}%, ${75 - i * 8}% ${25 + i * 15}%`"
          fill="none"
          :stroke="theme === 'dark' ? '#60A5FA' : '#3B82F6'"
          stroke-width="1.5"
          stroke-dasharray="4 6"
          marker-end="url(#arrow-multi)"
          :style="{
            animation: `dash-flow ${5 + i}s linear infinite`,
            animationDelay: i * 1.5 + 's',
          }"
        />
      </g>
    </svg>

    <!-- 底部渐变遮罩 -->
    <div v-if="theme === 'dark'" class="absolute inset-0" style="background: linear-gradient(to bottom, rgba(15,23,42,0.3) 0%, transparent 20%, transparent 80%, rgba(15,23,42,0.4) 100%)" />
    <div v-else class="absolute inset-0" style="background: linear-gradient(to bottom, rgba(248,250,252,0.3) 0%, transparent 20%, transparent 80%, rgba(248,250,252,0.4) 100%)" />
  </div>
</template>

<style scoped>
@keyframes dash-flow {
  to { stroke-dashoffset: -100; }
}
</style>
