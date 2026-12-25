<script setup lang="ts">
import { imagePositions, type StorefrontBlock } from '#shared/types/storefront'
import type { useInspectorFields } from '~/composables/useInspectorFields'

const props = defineProps<{
  block: StorefrontBlock
  targetBlocks: readonly StorefrontBlock[]
  fields: ReturnType<typeof useInspectorFields>
}>()

const emit = defineEmits<{
  duplicate: []
  remove: []
}>()

const {
  data: categories,
  status: categoryStatus,
  refresh: loadCategories,
} = useCategories()
const showFilters = computed(
  () =>
    props.block.kind === 'product-list' &&
    props.block.source.type === 'filtered',
)

watch(
  showFilters,
  (visible) => {
    if (visible && categoryStatus.value === 'idle') loadCategories()
  },
  { immediate: true },
)
</script>

<template>
  <EditorInspector
    :text-color="block.textColor"
    :background-color="block.backgroundColor"
    :kind="block.kind"
    @update:text-color="fields.updateField(block, 'textColor', $event)"
    @update:background-color="
      fields.updateField(block, 'backgroundColor', $event)
    "
    @duplicate="emit('duplicate')"
    @remove="emit('remove')"
  >
    <template v-if="'eyebrow' in block">
      <EditorTextFields
        :eyebrow="block.eyebrow"
        :eyebrow-icon="block.eyebrowIcon"
        :heading="block.title"
        :description="block.description"
        @update:eyebrow="fields.updateField(block, 'eyebrow', $event)"
        @update:eyebrow-icon="fields.updateField(block, 'eyebrowIcon', $event)"
        @update:heading="fields.updateField(block, 'title', $event)"
        @update:description="fields.updateField(block, 'description', $event)"
      />
      <template
        v-if="block.kind === 'hero' || block.kind === 'image-with-text'"
      >
        <EditorFieldGroup title="Image">
          <EditorImagePicker
            :model-value="block.imageUrl"
            @update:model-value="fields.updateField(block, 'imageUrl', $event)"
          />
        </EditorFieldGroup>
        <EditorFieldGroup title="Button">
          <UiCheckboxField
            :model-value="block.showButton"
            label="Show button"
            @update:model-value="
              fields.updateField(block, 'showButton', $event ?? false)
            "
          />
          <template v-if="block.showButton">
            <UiTextField
              :model-value="block.buttonLabel"
              label="Button label"
              placeholder="Enter button text"
              :max-length="90"
              @update:model-value="
                fields.updateField(block, 'buttonLabel', $event)
              "
            />
            <EditorButtonAction
              :model-value="block.buttonAction"
              :target-blocks="targetBlocks"
              @update:model-value="
                fields.updateField(block, 'buttonAction', $event)
              "
            />
          </template>
        </EditorFieldGroup>
      </template>
    </template>
    <EditorProductListFields
      v-else-if="block.kind === 'product-list'"
      :heading="block.title"
      :sort-by="block.sortBy"
      :product-limit="block.productLimit"
      :card="block.card"
      :source-type="block.source.type"
      @update:heading="fields.updateField(block, 'title', $event)"
      @update:sort-by="fields.updateField(block, 'sortBy', $event)"
      @update:product-limit="fields.updateField(block, 'productLimit', $event)"
      @update:card="fields.updateField(block, 'card', $event)"
      @update:source-type="fields.changeProductSource"
    >
      <template v-if="block.source.type === 'filtered'">
        <p v-if="categoryStatus === 'pending'" role="status">
          Loading categories…
        </p>
        <div v-else-if="categoryStatus === 'error'" role="alert">
          Could not load categories.
          <button class="retry" type="button" @click="loadCategories()">
            Try again
          </button>
        </div>
        <EditorCategoryFilter
          v-else-if="categories?.length"
          :model-value="block.source.categories"
          :categories="categories"
          @update:model-value="
            fields.updateField(block.source, 'categories', $event)
          "
        />
        <p v-else-if="categoryStatus === 'success'">No categories available.</p>
        <div>
          <UiCheckboxField
            :model-value="block.source.inStockOnly"
            label="In stock only"
            @update:model-value="
              fields.updateField(block.source, 'inStockOnly', $event)
            "
          />
          <UiCheckboxField
            :model-value="block.source.onSaleOnly"
            label="On sale only"
            @update:model-value="
              fields.updateField(block.source, 'onSaleOnly', $event)
            "
          />
        </div>
      </template>
      <EditorProductPicker
        v-else-if="block.source.type === 'manual'"
        :model-value="block.source.productIds"
        :sort-by="block.sortBy"
        @update:model-value="
          fields.updateField(block.source, 'productIds', $event)
        "
      />
    </EditorProductListFields>
    <EditorFieldGroup v-else-if="block.kind === 'announcement'" title="Text">
      <UiTextField
        :model-value="block.title"
        label="Message"
        placeholder="Enter an announcement"
        :max-length="90"
        @update:model-value="fields.updateField(block, 'title', $event)"
      />
    </EditorFieldGroup>
    <EditorFieldGroup v-else-if="block.kind === 'quote'" title="Text">
      <UiTextField
        :model-value="block.title"
        label="Quote"
        placeholder="Enter a quote"
        :rows="3"
        :max-length="90"
        @update:model-value="fields.updateField(block, 'title', $event)"
      />
      <UiTextField
        :model-value="block.author"
        label="Author"
        placeholder="Name and location"
        :max-length="90"
        @update:model-value="fields.updateField(block, 'author', $event)"
      />
    </EditorFieldGroup>
    <EditorFaqFields
      v-else
      :heading="block.title"
      :items="block.items"
      @update:heading="fields.updateField(block, 'title', $event)"
      @edit="fields.updateField"
      @add="fields.addFaqItem(block)"
      @remove="fields.removeFaqItem(block, $event)"
    />
    <template #design>
      <EditorTextLayout
        v-if="'textAlign' in block"
        :size-label="block.kind === 'quote' ? 'Quote size' : 'Heading size'"
        :text-align="block.textAlign"
        :heading-scale-percent="block.headingScalePercent"
        @update:text-align="fields.updateField(block, 'textAlign', $event)"
        @update:heading-scale-percent="
          fields.updateField(block, 'headingScalePercent', $event)
        "
      />
      <EditorFieldGroup
        v-if="block.kind === 'hero' && block.imageUrl"
        title="Image overlay"
      >
        <UiPercentSlider
          :model-value="block.overlayOpacityPercent"
          label="Opacity"
          :min="0"
          :max="100"
          @update:model-value="
            fields.updateField(block, 'overlayOpacityPercent', $event)
          "
        />
      </EditorFieldGroup>
      <EditorFieldGroup
        v-else-if="block.kind === 'image-with-text' && block.imageUrl"
        title="Image position"
      >
        <UiSegmentedControl
          v-slot="{ option }"
          :model-value="block.imagePosition"
          :options="imagePositions"
          aria-label="Image position"
          @update:model-value="
            fields.updateField(block, 'imagePosition', $event)
          "
        >
          {{ option === 'left' ? 'Left' : 'Right' }}
        </UiSegmentedControl>
      </EditorFieldGroup>
      <EditorProductListDesign
        v-else-if="block.kind === 'product-list'"
        :layout="block.layout"
        :products-per-row="block.productsPerRow"
        @update:layout="fields.updateField(block, 'layout', $event)"
        @update:products-per-row="
          fields.updateField(block, 'productsPerRow', $event)
        "
      />
    </template>
  </EditorInspector>
</template>

<style scoped>
.retry {
  margin-top: 8px;
  padding: 8px 12px;
  border: 0;
  border-radius: 7px;
  background-color: var(--color-primary-light);
  color: var(--color-primary-hover);
  cursor: pointer;
}

@media (max-width: 960px) {
  .retry {
    min-width: 44px;
    min-height: 44px;
  }
}
</style>
