/**
 * [ViewModel Layer] Application Navigation, Theme System, Modal & Non-blocking Toast ViewModel
 */

import { ref } from 'vue';
import type { AppViewTab, ModalTab, ThemeDefinition, ThemeId, ToastKind, ToastMessage } from '@/models/types';

const THEME_STORAGE_KEY = 'wcm_theme_v1';

export const THEME_OPTIONS: ThemeDefinition[] = [
  {
    id: 'apple',
    name: 'Apple HIG（默认）',
    subtitle: '毛玻璃导航 · 柔和中性灰 · 系统蓝',
    swatches: ['#F5F5F7', '#FFFFFF', '#0071E3'],
  },
  {
    id: 'studio',
    name: '工业极简白',
    subtitle: '纯白画廊 · 锐利细线 · 炭黑工业风',
    swatches: ['#FFFFFF', '#F3F3F3', '#111111'],
  },
  {
    id: 'risograph',
    name: '复古纸感版画',
    subtitle: '暖米色宣纸 · 衬线标题 · 朱红与明黄',
    swatches: ['#F6F1E3', '#F9E076', '#E03A1E'],
  },
  {
    id: 'oled',
    name: '暗黑光谱仪',
    subtitle: '纯黑暗房友好 · 光谱微光 · 极简反白',
    swatches: ['#000000', '#161618', '#FFFFFF'],
    isDark: true,
  },
  {
    id: 'bauhaus',
    name: '包豪斯几何',
    subtitle: '零圆角粗黑框 · 红黄蓝三原色',
    swatches: ['#FFFFFF', '#FFE600', '#0028FF'],
  },
];

const VALID_THEMES = new Set<ThemeId>(THEME_OPTIONS.map((t) => t.id));

const activeView = ref<AppViewTab>('connect');
const guideModalOpen = ref(false);
const activeModalTab = ref<ModalTab>('catalog');
const toasts = ref<ToastMessage[]>([]);
const activeTheme = ref<ThemeId>('apple');
let toastSeq = 1;

function applyThemeToDom(theme: ThemeId): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
}

(function hydrateTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (saved && VALID_THEMES.has(saved)) {
      activeTheme.value = saved;
    }
  } catch {
    // ignore storage errors
  }
  applyThemeToDom(activeTheme.value);
})();

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function showToast(text: string, kind: ToastKind = 'info', durationMs = 3600): void {
  const id = toastSeq++;
  toasts.value.push({ id, text, kind });
  if (toasts.value.length > 4) {
    toasts.value.shift();
  }
  if (durationMs > 0) {
    setTimeout(() => dismissToast(id), durationMs);
  }
}

export function dismissToast(id: number): void {
  const idx = toasts.value.findIndex((t) => t.id === id);
  if (idx >= 0) toasts.value.splice(idx, 1);
}

export function useAppViewModel() {
  function switchView(tab: AppViewTab): void {
    activeView.value = tab;
  }

  function setTheme(theme: ThemeId): void {
    if (!VALID_THEMES.has(theme)) return;
    activeTheme.value = theme;
    applyThemeToDom(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    const meta = THEME_OPTIONS.find((t) => t.id === theme);
    if (meta) showToast(`已切换主题：${meta.name}`, 'info', 2200);
  }

  function openGuideModal(defaultTab: ModalTab = 'catalog'): void {
    activeModalTab.value = defaultTab;
    guideModalOpen.value = true;
  }

  function closeGuideModal(): void {
    guideModalOpen.value = false;
  }

  function switchModalTab(tab: ModalTab): void {
    activeModalTab.value = tab;
  }

  return {
    activeView,
    activeTheme,
    themeOptions: THEME_OPTIONS,
    guideModalOpen,
    activeModalTab,
    toasts,
    switchView,
    setTheme,
    openGuideModal,
    closeGuideModal,
    switchModalTab,
    showToast,
    dismissToast,
  };
}
