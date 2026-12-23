<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { useAppViewModel } from '@/viewmodels/useAppViewModel';
import { useInstrumentViewModel } from '@/viewmodels/useInstrumentViewModel';

const appVm = useAppViewModel();
const instVm = useInstrumentViewModel();
const logConsoleEl = ref<HTMLElement | null>(null);

watch(
  () => instVm.logs.value.length,
  async () => {
    await nextTick();
    if (logConsoleEl.value) {
      logConsoleEl.value.scrollTop = logConsoleEl.value.scrollHeight;
    }
  }
);

function onSelectDisplayType(e: Event) {
  const ix = Number((e.target as HTMLSelectElement).value);
  if (Number.isFinite(ix) && ix > 0) {
    instVm.selectDisplayType(ix);
  }
}

async function onImportCcss(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  await instVm.importCcssFile(file);
  input.value = '';
}
</script>

<template>
  <section id="view-connect" class="view-section">
    <div class="section-head">
      <div>
        <h2>连接测色仪器</h2>
        <p>通过 Chrome / Edge 浏览器直接连接主流色度计与光谱仪，无需安装桌面客户端即可完成自动测色。</p>
        <div v-if="instVm.browserCapabilities.allHardwareSupported" id="browser-capability-bar" class="section-status-inline">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="7" fill="currentColor" fill-opacity="0.16" />
            <path d="M5 8.2L7 10.2L11.2 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>HTTPS · WebHID · WebUSB · Web Serial 硬件接口已就绪</span>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button id="btn-open-catalog" class="btn" @click="appVm.openGuideModal('catalog')">
          支持仪器清单
        </button>
        <button id="btn-go-sequence" class="btn btn-primary" @click="appVm.switchView('sequence')">
          前往配置颜色序列 →
        </button>
      </div>
    </div>

    <!-- Progressive Disclosure: Only expand warning banner when browser lacks hardware APIs -->
    <div
      v-if="!instVm.browserCapabilities.allHardwareSupported"
      id="browser-capability-bar"
      class="capability-bar cap-warn"
    >
      <div class="cap-items">
        <span class="cap-title">浏览器接口检测：</span>
        <span class="cap-pill" :class="instVm.browserCapabilities.isSecureContext ? 'ok' : 'no'">
          {{ instVm.browserCapabilities.isSecureContext ? '✓' : '✕' }} HTTPS 安全上下文
        </span>
        <span class="cap-pill" :class="instVm.browserCapabilities.webHid ? 'ok' : 'no'">
          {{ instVm.browserCapabilities.webHid ? '✓' : '✕' }} WebHID
        </span>
        <span class="cap-pill" :class="instVm.browserCapabilities.webUsb ? 'ok' : 'no'">
          {{ instVm.browserCapabilities.webUsb ? '✓' : '✕' }} WebUSB
        </span>
        <span class="cap-pill" :class="instVm.browserCapabilities.webSerial ? 'ok' : 'no'">
          {{ instVm.browserCapabilities.webSerial ? '✓' : '✕' }} Web Serial
        </span>
      </div>
      <div class="cap-hint">
        当前浏览器缺少部分硬件接口，建议使用桌面版 <strong>Chrome / Edge</strong> 并通过 HTTPS 或 localhost 访问；您仍可使用下方「虚拟测色仪」体验完整流程。
      </div>
    </div>

    <div class="instrument-grid">
      <!-- Card 1: WebHID -->
      <article id="card-webhid" class="instrument-card" :class="{ connected: instVm.connectionMode.value === 'webhid' }">
        <div>
          <div class="inst-card-head">
            <div class="inst-icon-wrap inst-icon-hid" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
              </svg>
            </div>
            <div class="inst-meta">
              <span class="proto-pill proto-hid">WebHID · 免换驱动</span>
              <span class="proto-tag">色度计</span>
            </div>
          </div>
          <h3 class="inst-card-title">WebHID 色度计（即插即用）</h3>
          <p class="inst-card-desc">自动识别并驱动所有基于 USB HID 的显示色度计，Windows / macOS 无需替换驱动。</p>
          <ul class="inst-specs">
            <li>• <strong>X-Rite / Calibrite</strong>：i1Display Pro / Plus / Studio、ColorMunki Display、ColorChecker Display（已真机验证）</li>
            <li>• <strong>GretagMacbeth / Lenovo</strong>：Huey、Lenovo W 系列内置色度计</li>
            <li>• <strong>Hughski</strong>：ColorHug、ColorHug2</li>
          </ul>
        </div>
        <div class="inst-actions">
          <button
            id="btn-connect-webhid"
            class="btn btn-primary"
            style="flex:1;"
            :disabled="!instVm.browserCapabilities.webHid"
            @click="instVm.connectWebHID()"
          >
            {{ instVm.browserCapabilities.webHid ? '连接 WebHID 色度计' : '当前浏览器不支持 WebHID' }}
          </button>
        </div>
      </article>

      <!-- Card 2: WebUSB -->
      <article id="card-webusb" class="instrument-card" :class="{ connected: instVm.connectionMode.value === 'webusb' }">
        <div>
          <div class="inst-card-head">
            <div class="inst-icon-wrap inst-icon-usb" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 18c2.5 0 3.5-12 6-12s3.5 9 6 9 3.5-6 6-6" />
                <line x1="3" y1="20" x2="21" y2="20" />
              </svg>
            </div>
            <div class="inst-meta">
              <span class="proto-pill proto-usb">WebUSB · 自动识别</span>
              <span class="proto-tag">光谱仪 &amp; 色度计</span>
            </div>
          </div>
          <h3 class="inst-card-title">WebUSB 光谱仪与色度计</h3>
          <p class="inst-card-desc">直接通过原始 USB 端点驱动主流分光光度计与色度计，自动识别设备型号与光谱能力。</p>
          <ul class="inst-specs">
            <li>• <strong>X-Rite 光谱仪</strong>：i1Pro 3 / Plus、i1Pro 2 / Eye-One Pro、ColorMunki / i1Studio</li>
            <li>• <strong>Datacolor 红蜘蛛</strong>：SpyderX、SpyderX2、Spyder (2024)、Spyder 3</li>
            <li>• <strong>其他</strong>：i1Display 1/2/Smile、DTP94/92、Image Engineering EX1、HCFR</li>
          </ul>
        </div>
        <div class="inst-actions">
          <button
            id="btn-connect-webusb"
            class="btn btn-primary"
            style="flex:1;"
            :disabled="!instVm.browserCapabilities.webUsb"
            @click="instVm.connectWebUSB()"
          >
            {{ instVm.browserCapabilities.webUsb ? '连接 WebUSB 仪器' : '当前浏览器不支持 WebUSB' }}
          </button>
        </div>
      </article>

      <!-- Card 3: Web Serial -->
      <article id="card-webserial" class="instrument-card" :class="{ connected: instVm.connectionMode.value === 'webserial' }">
        <div>
          <div class="inst-card-head">
            <div class="inst-icon-wrap inst-icon-ser" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="6" width="16" height="12" rx="3" />
                <path d="M8 10h.01M12 10h.01M16 10h.01M10 14h4" />
              </svg>
            </div>
            <div class="inst-meta">
              <span class="proto-pill proto-ser">Web Serial · 串口 / 蓝牙</span>
              <span class="proto-tag">参考级仪器</span>
            </div>
          </div>
          <h3 class="inst-card-title">Web Serial 串口参考级仪器</h3>
          <p class="inst-card-desc">通过 USB-FTDI 虚拟串口、蓝牙串口或 RS-232 适配器直连广播/参考级仪器，无需更换 WinUSB。</p>
          <div class="form-group" style="margin-top:14px;margin-bottom:0;">
            <label for="select-serial-driver">选择串口仪器型号</label>
            <select id="select-serial-driver" v-model="instVm.selectedSerialDriver.value" class="select">
              <option v-for="d in instVm.serialDrivers" :key="d.id" :value="d.id">{{ d.label }}</option>
            </select>
          </div>
        </div>
        <div class="inst-actions">
          <button
            id="btn-connect-webserial"
            class="btn btn-primary"
            style="flex:1;"
            :disabled="!instVm.browserCapabilities.webSerial"
            @click="instVm.connectWebSerial()"
          >
            {{ instVm.browserCapabilities.webSerial ? '选择串口并连接' : '当前浏览器不支持 Web Serial' }}
          </button>
        </div>
      </article>

      <!-- Card 4: Simulator -->
      <article id="card-sim" class="instrument-card" :class="{ connected: Boolean(instVm.instrumentInfo.value?.isSimulated) }">
        <div>
          <div class="inst-card-head">
            <div class="inst-icon-wrap inst-icon-sim" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="13" rx="2.5" />
                <path d="M8 21h8M12 17v4" />
              </svg>
            </div>
            <div class="inst-meta">
              <span class="proto-tag">Virtual Lab</span>
              <span class="proto-tag">免硬件演示</span>
            </div>
          </div>
          <h3 class="inst-card-title">虚拟测色仪（演示与验证）</h3>
          <p class="inst-card-desc">在未插接物理仪器时，模拟真实的广色域显示器响应与 380–730nm 光谱数据，完整体验测色与报告。</p>
          <ul class="inst-specs">
            <li>• 模拟广色域 WLED/OLED 显示特性、微小白点偏移与黑位亮度</li>
            <li>• 可切换模拟 i1Pro 3 Plus 光谱仪或 i1Display Pro 色度计</li>
            <li>• 完整验证序列配置、自动测色与 PDF / CGATS .ti3 导出</li>
          </ul>
        </div>
        <div class="inst-actions">
          <button id="btn-connect-sim-pro3" class="btn" style="flex:1;" @click="instVm.connectSimulator('sim-i1pro3')">
            模拟 i1Pro 3 Plus
          </button>
          <button id="btn-connect-sim-d3" class="btn" style="flex:1;" @click="instVm.connectSimulator('sim-i1d3')">
            模拟 i1Display Pro
          </button>
        </div>
      </article>
    </div>

    <div class="connection-bar">
      <div class="panel">
        <div class="panel-title">
          <span>当前仪器状态与校准</span>
          <div style="display:flex;gap:8px;">
            <button
              id="btn-calibrate-dark"
              class="btn btn-sm"
              :disabled="!instVm.instrumentInfo.value || instVm.isCalibrating.value"
              @click="instVm.calibrateDark()"
            >
              {{ instVm.isCalibrating.value ? '校准中...' : '执行暗电流/零点校准' }}
            </button>
            <button
              id="btn-disconnect"
              class="btn btn-sm btn-danger"
              :disabled="!instVm.instrumentInfo.value"
              @click="instVm.disconnect()"
            >
              断开连接
            </button>
          </div>
        </div>
        <div class="connected-details">
          <div class="detail-item">
            <label>仪器型号</label>
            <span>{{ instVm.instrumentInfo.value?.name || '未连接' }}</span>
          </div>
          <div class="detail-item">
            <label>序列号 (S/N)</label>
            <span class="mono">{{ instVm.instrumentInfo.value?.serial || '—' }}</span>
          </div>
          <div class="detail-item">
            <label>光谱采集</label>
            <span>
              {{ instVm.instrumentInfo.value ? (instVm.instrumentInfo.value.hasSpectral ? '支持 (380–730nm)' : '三刺激值 XYZ') : '—' }}
            </span>
          </div>
          <div class="detail-item">
            <label>校准状态</label>
            <span>
              {{ instVm.instrumentInfo.value ? (instVm.instrumentInfo.value.needsCalibration ? '建议执行暗校准' : '已就绪') : '—' }}
            </span>
          </div>
        </div>

        <!-- Display / Backlight Type & CCSS Spectral Correction -->
        <div
          v-if="instVm.instrumentInfo.value && (instVm.displayTypes.value.length > 0 || !instVm.instrumentInfo.value.hasSpectral)"
          class="disptype-bar"
        >
          <div class="disptype-row">
            <div class="disptype-field">
              <label for="select-display-type">面板 / 背光类型校正</label>
              <select
                v-if="instVm.displayTypes.value.length > 0"
                id="select-display-type"
                class="select select-sm"
                :value="instVm.selectedDisplayTypeIx.value"
                @change="onSelectDisplayType"
              >
                <option v-for="dt in instVm.displayTypes.value" :key="dt.ix" :value="dt.ix">
                  {{ dt.desc }}
                </option>
              </select>
              <span v-else class="disptype-hint">当前仪器未报告内置背光预设，可直接导入 .ccss 校正文件</span>
            </div>
            <label class="btn btn-sm" style="cursor:pointer;white-space:nowrap;">
              导入 .ccss 光谱校正
              <input type="file" accept=".ccss,.txt" style="display:none;" @change="onImportCcss" />
            </label>
          </div>
          <div v-if="instVm.activeCcssName.value" class="disptype-ccss-badge">
            ✓ 当前已启用自定义光谱校正：<strong>{{ instVm.activeCcssName.value }}</strong>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>驱动通信日志</span>
          <button id="btn-clear-log" class="btn btn-sm" @click="instVm.clearLogs()">清空</button>
        </div>
        <div ref="logConsoleEl" id="log-console" class="log-console">
          <div
            v-for="entry in instVm.logs.value"
            :key="entry.id"
            :class="entry.level === 'warn' ? 'log-line-warn' : entry.level === 'err' ? 'log-line-err' : undefined"
          >
            [{{ entry.time }}] {{ entry.msg }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
