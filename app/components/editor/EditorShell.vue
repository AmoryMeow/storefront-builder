<script setup lang="ts">
import { Monitor, Smartphone, Tablet, type LucideIcon } from '@lucide/vue'
import { devices, type Device } from '~/types/device'

const deviceIcons = {
  Desktop: Monitor,
  Tablet,
  Mobile: Smartphone,
} satisfies Record<Device, LucideIcon>

const deviceWidths = {
  Desktop: 1160,
  Tablet: 700,
  Mobile: 390,
} satisfies Record<Device, number>

const device = ref<Device>('Desktop')
const previewMaxWidth = computed(() => `${deviceWidths[device.value]}px`)
</script>

<template>
  <div class="editor">
    <header class="toolbar">
      <h1>Storefront Builder</h1>
      <UiSegmentedControl
        v-slot="{ option }"
        v-model="device"
        :options="devices"
        aria-label="Preview device"
      >
        <component
          :is="deviceIcons[option]"
          :size="18"
          :stroke-width="1.75"
          role="img"
          :aria-label="option"
        >
          <title>{{ option }}</title>
        </component>
      </UiSegmentedControl>
    </header>

    <aside class="layers" aria-labelledby="layers-title">
      <h2 id="layers-title">Layers</h2>
    </aside>

    <main class="canvas">
      <div class="storefront" :style="{ maxWidth: previewMaxWidth }">
        {{ device }}
      </div>
    </main>

    <aside class="inspector" aria-labelledby="inspector-title">
      <h2 id="inspector-title">Inspector</h2>
    </aside>
  </div>
</template>

<style scoped>
.editor {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  grid-template-rows: 68px minmax(0, 1fr);
  background-color: var(--color-surface);
}

.toolbar {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border);
}

h1 {
  font-size: 16px;
  font-weight: 620;
  letter-spacing: -0.45px;
}

aside {
  padding: 20px;
  overflow: auto;
}

h2 {
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.3px;
}

.layers {
  border-right: 1px solid var(--color-border);
}

.inspector {
  border-left: 1px solid var(--color-border);
}

.canvas {
  display: flex;
  justify-content: center;
  padding: 36px 32px 60px;
  overflow: auto;
  background-color: var(--color-canvas);
  background-image: radial-gradient(var(--color-border) 1px, transparent 1px);
  background-size: 16px 16px;
}

.storefront {
  flex: 1;
  min-width: 0;
  display: grid;
  place-items: center;
  color: var(--color-text-muted);
  background-color: var(--color-surface);
  box-shadow:
    0 2px 9px #2222390c,
    0 0 0 1px #26244610;
}
</style>
