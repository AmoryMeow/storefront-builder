<script setup lang="ts">
import type { AnnouncementBlock } from '#shared/types/storefront'

defineProps<{
  block: AnnouncementBlock
}>()
</script>

<template>
  <p
    class="announcement"
    :style="{ color: block.textColor, backgroundColor: block.backgroundColor }"
  >
    {{ block.title }}
  </p>
</template>

<style scoped>
.announcement {
  min-height: 44px;
  padding: 12px 24px;
  text-align: center;
  text-wrap: balance;
  overflow-wrap: anywhere;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}

@container (max-width: 550px) {
  .announcement {
    min-height: 38px;
    padding: 10px 16px;
    font-size: 13px;
    line-height: 18px;
  }
}
</style>
