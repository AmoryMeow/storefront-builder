<script setup lang="ts">
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from '@lucide/vue'
import type {
  NavigationAction,
  NavigationLink,
  StorefrontBlock,
} from '#shared/types/storefront'
import { isLinkVisible } from '#shared/utils/getVisibleLinks'

const props = defineProps<{
  links: readonly NavigationLink[]
  targetBlocks: readonly StorefrontBlock[]
}>()

const emit = defineEmits<{
  add: []
  remove: [id: string]
  move: [position: { id: string; index: number }]
  edit:
    | [link: NavigationLink, key: 'label', value: string]
    | [link: NavigationLink, key: 'action', value: NavigationAction]
}>()

const actions = ['view-catalog', 'scroll-to-block'] as const
const rows = computed(() =>
  props.links.map((link) => ({
    link,
    visible: isLinkVisible(link, props.targetBlocks),
  })),
)
const expandedId = ref<string | null>(null)
const list = useTemplateRef('list')
const addButton = useTemplateRef('addButton')
const announcement = ref('')
const { preview, start, wasDragged } = useListDrag()

function toggle(link: NavigationLink, handleClick?: MouseEvent) {
  if (handleClick?.detail && wasDragged()) return
  expandedId.value = expandedId.value === link.id ? null : link.id
}

function changeAction(link: NavigationLink, type: NavigationAction['type']) {
  if (type === link.action.type) return
  emit(
    'edit',
    link,
    'action',
    type === 'view-catalog' ? { type } : { type, blockId: null },
  )
}

async function add() {
  emit('add')
  await nextTick()
  const link = props.links.at(-1)
  if (!link) return
  expandedId.value = link.id
  await nextTick()
  list.value?.querySelector<HTMLInputElement>('input[type="text"]')?.focus()
}

async function remove(link: NavigationLink, index: number) {
  expandedId.value = null
  emit('remove', link.id)
  await nextTick()
  const next =
    list.value?.children[index]?.querySelector<HTMLButtonElement>('.toggle') ??
    addButton.value
  next?.focus()
}

async function move(link: NavigationLink, index: number) {
  const target = props.links[index]
  if (preview.value || !target || target.id === link.id) return
  emit('move', { id: link.id, index })
  await nextTick()
  const row = list.value?.children[index]
  row
    ?.querySelector<HTMLButtonElement>('.handle')
    ?.focus({ preventScroll: true })
  row?.scrollIntoView({ block: 'nearest' })
  announcement.value = `${link.label.trim() || 'Link'} moved to position ${index + 1} of ${props.links.length}.`
}
</script>

<template>
  <EditorFieldGroup title="Navigation">
    <ol v-if="links.length" ref="list" :class="{ dragging: preview }">
      <li
        v-for="({ link, visible }, index) in rows"
        :key="link.id"
        :class="{
          source: preview?.index === index,
          before: preview?.target === index && index < preview.index,
          after: preview?.target === index && index > preview.index,
        }"
      >
        <div class="row">
          <button
            class="handle"
            type="button"
            :disabled="links.length < 2"
            :aria-label="`Reorder ${link.label.trim() || 'New link'}`"
            aria-keyshortcuts="ArrowUp ArrowDown"
            title="Drag to reorder or click for options"
            @pointerdown="start($event, index, (target) => move(link, target))"
            @click="toggle(link, $event)"
            @keydown.up.prevent="move(link, index - 1)"
            @keydown.down.prevent="move(link, index + 1)"
          >
            <GripVertical :size="17" aria-hidden="true" />
          </button>
          <button
            class="toggle"
            type="button"
            :aria-expanded="expandedId === link.id"
            :aria-description="visible ? undefined : 'Hidden on the storefront'"
            @click="toggle(link)"
          >
            <span>{{ link.label.trim() || 'New link' }}</span>
            <EyeOff v-if="!visible" :size="15" aria-hidden="true" />
            <ChevronRight :size="16" aria-hidden="true" />
          </button>
        </div>
        <div v-if="expandedId === link.id" class="fields">
          <UiTextField
            :model-value="link.label"
            label="Label"
            placeholder="Enter a link label"
            :max-length="90"
            @update:model-value="emit('edit', link, 'label', $event)"
          />
          <div class="action">
            <span>Action</span>
            <UiSegmentedControl
              v-slot="{ option }"
              aria-label="Action"
              :options="actions"
              :model-value="link.action.type"
              @update:model-value="changeAction(link, $event)"
            >
              {{
                option === 'view-catalog' ? 'View catalog' : 'Scroll to block'
              }}
            </UiSegmentedControl>
          </div>
          <EditorBlockTarget
            v-if="link.action.type === 'scroll-to-block'"
            label="Target block"
            :blocks="targetBlocks"
            :model-value="link.action.blockId"
            @update:model-value="
              emit('edit', link, 'action', {
                type: 'scroll-to-block',
                blockId: $event,
              })
            "
          />
          <p v-if="!visible" role="status">
            {{
              link.label.trim()
                ? 'Choose a visible block to show this link.'
                : 'Enter a label to show this link.'
            }}
          </p>
          <div class="controls">
            <button class="remove" type="button" @click="remove(link, index)">
              <Trash2 :size="15" aria-hidden="true" />
              Remove link
            </button>
            <template v-if="links.length > 1">
              <button
                type="button"
                aria-label="Move link up"
                title="Move up"
                :disabled="index === 0"
                @click="move(link, index - 1)"
              >
                <ChevronUp :size="17" />
              </button>
              <button
                type="button"
                aria-label="Move link down"
                title="Move down"
                :disabled="index === links.length - 1"
                @click="move(link, index + 1)"
              >
                <ChevronDown :size="17" />
              </button>
            </template>
          </div>
        </div>
      </li>
    </ol>
    <button ref="addButton" class="add" type="button" @click="add">
      <Plus :size="16" aria-hidden="true" />
      Add link
    </button>
    <span class="announcement" role="status">{{ announcement }}</span>
  </EditorFieldGroup>
</template>

<style scoped>
ol,
.fields,
.action {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

ol {
  list-style: none;
  margin: 0;
  padding: 0;
}

li {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.row,
.controls {
  display: flex;
}

button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  min-width: 36px;
  gap: 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
}

button,
.action {
  font-size: 13px;
  font-weight: 550;
}

button:enabled:hover {
  background: var(--color-hover);
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
}

button:disabled {
  cursor: default;
  opacity: 0.35;
}

.handle {
  color: var(--color-text-muted);
  touch-action: none;
  cursor: grab;
}

.toggle {
  flex: 1;
  min-width: 0;
  justify-content: space-between;
  padding: 0 10px 0 0;
}

.toggle span {
  margin-right: auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toggle svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.toggle[aria-expanded='true'] svg:last-child {
  transform: rotate(90deg);
}

.fields {
  padding: 8px 12px;
  gap: 12px;
}

.action {
  --segment-padding: 3px;
}

p {
  color: var(--color-text-muted);
  font-size: 13px;
  line-height: 19px;
}

.remove {
  margin-right: auto;
  color: var(--color-danger);
}

.add {
  color: var(--color-primary);
  border: 1px dashed var(--color-border);
}

.dragging {
  user-select: none;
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
  top: -6px;
}

.after::after {
  bottom: -6px;
}

.announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
