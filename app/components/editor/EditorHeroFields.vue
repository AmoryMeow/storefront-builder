<script setup lang="ts">
const eyebrow = defineModel<string>('eyebrow', { required: true })
const heading = defineModel<string>('heading', { required: true })
const description = defineModel<string>('description', { required: true })
const buttonLabel = defineModel<string>('buttonLabel', { required: true })
</script>

<template>
  <EditorFieldGroup title="Text">
    <UiTextField
      v-model="eyebrow"
      label="Eyebrow"
      placeholder="Short text above the heading"
      :max-length="90"
    />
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
  <EditorFieldGroup title="Button">
    <UiTextField
      v-model="buttonLabel"
      label="Button label"
      placeholder="Enter button text"
      :max-length="90"
    />
  </EditorFieldGroup>
</template>
