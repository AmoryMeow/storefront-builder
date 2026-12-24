<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import type { FaqBlock } from '#shared/types/storefront'
import { isCompleteFaqItem } from '#shared/utils/isCompleteFaqItem'

const props = defineProps<{
  block: FaqBlock
}>()

const visibleItems = computed(() => props.block.items.filter(isCompleteFaqItem))
</script>

<template>
  <section
    class="faq"
    :style="{ backgroundColor: block.backgroundColor, color: block.textColor }"
  >
    <h2 v-if="block.title.trim()">{{ block.title }}</h2>
    <details v-for="item in visibleItems" :key="item.id">
      <summary>
        {{ item.question }}
        <ChevronDown :size="18" aria-hidden="true" />
      </summary>
      <p>{{ item.answer }}</p>
    </details>
  </section>
</template>

<style scoped>
.faq {
  padding: 36px 44px;
  overflow-wrap: anywhere;
}

h2 {
  font:
    520 34px / 1.15 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.5px;
  text-wrap: balance;
}

h2 + details {
  margin-top: 22px;
}

details {
  border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 0;
  font-size: 16px;
  font-weight: 550;
  line-height: 1.4;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary svg {
  flex-shrink: 0;
}

details[open] summary svg {
  transform: rotate(180deg);
}

p {
  max-width: 720px;
  padding-bottom: 18px;
  white-space: pre-line;
  font-size: 15px;
  line-height: 1.55;
}

@container (max-width: 720px) {
  .faq {
    padding: 28px 32px;
  }
}

@container (max-width: 550px) {
  .faq {
    padding: 24px 16px;
  }

  h2 {
    font-size: 28px;
  }

  h2 + details {
    margin-top: 16px;
  }

  summary {
    padding: 14px 0;
    font-size: 15px;
  }

  p {
    font-size: 14px;
  }
}
</style>
