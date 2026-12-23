<template>
  <div class="editor">
    <header class="toolbar">
      <h1>Storefront Builder</h1>
    </header>

    <aside class="layers" aria-labelledby="layers-title">
      <h2 id="layers-title">Layers</h2>
    </aside>

    <main class="canvas">Canvas</main>

    <aside class="inspector" aria-labelledby="inspector-title">
      <h2 id="inspector-title">Inspector</h2>
    </aside>
  </div>
</template>

<style scoped>
.editor {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  grid-template-rows: 68px minmax(0, 1fr);
  background-color: var(--color-surface);
}

.toolbar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border);
}

h1 {
  font-size: 16px;
  font-weight: 620;
  letter-spacing: -0.45px;
}

aside {
  padding: 20px;
  overflow: auto;
}

h2 {
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.3px;
}

.layers {
  border-right: 1px solid var(--color-border);
}

.inspector {
  border-left: 1px solid var(--color-border);
}

.canvas {
  display: grid;
  place-items: center;
  overflow: auto;
  color: var(--color-text-muted);
  background-color: var(--color-canvas);
  background-image: radial-gradient(var(--color-border) 1px, transparent 1px);
  background-size: 16px 16px;
}
</style>
