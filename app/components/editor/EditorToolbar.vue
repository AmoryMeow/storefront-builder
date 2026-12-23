<script setup lang="ts">
import { Monitor, Smartphone, Tablet, type LucideIcon } from '@lucide/vue'
import { devices, type Device } from '~/types/device'

const device = defineModel<Device>('device', { required: true })

const deviceIcons = {
  Desktop: Monitor,
  Tablet,
  Mobile: Smartphone,
} satisfies Record<Device, LucideIcon>
</script>

<template>
  <header>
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
</template>

<style scoped>
header {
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

@media (max-width: 960px) {
  header {
    padding: 0 12px;
  }

  h1 {
    font-size: 14px;
  }
}

@media (max-width: 640px) {
  header {
    grid-template-columns: 1fr;
    justify-items: center;
    padding-block: 8px;
  }
}
</style>
