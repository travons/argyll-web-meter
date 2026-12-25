<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { ThemeId } from '@/models/types';
import { useAppViewModel } from '@/viewmodels/useAppViewModel';
import { useInstrumentViewModel } from '@/viewmodels/useInstrumentViewModel';

const appVm = useAppViewModel();
const instVm = useInstrumentViewModel();
const logoUrl = `${import.meta.env.BASE_URL || '/'}icon-256.png`;

const themeMenuOpen = ref(false);
const pickerRef = ref<HTMLElement | null>(null);

const currentThemeMeta = computed(
  () => appVm.themeOptions.find((t) => t.id === appVm.activeTheme.value) || appVm.themeOptions[0]
);

function selectTheme(id: ThemeId) {
  appVm.setTheme(id);
  themeMenuOpen.value = false;
}

function onDocClick(e: MouseEvent) {
  if (!themeMenuOpen.value) return;
  if (pickerRef.value && !pickerRef.value.contains(e.target as Node)) {
    themeMenuOpen.value = false;
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && themeMenuOpen.value) {
    themeMenuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', onDocClick);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <header class="app-header">
    <div class="header-inner">
      <div class="brand">
        <img class="brand-logo" :src="logoUrl" alt="Web Color Meter Logo" width="32" height="32" />
        <div class="brand-text">
          <h1>Web Color Meter</h1>
          <span>在线显示测色与色彩精度评估</span>
        </div>
      </div>

      <nav class="nav-tabs" aria-label="主工作流导航">
        <button
          id="tab-connect"
          class="nav-tab"
          :class="{ active: appVm.activeView.value === 'connect' }"
          @click="appVm.switchView('connect')"
        >
          <span class="nav-step-num">1</span> 设备连接
        </button>
        <button
          id="tab-sequence"
          class="nav-tab"
          :class="{ active: appVm.activeView.value === 'sequence' }"
          @click="appVm.switchView('sequence')"
        >
          <span class="nav-step-num">2</span> 颜色序列
        </button>
        <button
          id="tab-report"
          class="nav-tab"
          :class="{ active: appVm.activeView.value === 'report' }"
          @click="appVm.switchView('report')"
        >
          <span class="nav-step-num">3</span> 测量报告
        </button>
        <button
          id="tab-live"
          class="nav-tab"
          :class="{ active: appVm.activeView.value === 'live' }"
          @click="appVm.switchView('live')"
        >
          <span class="nav-step-num">4</span> 实时调参
        </button>
      </nav>

      <div class="header-status">
        <div id="header-device-chip" class="device-chip" :class="{ connected: Boolean(instVm.instrumentInfo.value) }">
          <span class="status-dot" />
          <span id="header-device-text">{{ instVm.instrumentInfo.value?.name || '未连接仪器' }}</span>
        </div>

        <!-- Theme Picker -->
        <div ref="pickerRef" class="theme-picker-wrap">
          <button
            id="btn-theme-picker"
            type="button"
            class="btn btn-sm theme-trigger-btn"
            :aria-expanded="themeMenuOpen"
            aria-haspopup="menu"
            title="切换界面主题"
            @click.stop="themeMenuOpen = !themeMenuOpen"
          >
            <span
              class="theme-swatch-mini"
              :style="{ background: currentThemeMeta.swatches[2] }"
            />
            <span>主题</span>
          </button>

          <div v-if="themeMenuOpen" id="theme-popover" class="theme-popover" role="menu">
            <div class="theme-popover-title">选择界面主题</div>
            <button
              v-for="t in appVm.themeOptions"
              :key="t.id"
              :id="`theme-opt-${t.id}`"
              type="button"
              role="menuitemradio"
              :aria-checked="appVm.activeTheme.value === t.id"
              class="theme-option"
              :class="{ active: appVm.activeTheme.value === t.id }"
              @click="selectTheme(t.id)"
            >
              <div class="theme-option-left">
                <div class="theme-dots" aria-hidden="true">
                  <span
                    v-for="(c, i) in t.swatches"
                    :key="i"
                    class="theme-dot"
                    :style="{ background: c }"
                  />
                </div>
                <div class="theme-option-text">
                  <div class="theme-option-name">{{ t.name }}</div>
                  <div class="theme-option-sub">{{ t.subtitle }}</div>
                </div>
              </div>
              <span v-if="appVm.activeTheme.value === t.id" class="theme-check">✓</span>
            </button>
          </div>
        </div>

        <button id="btn-open-guide" class="btn btn-sm" @click="appVm.openGuideModal('catalog')">
          支持清单与指南
        </button>
      </div>
    </div>
  </header>
</template>
