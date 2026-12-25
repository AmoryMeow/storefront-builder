<script setup lang="ts">
defineProps<{ count: number }>()
</script>

<template>
  <span v-if="count" class="count" aria-hidden="true">{{ count }}</span>
</template>

<style scoped>
.count {
  position: absolute;
  min-width: 18px;
  padding-inline: 4px;
  border-radius: 12px;
  background: #281c15;
  color: #fffdf8;
  box-shadow: 0 0 0 1px #fffdf8;
  text-align: center;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 650;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
</style>
