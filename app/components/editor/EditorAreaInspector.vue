<script setup lang="ts">
import {
  areaLayouts,
  type StorefrontBlock,
  type StorefrontFooter,
  type StorefrontHeader,
} from '#shared/types/storefront'
import type { useInspectorFields } from '~/composables/useInspectorFields'
import type { AreaKind } from '~/types/layer'

defineProps<{
  kind: AreaKind
  settings: StorefrontHeader | StorefrontFooter
  targetBlocks: readonly StorefrontBlock[]
  fields: ReturnType<typeof useInspectorFields>
}>()

const store = useCachedStoreProfile()
</script>

<template>
  <EditorInspector
    :kind="kind"
    :text-color="settings.textColor"
    :background-color="settings.backgroundColor"
    @update:text-color="fields.updateField(settings, 'textColor', $event)"
    @update:background-color="
      fields.updateField(settings, 'backgroundColor', $event)
    "
  >
    <EditorFieldGroup title="Brand">
      <div>
        <UiCheckboxField
          label="Show store name"
          :model-value="settings.showStoreName"
          @update:model-value="
            fields.updateField(settings, 'showStoreName', $event ?? false)
          "
        />
        <template v-if="'showCart' in settings">
          <UiCheckboxField
            label="Show logo"
            :disabled="!store?.logoUrl"
            :model-value="Boolean(store?.logoUrl) && settings.showLogo"
            @update:model-value="
              fields.updateField(settings, 'showLogo', $event ?? false)
            "
          />
          <p v-if="!store?.logoUrl" class="hint">
            Add a logo to your store profile to show it here.
          </p>
        </template>
      </div>
      <UiTextField
        v-if="'copyright' in settings"
        label="Description"
        placeholder="Enter a store description"
        :rows="3"
        :max-length="400"
        :model-value="settings.description"
        @update:model-value="
          fields.updateField(settings, 'description', $event)
        "
      />
    </EditorFieldGroup>
    <EditorNavigationFields
      :links="settings.links"
      :target-blocks="targetBlocks"
      @edit="fields.updateField"
      @add="fields.addLink(settings.links)"
      @remove="fields.removeLink(settings.links, $event)"
      @move="fields.moveLink(settings.links, $event.id, $event.index)"
    />
    <EditorFieldGroup v-if="'showCart' in settings" title="Shopping cart">
      <UiCheckboxField
        label="Show shopping cart"
        :model-value="settings.showCart"
        @update:model-value="
          fields.updateField(settings, 'showCart', $event ?? false)
        "
      />
    </EditorFieldGroup>
    <EditorFieldGroup v-else title="Copyright">
      <UiTextField
        label="Copyright text"
        placeholder="Enter copyright text"
        :max-length="120"
        :model-value="settings.copyright"
        @update:model-value="fields.updateField(settings, 'copyright', $event)"
      />
    </EditorFieldGroup>
    <template #design>
      <EditorFieldGroup title="Layout">
        <UiSegmentedControl
          v-slot="{ option }"
          :model-value="settings.layout"
          :options="areaLayouts"
          aria-label="Layout"
          @update:model-value="fields.updateField(settings, 'layout', $event)"
        >
          {{ option === 'split' ? 'Split' : 'Centered' }}
        </UiSegmentedControl>
      </EditorFieldGroup>
    </template>
  </EditorInspector>
</template>

<style scoped>
.hint {
  color: var(--color-text-muted);
  font-size: 13px;
  line-height: 19px;
}
</style>
