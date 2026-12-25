<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'

const emit = defineEmits<{ confirm: [] }>()
const dialog = useTemplateRef('dialog')
const titleId = useId()
const descriptionId = useId()

function open(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
  dialog.value?.showModal()
}

function confirmReset() {
  dialog.value?.close()
  emit('confirm')
}
</script>

<template>
  <div class="reset-demo">
    <button type="button" class="trigger" aria-haspopup="dialog" @click="open">
      <RotateCcw :size="16" aria-hidden="true" />
      Reset demo
    </button>
    <dialog
      ref="dialog"
      :aria-labelledby="titleId"
      :aria-describedby="descriptionId"
      @keydown.stop
      @click.self="dialog?.close()"
    >
      <div class="content">
        <h3 :id="titleId">Reset demo?</h3>
        <p :id="descriptionId">
          This will restore the original storefront and empty the preview cart.
          Undo can restore your edits, but the cart will stay empty.
        </p>
        <div class="actions">
          <button type="button" autofocus @click="dialog?.close()">
            Cancel
          </button>
          <button type="button" class="confirm" @click="confirmReset">
            Reset demo
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.reset-demo {
  margin-top: auto;
  padding-top: 24px;
}

button {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
}

button:hover {
  background: var(--color-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 0 8px;
  border: 0;
  color: var(--color-text-muted);
}

.trigger:hover {
  color: var(--color-text);
}

dialog {
  width: 400px;
  max-width: calc(100% - 24px);
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: 0 16px 48px #12112626;
}

dialog::backdrop {
  background: #12112666;
}

.content {
  padding: 22px;
}

h3 {
  font-size: 18px;
  font-weight: 620;
  letter-spacing: -0.4px;
}

p {
  margin-top: 10px;
  color: var(--color-text-muted);
  line-height: 21px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.confirm {
  border-color: transparent;
  background: var(--color-primary);
  color: var(--color-surface);
}

.confirm:hover {
  background: var(--color-primary-hover);
}

@media (max-width: 960px) {
  button {
    min-height: 44px;
  }
}
</style>
