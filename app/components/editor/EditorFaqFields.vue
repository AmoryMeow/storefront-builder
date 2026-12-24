<script setup lang="ts">
import { ChevronRight, Plus, Trash2 } from '@lucide/vue'
import type { FaqItem } from '#shared/types/storefront'
import { isCompleteFaqItem } from '#shared/utils/isCompleteFaqItem'

defineProps<{
  items: readonly FaqItem[]
}>()

const heading = defineModel<string>('heading', { required: true })
const emit = defineEmits<{
  edit: [item: FaqItem, field: 'question' | 'answer', value: string]
  add: []
  remove: [id: string]
}>()

const list = useTemplateRef('list')
const addButton = useTemplateRef('addButton')

async function addQuestion() {
  emit('add')
  await nextTick()
  const added = list.value?.lastElementChild
  if (added instanceof HTMLDetailsElement) {
    added.open = true
    added.querySelector('input')?.focus()
  }
}

async function removeQuestion(id: string, index: number) {
  emit('remove', id)
  await nextTick()
  const next =
    list.value?.children[index]?.querySelector('summary') ?? addButton.value
  next?.focus()
}
</script>

<template>
  <EditorFieldGroup title="Text">
    <UiTextField
      v-model="heading"
      label="Heading"
      placeholder="Enter a heading"
      :max-length="90"
    />
  </EditorFieldGroup>
  <EditorFieldGroup title="Questions">
    <div v-if="items.length" ref="list" class="list">
      <details v-for="(item, index) in items" :key="item.id">
        <summary>
          <ChevronRight :size="16" aria-hidden="true" />
          <span>{{ item.question.trim() || 'New question' }}</span>
        </summary>
        <div class="fields">
          <UiTextField
            :model-value="item.question"
            label="Question"
            placeholder="Enter a question"
            :max-length="90"
            @update:model-value="emit('edit', item, 'question', $event)"
          />
          <UiTextField
            :model-value="item.answer"
            label="Answer"
            placeholder="Enter an answer"
            :rows="3"
            :max-length="400"
            @update:model-value="emit('edit', item, 'answer', $event)"
          />
          <button
            class="remove"
            type="button"
            @click="removeQuestion(item.id, index)"
          >
            <Trash2 :size="15" aria-hidden="true" />
            Remove question
          </button>
        </div>
      </details>
    </div>
    <p v-if="!items.every(isCompleteFaqItem)" role="status">
      Fill in both fields to show a question on the storefront.
    </p>
    <button ref="addButton" class="add" type="button" @click="addQuestion">
      <Plus :size="16" aria-hidden="true" />
      Add question
    </button>
  </EditorFieldGroup>
</template>

<style scoped>
.list,
.fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

.list > details {
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

summary,
button {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  border-radius: 7px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 550;
}

summary::-webkit-details-marker {
  display: none;
}

summary svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

details[open] summary svg {
  transform: rotate(90deg);
}

summary span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.fields {
  gap: 12px;
  padding: 8px 12px;
}

p {
  color: var(--color-text-muted);
  font-size: 13px;
  line-height: 19px;
}

button {
  justify-content: center;
  background: transparent;
  border: 0;
}

.add {
  border: 1px dashed var(--color-border);
  color: var(--color-primary);
}

.remove {
  color: var(--color-danger);
}

button:hover,
summary:hover {
  background: var(--color-hover);
}

button:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--color-primary);
}
</style>
