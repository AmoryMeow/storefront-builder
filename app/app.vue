<script setup lang="ts">
useHead({
  title: 'Storefront Builder',
  htmlAttrs: { lang: 'en' },
  meta: [
    {
      name: 'description',
      content:
        'Edit and preview a marketplace storefront in the Morrow Coffee demo.',
    },
  ],
})
</script>

<template>
  <EditorShell />
</template>
