<script setup lang="ts">
import { Menu, ShoppingBag, X } from '@lucide/vue'
import type { Store } from '#shared/types/store'
import type { NavigationLink, StorefrontHeader } from '#shared/types/storefront'

defineProps<{
  settings: StorefrontHeader
  store: Store | null | undefined
  links: readonly NavigationLink[]
}>()

const menuId = useId()
const menuOpen = ref(false)
const menuButton = useTemplateRef('menuButton')
const logo = useTemplateRef('logo')
const logoFailed = ref(false)

watch(logo, (image) => {
  logoFailed.value = Boolean(image?.complete && !image.naturalWidth)
})

function closeMenu(event?: KeyboardEvent) {
  if (!menuOpen.value) return
  event?.stopPropagation()
  menuOpen.value = false
  menuButton.value?.focus()
}
</script>

<template>
  <header
    class="store-header"
    :class="{ centered: settings.layout === 'centered' }"
    :style="{
      color: settings.textColor,
      backgroundColor: settings.backgroundColor,
    }"
    @keydown.esc="closeMenu"
  >
    <div class="brand">
      <img
        v-if="settings.showLogo && store?.logoUrl"
        v-show="!logoFailed"
        :key="store.logoUrl"
        ref="logo"
        :src="store.logoUrl"
        :alt="settings.showStoreName ? '' : store.name"
        @error="logoFailed = true"
      />
      <span v-if="settings.showStoreName">{{ store?.name }}</span>
    </div>
    <button
      v-if="links.length"
      ref="menuButton"
      class="menu-toggle"
      type="button"
      :aria-controls="menuId"
      :aria-expanded="menuOpen"
      aria-label="Store menu"
      @click="menuOpen = !menuOpen"
    >
      <X v-if="menuOpen" :size="22" />
      <Menu v-else :size="22" />
    </button>
    <ul v-if="links.length" :id="menuId" :class="{ expanded: menuOpen }">
      <li v-for="link in links" :key="link.id">
        <StorefrontAction :action="link.action" @activate="closeMenu">
          {{ link.label }}
        </StorefrontAction>
      </li>
    </ul>
    <ShoppingBag
      v-if="settings.showCart"
      class="bag"
      :size="21"
      role="img"
      aria-label="Shopping bag"
    />
  </header>
</template>

<style scoped>
.store-header {
  display: flex;
  align-items: center;
  gap: 24px;
  min-height: 76px;
  padding: 16px 44px;
  overflow-wrap: anywhere;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: auto;
  font:
    710 30px / 1.05 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1.6px;
}

img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

img,
.bag {
  flex-shrink: 0;
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  font-weight: 520;
}

.menu-toggle {
  display: none;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.centered {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) 32px;
  gap: 12px;
  text-align: center;
}

.centered .brand {
  grid-area: 1 / 2;
  margin: 0;
  justify-content: center;
}

.centered .bag {
  grid-area: 1 / 3;
  justify-self: end;
}

.centered ul {
  grid-column: 1 / -1;
  justify-content: center;
}

@container (width > 600px) {
  .centered .brand:empty ~ ul {
    grid-area: 1 / 2;
  }
}

@container (max-width: 720px) {
  .store-header {
    gap: 16px;
    padding-inline: 32px;
  }

  .brand {
    font-size: 26px;
  }

  ul {
    column-gap: 16px;
    font-size: 13px;
  }
}

@container (max-width: 600px) {
  .store-header {
    flex-wrap: wrap;
    min-height: 60px;
    gap: 8px;
    padding: 10px 16px;
  }

  .brand {
    flex: 1;
    font-size: 24px;
    letter-spacing: -1px;
  }

  img {
    width: 32px;
    height: 32px;
  }

  .menu-toggle {
    display: grid;
    order: 1;
    place-items: center;
    width: 40px;
    height: 40px;
    margin-right: -8px;
  }

  .centered .menu-toggle {
    grid-area: 1 / 1;
    margin: 0 0 0 -8px;
  }

  ul {
    display: none;
  }

  ul.expanded {
    display: grid;
    order: 2;
    flex-basis: 100%;
    padding: 8px 0;
    font-size: 15px;
  }
}
</style>
