<script setup lang="ts">
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
} from '@lucide/vue'
import type {
  StorefrontBlock,
  StorefrontHeader,
  StorefrontFooter,
} from '#shared/types/storefront'
import type { AreaKind, LayerTarget } from '~/types/layer'
import { blockTypes } from '~/data/blockTypes'

const props = defineProps<{
  header: StorefrontHeader | null
  blocks: StorefrontBlock[]
  footer: StorefrontFooter | null
  selectedBlockId: string | null
  selectedArea: AreaKind | null
}>()

const emit = defineEmits<{
  add: [kind: StorefrontBlock['kind']]
  move: [id: string, targetIndex: number]
  select: [target: LayerTarget]
  toggleArea: [kind: AreaKind]
  toggleVisibility: [id: string]
}>()

const picker = useTemplateRef('picker')
const trigger = useTemplateRef('trigger')
const announcement = ref('')
const { preview, start, wasDragged } = useListDrag()
const controlsId = ref<string | null>(null)
const directions = [
  { name: 'up', offset: -1, icon: ChevronUp },
  { name: 'down', offset: 1, icon: ChevronDown },
] as const

function toggleControls(id: string, event: MouseEvent) {
  if (event.detail && wasDragged()) return
  controlsId.value = controlsId.value === id ? null : id
}

function closeControls(event: KeyboardEvent) {
  if (!controlsId.value) return
  event.stopPropagation()
  document.getElementById(`move-${controlsId.value}`)?.focus()
  controlsId.value = null
}

function onFocusOut(event: FocusEvent) {
  const row = event.currentTarget as HTMLElement
  if (!row.contains(event.relatedTarget as Node | null)) controlsId.value = null
}

async function move(block: StorefrontBlock, targetIndex: number) {
  if (preview.value || !props.blocks[targetIndex]) return
  controlsId.value = null
  emit('move', block.id, targetIndex)
  await nextTick()

  const handle = document.getElementById(`move-${block.id}`)
  handle?.focus({ preventScroll: true })
  handle?.closest('li')?.scrollIntoView({ block: 'nearest' })
  const name = block.title || blockTypes[block.kind].label
  announcement.value = `${name} moved to position ${targetIndex + 1} of ${props.blocks.length}.`
}

function add(kind: StorefrontBlock['kind']) {
  if (picker.value) picker.value.open = false
  emit('add', kind)
}

function cancel(event: KeyboardEvent) {
  if (!picker.value?.open) return
  event.stopPropagation()
  picker.value.open = false
  trigger.value?.focus()
}
</script>

<template>
  <EditorAreaLayer
    v-if="header"
    kind="header"
    :hidden="header.hidden"
    :selected="selectedArea === 'header'"
    @select="emit('select', { kind: 'header' })"
    @toggle="emit('toggleArea', 'header')"
  />
  <ol v-if="blocks.length" :class="{ dragging: preview }">
    <li
      v-for="(block, index) in blocks"
      :key="block.id"
      :class="{
        selected: selectedBlockId === block.id,
        source: preview?.index === index,
        before: preview?.target === index && index < preview.index,
        after: preview?.target === index && index > preview.index,
      }"
      @keydown.esc="closeControls"
      @focusout="onFocusOut"
    >
      <button
        :id="`move-${block.id}`"
        class="handle"
        type="button"
        :aria-label="`Reorder ${block.title || blockTypes[block.kind].label}`"
        aria-keyshortcuts="ArrowUp ArrowDown"
        :aria-expanded="controlsId === block.id"
        :disabled="blocks.length < 2"
        title="Drag to reorder or click for options"
        @pointerdown="start($event, index, (target) => move(block, target))"
        @click="toggleControls(block.id, $event)"
        @keydown.up.prevent="move(block, index - 1)"
        @keydown.down.prevent="move(block, index + 1)"
      >
        <GripVertical :size="17" aria-hidden="true" />
      </button>
      <button
        :id="`layer-${block.id}`"
        type="button"
        :aria-pressed="selectedBlockId === block.id"
        :disabled="block.hidden"
        @click="emit('select', { kind: 'block', id: block.id })"
      >
        <span>
          <span class="title">{{ block.title || 'Untitled' }}</span>
          <span class="type">{{ blockTypes[block.kind].label }}</span>
        </span>
      </button>
      <div v-if="controlsId === block.id && !preview" class="order">
        <button
          v-for="{ name, offset, icon } in directions"
          :key="name"
          type="button"
          :aria-label="`Move ${block.title || blockTypes[block.kind].label} ${name}`"
          :title="`Move ${name}`"
          :disabled="!blocks[index + offset]"
          @click="move(block, index + offset)"
        >
          <component :is="icon" :size="17" aria-hidden="true" />
        </button>
      </div>
      <button
        v-else
        class="visibility"
        type="button"
        :aria-label="`${block.hidden ? 'Show' : 'Hide'} ${block.title || blockTypes[block.kind].label}`"
        :title="block.hidden ? 'Show block' : 'Hide block'"
        @click="emit('toggleVisibility', block.id)"
      >
        <component
          :is="block.hidden ? EyeOff : Eye"
          :size="17"
          aria-hidden="true"
        />
      </button>
    </li>
  </ol>
  <p v-else class="empty">No blocks yet.</p>
  <EditorAreaLayer
    v-if="footer"
    kind="footer"
    :hidden="footer.hidden"
    :selected="selectedArea === 'footer'"
    @select="emit('select', { kind: 'footer' })"
    @toggle="emit('toggleArea', 'footer')"
  />
  <div
    v-if="preview"
    class="drag-preview"
    aria-hidden="true"
    :style="{ left: `${preview.x + 12}px`, top: `${preview.y + 12}px` }"
  >
    {{ blocks[preview.index]?.title || 'Untitled' }}
  </div>
  <span class="announcement" role="status">{{ announcement }}</span>
  <details
    ref="picker"
    @keydown.esc="cancel"
    @toggle="picker?.open && picker.scrollIntoView({ block: 'nearest' })"
  >
    <summary ref="trigger">
      <Plus :size="18" aria-hidden="true" />
      Add block
    </summary>
    <EditorBlockPicker @add="add" />
  </details>
