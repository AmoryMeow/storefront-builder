<script setup lang="ts">
import { TextAlignStart, TextAlignCenter, TextAlignEnd } from '@lucide/vue'
import type { HeroBlock } from '#shared/types/storefront'

defineProps<{
  hasImage: boolean
}>()

const textAlign = defineModel<HeroBlock['textAlign']>('textAlign', {
  required: true,
})
const headingScalePercent = defineModel<number>('headingScalePercent', {
  required: true,
})
const overlayOpacityPercent = defineModel<number>('overlayOpacityPercent', {
  required: true,
})

const alignments = ['left', 'center', 'right'] as const
const alignmentIcons = {
  left: TextAlignStart,
  center: TextAlignCenter,
  right: TextAlignEnd,
}
const labelId = useId()
</script>

<template>
  <EditorFieldGroup title="Layout">
    <div class="field">
      <span :id="labelId">Text alignment</span>
      <UiSegmentedControl
        v-slot="{ option }"
        v-model="textAlign"
        :options="alignments"
        :aria-labelledby="labelId"
      >
        <component
          :is="alignmentIcons[option]"
          :size="18"
          role="img"
          :aria-label="`Align ${option}`"
        >
          <title>Align {{ option }}</title>
        </component>
      </UiSegmentedControl>
    </div>
    <UiPercentSlider
      v-model="headingScalePercent"
      label="Heading size"
      :min="65"
      :max="140"
    />
  </EditorFieldGroup>
  <EditorFieldGroup v-if="hasImage" title="Image overlay">
    <UiPercentSlider
      v-model="overlayOpacityPercent"
      label="Opacity"
      :min="0"
      :max="100"
    />
  </EditorFieldGroup>
</template>

<style scoped>
.field {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}
</style>
