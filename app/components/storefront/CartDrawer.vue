<script setup lang="ts">
import { ShoppingBag, X } from '@lucide/vue'
import { createPriceFormat } from '#shared/utils/createPriceFormat'
import { cartKey } from '~/types/cart'

const open = defineModel<boolean>({ required: true })
const cart = inject(cartKey)
const store = useCachedStoreProfile()
const priceFormat = computed(() =>
  store.value ? createPriceFormat(store.value.currency) : null,
)
const dialog = useTemplateRef('dialog')
const closeButton = useTemplateRef('closeButton')
const list = useTemplateRef('list')
const titleId = useId()

watch(open, (visible) => {
  if (visible) {
    dialog.value?.showModal()
    list.value?.scrollTo({ top: 0 })
  } else {
    dialog.value?.close()
  }
})

async function remove(id: string, index: number) {
  cart?.value?.remove(id)
  await nextTick()
  const rows = list.value?.children
  const next = rows?.[index] ?? rows?.[index - 1]
  const target =
    next?.querySelector<HTMLButtonElement>('.remove') ?? closeButton.value
  target?.focus()
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    @close="open = false"
    @keydown.stop
    @click.self="open = false"
  >
    <div v-if="cart" class="panel">
      <header>
        <h2 :id="titleId">Your cart</h2>
        <span v-if="cart.itemCount.value" class="count">
          {{ cart.itemCount.value }}
          {{ cart.itemCount.value === 1 ? 'item' : 'items' }}
        </span>
        <button
          ref="closeButton"
          autofocus
          type="button"
          aria-label="Close cart"
          @click="open = false"
        >
          <X :size="21" aria-hidden="true" />
        </button>
      </header>
      <div v-if="!cart.items.value.length" class="empty" role="status">
        <ShoppingBag :size="38" :stroke-width="1.4" aria-hidden="true" />
        <p>Your cart is empty</p>
      </div>
      <p v-else-if="!priceFormat" class="empty" role="alert">
        Store details are unavailable.
      </p>
      <ul v-else ref="list">
        <li v-for="(item, index) in cart.items.value" :key="item.product.id">
          <StorefrontCartItem
            :product="item.product"
            :quantity="item.quantity"
            :unit-price="item.unitPrice"
            :subtotal="item.subtotalCents / 100"
            :price-format="priceFormat"
            @update:quantity="cart.setQuantity(item.product.id, $event)"
            @remove="remove(item.product.id, index)"
          />
        </li>
      </ul>
      <footer>
        <p
          v-if="cart.items.value.length && priceFormat"
          class="total"
          role="status"
        >
          Total <strong>{{ priceFormat.format(cart.total.value) }}</strong>
        </p>
        <button type="button" @click="open = false">Continue shopping</button>
        <p class="hint">Checkout is disabled in preview.</p>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  position: fixed;
  inset: var(--toolbar-height) 0 0;
  width: 100%;
  height: auto;
  max-height: none;
  margin: 0 auto;
  padding: 0;
  border: 0;
  /* Focusing the close button must not scroll the panel during its entrance. */
  overflow: clip;
  background: transparent;
  color: #281c15;
  container-type: inline-size;
}

dialog::backdrop {
  background: #1d161264;
}

.panel {
  --gutter: 26px;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(100%, 440px);
  height: 100%;
  margin-left: auto;
  background: #fffdf8;
  box-shadow: -8px 0 32px #281c1514;
  font-variant-numeric: tabular-nums;
}

header,
.total {
  display: flex;
  align-items: center;
  gap: 12px;
}

header {
  padding: 16px var(--gutter);
  border-bottom: 1px solid #281c1526;
}

h2,
.empty p {
  font:
    520 30px / 1.15 'Fraunces Variable',
    Georgia,
    serif;
  letter-spacing: -1px;
}

.count,
.hint {
  color: #675e52;
  font-size: 13px;
}

button {
  min-height: 44px;
  border: 0;
  border-radius: 24px;
  cursor: pointer;
}

header button {
  display: grid;
  place-items: center;
  width: 44px;
  margin-left: auto;
  margin-right: -10px;
  background: transparent;
}

header button:hover {
  background: #f2eee8;
}

button:focus-visible {
  outline: 2px solid #281c15;
  outline-offset: 2px;
}

.empty {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 16px;
}

.empty p {
  font-size: 24px;
}

ul {
  margin: 0;
  padding: 0 var(--gutter);
  list-style: none;
  overflow: auto;
  overscroll-behavior: contain;
}

li + li {
  border-top: 1px solid #281c1526;
}

footer {
  display: grid;
  gap: 14px;
  border-top: 1px solid #281c1526;
  padding: 20px var(--gutter) max(20px, env(safe-area-inset-bottom));
  text-align: center;
}

.total {
  justify-content: space-between;
  font-size: 17px;
  font-weight: 550;
}

strong {
  font-size: 21px;
  font-weight: 650;
}

footer button {
  background: #281c15;
  color: #fffdf8;
  font-weight: 600;
}

footer button:hover {
  background: #493629;
}

@container (max-width: 550px) {
  .panel {
    --gutter: 16px;
    width: 100%;
  }

  header {
    padding-block: 8px;
  }

  h2 {
    font-size: 26px;
  }
}

@media (max-height: 500px) {
  .panel {
    grid-template-rows: auto 1fr auto;
    overflow: auto;
  }

  ul {
    overflow: visible;
  }

  .empty {
    padding-block: 20px;
  }
}

@media (prefers-reduced-motion: no-preference) {
  dialog {
    transition:
      display 220ms allow-discrete,
      overlay 220ms allow-discrete;
  }

  .panel {
    transform: translateX(100%);
    transition: transform 220ms ease;
  }

  dialog[open] .panel {
    transform: translateX(0);
  }

  @starting-style {
    dialog[open] .panel {
      transform: translateX(100%);
    }
  }
}
</style>