</template>

<style scoped>
ol {
  margin: 12px -8px 0;
  padding: 10px 0;
  border-block: 1px solid var(--color-border);
  list-style: none;
}

li {
  position: relative;
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  align-items: center;
  margin-bottom: 3px;
  border-radius: 8px;
}

button,
summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

button:enabled:hover {
  background: var(--color-hover);
}

.selected,
.selected button[aria-pressed]:hover {
  background: var(--color-primary-light);
  color: var(--color-primary-hover);
}

.handle {
  padding: 0;
  height: 40px;
  justify-content: center;
  touch-action: none;
  cursor: grab;
}

.handle svg {
  opacity: 0.65;
}

.handle:hover svg {
  opacity: 1;
}

.dragging {
  user-select: none;
}

.dragging .handle {
  cursor: grabbing;
}

.source {
  opacity: 0.45;
}

.before::before,
.after::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  height: 2px;
  background: var(--color-primary);
}

.before::before {
  top: -3px;
}

.after::after {
  bottom: -3px;
}

.drag-preview {
  position: fixed;
  z-index: 3;
  pointer-events: none;
  max-width: 210px;
  padding: 8px 12px;
  border-radius: 8px;
  box-shadow: 0 3px 14px #20212924;
  background: var(--color-surface);
  color: var(--color-primary-hover);
  font-size: 13px;
  font-weight: 550;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.order {
  display: flex;
}

.order button {
  justify-content: center;
  width: 32px;
  height: 36px;
  padding: 0;
}

.order button:disabled {
  opacity: 0.3;
}

.announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.visibility {
  justify-content: center;
  width: 36px;
  height: 36px;
}

.selected button:enabled:not([aria-pressed]):hover {
  background: var(--color-surface);
}

button:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--color-primary);
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}

svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.selected svg,
button:enabled:hover svg {
  color: inherit;
}

.title {
  display: block;
  margin-bottom: 3px;
  font-weight: 500;
}

.type,
.empty {
  font-size: 12px;
  color: var(--color-text-muted);
}

.empty {
  margin-top: 20px;
}

details {
  margin-top: 14px;
}

summary {
  justify-content: center;
  gap: 6px;
  border: 1px dashed var(--color-primary);
  color: var(--color-primary);
  font-weight: 550;
}

summary::-webkit-details-marker {
  display: none;
}

summary:hover,
details[open] summary {
  background: var(--color-primary-light);
}

summary svg {
  color: inherit;
}

details[open] summary svg {
  transform: rotate(45deg);
}

@media (max-width: 960px) {
  li {
    grid-template-columns: 40px minmax(0, 1fr) auto;
  }

  .visibility,
  .order button {
    width: 40px;
    height: 40px;
  }
}
</style>
