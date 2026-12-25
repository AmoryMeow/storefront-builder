<script setup lang="ts">
import type { Store } from '#shared/types/store'
import type { NavigationLink, StorefrontFooter } from '#shared/types/storefront'

defineProps<{
  settings: StorefrontFooter
  store: Store | null | undefined
  links: readonly NavigationLink[]
}>()
</script>

<template>
  <footer
    class="store-footer"
    :class="{ centered: settings.layout === 'centered' }"
    :style="{
      color: settings.textColor,
      backgroundColor: settings.backgroundColor,
    }"
  >
    <div
      v-if="settings.showStoreName || settings.description.trim()"
      class="about"
    >
      <p v-if="settings.showStoreName" class="brand">{{ store?.name }}</p>
      <p v-if="settings.description.trim()" class="description">
        {{ settings.description }}
      </p>
    </div>
    <ul v-if="links.length">
      <li v-for="link in links" :key="link.id">
        <StorefrontAction :action="link.action">{{
          link.label
        }}</StorefrontAction>
      </li>
    </ul>
    <p v-if="settings.copyright.trim()" class="copyright">
      {{ settings.copyright }}
    </p>
  </footer>
</template>

<style scoped>
.store-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 24px;
  padding: 36px 44px 24px;
  overflow-wrap: anywhere;
}

.about {
  display: grid;
  gap: 10px;
  max-width: 360px;
  margin-right: auto;
}

.brand {
  font:
    710 28px / 1.1 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.4px;
}

.description {
  white-space: pre-line;
  line-height: 1.55;
}

ul {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-weight: 520;
}

.copyright {
  flex-basis: 100%;
  padding-top: 16px;
  border-top: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  font-size: 12px;
  line-height: 1.5;
}

.centered {
  display: grid;
  text-align: center;
}

.centered .about {
  margin-inline: auto;
}

.centered ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 24px;
}

@container (max-width: 720px) {
  .store-footer {
    padding: 28px 32px 20px;
  }
}

@container (max-width: 550px) {
  .store-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    padding: 24px 16px 16px;
  }

  .brand {
    font-size: 24px;
    letter-spacing: -1px;
  }
}
</style>
