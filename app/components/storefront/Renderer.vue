<script setup lang="ts">
import type {
  StorefrontBlock,
  StorefrontFooter,
  StorefrontHeader,
} from '#shared/types/storefront'
import { getVisibleLinks } from '#shared/utils/getVisibleLinks'

const props = defineProps<{
  header: StorefrontHeader | null
  blocks: readonly StorefrontBlock[]
  footer: StorefrontFooter | null
}>()

const { data: store, error, refresh } = await useStoreProfile()
const visibleBlocks = computed(() =>
  props.blocks.filter((block) => !block.hidden),
)
const headerProps = computed(() =>
  props.header && !props.header.hidden
    ? {
        settings: props.header,
        store: store.value,
        links: getVisibleLinks(props.header.links, props.blocks),
      }
    : null,
)
const footerProps = computed(() =>
  props.footer && !props.footer.hidden
    ? {
        settings: props.footer,
        store: store.value,
        links: getVisibleLinks(props.footer.links, props.blocks),
      }
    : null,
)
</script>

<template>
  <div class="storefront">
    <div v-if="error" class="store-error" role="alert">
      Could not load store details.
      <button type="button" @click="refresh()">Try again</button>
    </div>
    <slot v-if="headerProps" name="header" v-bind="headerProps">
      <StorefrontHeader v-bind="headerProps" />
    </slot>
    <slot v-if="!visibleBlocks.length" name="empty" />
    <template v-for="block in visibleBlocks" :key="block.id">
      <slot :block="block">
        <StorefrontBlockContent :block="block" :blocks="blocks" />
      </slot>
    </template>
    <slot v-if="footerProps" name="footer" v-bind="footerProps">
      <StorefrontFooter v-bind="footerProps" />
    </slot>
  </div>
</template>

<style scoped>
.storefront {
  container-type: inline-size;
}

.store-error {
  padding: 16px;
  color: var(--color-danger);
}
</style>
