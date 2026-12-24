<script setup lang="ts">
import {
  eyebrowIconOptions,
  type ImageTextContent,
} from '#shared/types/storefront'
import { eyebrowIcons } from '~/data/eyebrowIcons'

const eyebrow = defineModel<string>('eyebrow', { required: true })
const eyebrowIcon = defineModel<ImageTextContent['eyebrowIcon']>(
  'eyebrowIcon',
  {
    required: true,
  },
)
const heading = defineModel<string>('heading', { required: true })
const description = defineModel<string>('description', { required: true })
const imageUrl = defineModel<string | null>('imageUrl', { required: true })
const showButton = defineModel<boolean>('showButton', { required: true })
const buttonLabel = defineModel<string>('buttonLabel', { required: true })
const iconLabelId = useId()
</script>

<template>
  <EditorFieldGroup title="Text">
    <UiTextField
      v-model="eyebrow"
      label="Eyebrow"
      placeholder="Short text above the heading"
      :max-length="90"
    />
    <div class="icon-field">
      <span :id="iconLabelId">Eyebrow icon</span>
      <UiSegmentedControl
        v-slot="{ option }"
        v-model="eyebrowIcon"
        :options="eyebrowIconOptions"
        :aria-labelledby="iconLabelId"
      >
        <template v-if="option === 'none'">None</template>
        <component
          :is="eyebrowIcons[option]"
          v-else
          :size="18"
          role="img"
          :aria-label="option"
        >
          <title>{{ option }}</title>
        </component>
      </UiSegmentedControl>
    </div>
    <UiTextField
      v-model="heading"
      label="Heading"
      placeholder="Enter a heading"
      :max-length="90"
    />
    <UiTextField
      v-model="description"
      label="Description"
      placeholder="Enter a description"
      :rows="3"
      :max-length="400"
    />
  </EditorFieldGroup>
  <EditorFieldGroup title="Image">
    <EditorImagePicker v-model="imageUrl" />
  </EditorFieldGroup>
  <EditorFieldGroup title="Button">
    <UiCheckboxField v-model="showButton" label="Show button" />
    <template v-if="showButton">
      <UiTextField
        v-model="buttonLabel"
        label="Button label"
        placeholder="Enter button text"
        :max-length="90"
      />
      <slot name="buttonAction" />
    </template>
  </EditorFieldGroup>
</template>

<style scoped>
.icon-field {
  --segment-padding: 4px;
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
}
</style>
