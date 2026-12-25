# Storefront Builder

A visual editor where a marketplace seller assembles a storefront landing page from blocks, previews it on three screen sizes and exports the result as JSON. Built with Nuxt 4, Vue 3 and TypeScript.

**[Open the live demo](https://storefront-builder-self.vercel.app)**

![The editor with the Hero banner selected: layers on the left, the storefront in the center, block settings on the right](docs/editor.jpg)

The demo store is Morrow Coffee, a fictional roastery with 18 products. Your edits stay in the open tab, and a reload brings back the original page.

## What you can do

- **Build a page** from seven block types: Hero banner, Image with text, Product list, Announcement, Our story, Quote and FAQ. Header and footer have their own settings and menus.
- **Arrange blocks** by dragging or with the arrow keys. Hide, duplicate and remove them.
- **Choose products** by category, stock and discount, or pick them by hand. Show them as a grid, a carousel or an editorial layout.
- **Undo and redo** up to 40 steps. Typing in one field counts as a single step.
- **Try the page as a shopper** in Preview, with working links, a searchable catalog and a cart that respects stock limits.
- **Work from a phone.** On narrow screens the side panels open from a bottom bar.

## Run it locally

You need Node.js 26, or a recent 24 or 22 release (24.15+, 22.22.3+).

```sh
npm ci
npm run dev
```

Open the URL that Nuxt prints. There is no database and there are no environment variables to set.

To run the production build:

```sh
npm run build
npm run preview
```

## How it works

```text
app/
  pages/                  The editor page
  components/editor/      Toolbar, layers, canvas and inspector
  components/storefront/  The storefront itself, shared by the editor and Preview
  components/ui/          Form controls
  composables/            Editor state, history, cart and drag and drop
  editor/                 Block operations and unit tests
server/
  api/                    Read-only endpoints
  mocks/                  The demo store, catalog and page
shared/                   Types and product logic used by both sides
```

**Blocks are a discriminated union.** Each block has a `kind`, and TypeScript narrows its settings from there. See [`shared/types/storefront.ts`](shared/types/storefront.ts).

**Blocks don't copy product data.** A Product list stores a rule or a list of product IDs. Names, prices and stock always come from the catalog.

**Undo restores snapshots.** Every change saves a copy of the page before the edit. Text input and slider movement are grouped so that one undo reverts the whole change. See [`useEditorHistory.ts`](app/composables/useEditorHistory.ts).

**One renderer serves both modes.** The editor adds selection frames around the same components that Preview shows, so the two can't drift apart.

**The first page is server-rendered.** The storefront is readable before JavaScript loads, and Vue takes over the existing markup.

### API

| Endpoint              | Returns                                        |
| --------------------- | ---------------------------------------------- |
| `GET /api/store`      | Store profile                                  |
| `GET /api/storefront` | Page configuration: header, blocks and footer  |
| `GET /api/categories` | Product categories                             |
| `GET /api/products`   | Products, with optional filters                |
| `GET /api/media`      | Images available in the editor's media library |

`/api/products` accepts `category` or `excludeCategory` (repeat either to pass several), `inStock=true` and `onSale=true`. Invalid parameters return `400`.

## Checks

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
```

Unit tests cover block operations, history, the cart, navigation links and product queries. GitHub Actions runs all four checks, builds the app and confirms that the home page is server-rendered.

## Current limits

- Save draft and Publish are disabled. The API is read-only and serves mock data.
- Exported JSON can't be imported back yet.
- The cart has no checkout.
- There are no automated browser tests yet.
