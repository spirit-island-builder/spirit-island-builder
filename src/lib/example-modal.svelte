<script>
  export let title;
  export let examples;
  export let loadExample;

  let modal;

  // Examples may carry tags: { category: [tag, ...] }. When any do, the modal
  // switches to a filterable gallery with one multi-select dropdown per
  // category. An example is shown if, for every category with something
  // selected, it has at least one of that category's selected tags.
  // A section may also name a "background" image to show its art against.
  let selected = {};
  let openMenu = null;

  const tagsOf = (example, category) => (example.tags || {})[category] || [];
  const picked = (sel, category) => sel[category] || [];

  const collectTags = (sections) => {
    const groups = new Map();
    for (const section of sections || []) {
      for (const example of section.examples || []) {
        for (const [category, tags] of Object.entries(example.tags || {})) {
          if (!groups.has(category)) {
            groups.set(category, new Set());
          }
          tags.forEach((tag) => groups.get(category).add(tag));
        }
      }
    }
    return [...groups].map(([category, tags]) => ({ category, tags: [...tags].sort() }));
  };

  // skipCategory lets an option count what it would match given the *other* dropdowns
  const matches = (example, sel, skipCategory) =>
    Object.keys(sel).every(
      (category) =>
        category === skipCategory ||
        picked(sel, category).length === 0 ||
        picked(sel, category).some((tag) => tagsOf(example, category).includes(tag))
    );

  // A real color name gets its own swatch; anything else (e.g. "multicolor") a rainbow.
  const swatch = (tag) =>
    typeof CSS !== "undefined" && CSS.supports("color", tag)
      ? tag
      : "conic-gradient(#e33, #fc3, #3b5, #36d, #93c, #e33)";

  const artStyle = (example, section) =>
    `background-image: url('${example.imageURL}')` +
    (section.background ? `, url('${section.background}')` : "");

  $: allExamples = (examples || []).flatMap((section) => section.examples || []);
  $: tagGroups = collectTags(examples);
  $: facets = tagGroups.map((group) => ({
    category: group.category,
    picked: picked(selected, group.category),
    tags: group.tags.map((tag) => ({
      tag,
      on: picked(selected, group.category).includes(tag),
      count: allExamples.filter(
        (example) =>
          matches(example, selected, group.category) &&
          tagsOf(example, group.category).includes(tag)
      ).length,
    })),
  }));
  $: shownCount = allExamples.filter((example) => matches(example, selected)).length;
  $: anySelected = Object.values(selected).some((tags) => tags.length);

  const toggle = (category, tag) => {
    const current = picked(selected, category);
    selected = {
      ...selected,
      [category]: current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    };
  };

  const reset = () => {
    selected = {};
    openMenu = null;
  };

  const toggleMenu = (category) => {
    openMenu = openMenu === category ? null : category;
  };

  // click anywhere outside an open dropdown closes it
  const onWindowClick = (event) => {
    if (openMenu && !(event.target.closest && event.target.closest(".tag-menu"))) {
      openMenu = null;
    }
  };

  // Escape closes an open dropdown first, and the dialog only after that
  const onCancel = (event) => {
    if (openMenu) {
      event.preventDefault();
      openMenu = null;
    }
  };

  const load = (example) => {
    loadExample(example).finally(() => {
      close();
    });
  };

  export const open = () => {
    modal.showModal();
  };

  const close = () => {
    openMenu = null;
    modal.close();
  };

  const clickBackdrop = (event) => {
    if (event.target === modal) {
      close();
    }
  };
</script>

<svelte:window on:click={onWindowClick} />

<dialog bind:this={modal} style:overflow="none" on:click={clickBackdrop} on:cancel={onCancel}>
  {#if tagGroups.length}
    <div class="box gallery">
      <div class="gallery-head">
        <h1><b>{title}</b></h1>
        <p><em>warning: will replace existing content</em></p>
        <div class="filters">
          {#each facets as facet}
            <div class="tag-menu">
              <button
                type="button"
                class="button is-small menu-button"
                class:active={facet.picked.length}
                aria-haspopup="true"
                aria-expanded={openMenu === facet.category}
                on:click={() => toggleMenu(facet.category)}>
                <span class="menu-text">
                  {facet.category}{#if facet.picked.length}: {facet.picked.join(", ")}{/if}
                </span>
                <span class="caret" aria-hidden="true">▾</span>
              </button>
              {#if openMenu === facet.category}
                <div class="tag-options">
                  {#each facet.tags as t}
                    <label class="option" class:disabled={!t.on && t.count === 0}>
                      <input
                        type="checkbox"
                        checked={t.on}
                        disabled={!t.on && t.count === 0}
                        on:change={() => toggle(facet.category, t.tag)} />
                      {#if facet.category === "color"}
                        <span class="swatch" style:background={swatch(t.tag)} />
                      {/if}
                      <span class="tag-name">{t.tag}</span>
                      <span class="count">{t.count}</span>
                    </label>
                  {/each}
                </div>
              {/if}
            </div>
          {/each}
          <span class="status">Showing {shownCount} of {allExamples.length}</span>
          <button
            type="button"
            class="button is-small reset"
            disabled={!anySelected}
            title="Clear all filters"
            on:click={reset}>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            Reset
          </button>
        </div>
      </div>
      <div class="gallery-body">
        {#each examples as section}
          {#if section.title}
            <p>{section.title}:</p>
          {/if}
          <div class="cards">
            {#each section.examples as example}
              {#if matches(example, selected)}
                <button type="button" class="card-button" on:click={() => load(example)}>
                  <!-- background-image, not <img>: it isn't fetched until the dialog opens -->
                  <span class="art" style={artStyle(example, section)} />
                  <span class="name">{example.name}</span>
                </button>
              {/if}
            {/each}
          </div>
        {/each}
        {#if shownCount === 0}
          <p class="none">
            Nothing has that combination.
            <button type="button" class="button is-small" on:click={reset}>Reset filters</button>
          </p>
        {/if}
      </div>
    </div>
  {:else}
    <div class="box">
      <h1><b>{title}</b></h1>
      <p><em>warning: will replace existing content</em></p>
      {#each examples as section}
        {#if section.title}
          <p>{section.title}:</p>
        {/if}
        {#each section.examples as example}
          {#if example.imageURL}
            <button
              class="button"
              style="width: 95%; min-width: 400px; background-image: url('{example.imageURL}'); background-repeat: no-repeat; background-position: left center; background-size: contain; height: 60px;"
              on:click={() => load(example)}>{example.name}</button>
          {:else}
            <button class="button" on:click={() => load(example)}>{example.name}</button>
          {/if}
        {/each}
      {/each}
    </div>
  {/if}
  <button class="modal-close is-large" aria-label="close" on:click={close} />
</dialog>

<style>
  .box {
    overflow-y: auto;
    max-height: calc(100vh - 40px);
    max-width: 65ch;
  }

  /* Tagged examples: filters stay put, only the results scroll. Fixed size so
     nothing moves under the cursor as the result count changes. */
  .box.gallery {
    --g-text: #363636;
    --g-muted: #6f6f6f;
    --g-line: #d5d5d5;
    --g-surface: #ffffff;
    --g-hover: #f0f0f0;
    --g-focus: #363636;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    width: min(940px, calc(100vw - 80px));
    max-width: none;
    height: min(860px, calc(100vh - 40px));
  }
  :global([data-theme="dark"]) .box.gallery {
    --g-text: #e6e6e6;
    --g-muted: #a8a8a8;
    --g-line: #4d4d4d;
    --g-surface: #1f1f1f;
    --g-hover: #2e2e2e;
    --g-focus: #e6e6e6;
  }
  .gallery-head {
    flex: none;
  }
  .gallery-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin-top: 0.75rem;
    padding: 2px 4px 2px 2px;
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 0.6rem;
  }
  .tag-menu {
    position: relative;
  }
  .menu-button {
    gap: 6px;
    max-width: 240px;
  }
  .menu-text::first-letter {
    text-transform: uppercase;
  }
  .menu-button.active {
    font-weight: 700;
    border-color: var(--g-focus);
  }
  .menu-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .caret {
    font-size: 0.8em;
  }
  .tag-options {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    z-index: 5;
    display: grid;
    grid-template-columns: repeat(2, max-content);
    column-gap: 4px;
    max-height: min(60vh, 420px);
    overflow-y: auto;
    padding: 6px;
    border: 1px solid var(--g-line);
    border-radius: 6px;
    background: var(--g-surface);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
  }
  .option {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 130px;
    padding: 3px 8px;
    border-radius: 4px;
    color: var(--g-text);
    font-size: 0.85rem;
    cursor: pointer;
  }
  .option:hover {
    background: var(--g-hover);
  }
  .option.disabled {
    opacity: 0.4;
    cursor: default;
  }
  .option .tag-name {
    flex: 1;
  }
  .option .count {
    font-size: 0.75rem;
    color: var(--g-muted);
  }
  .swatch {
    flex: none;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid var(--g-muted);
  }
  .status {
    margin-left: auto;
    font-size: 0.85rem;
    color: var(--g-muted);
  }
  .reset {
    gap: 5px;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 8px;
  }
  .card-button {
    position: relative;
    display: block;
    padding: 3px;
    border: 1px solid var(--g-line);
    border-radius: 6px;
    background: var(--g-surface);
    color: var(--g-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .card-button:hover,
  .card-button:focus-visible {
    border-color: var(--g-focus);
    box-shadow: 0 0 0 1px var(--g-focus);
    background: var(--g-hover);
    color: var(--g-text);
  }
  /* Two layers: the art, over the section's background (the presence-track
     parchment for banners) when it names one. */
  .card-button .art {
    display: block;
    height: 48px;
    border-radius: 4px;
    background-color: #e8c35a;
    background-repeat: no-repeat;
    background-position: center, left top;
    background-size: 96% 78%, cover;
  }
  /* The name sits on the art, white with a black outline, so a card is only as
     tall as its banner. */
  .card-button .name {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 8px;
    color: #fff;
    font-size: 0.6rem;
    font-weight: 700;
    line-height: 1.1;
    text-align: center;
    text-shadow: -1px -1px 0 #000, 0 -1px 0 #000, 1px -1px 0 #000, -1px 0 0 #000, 1px 0 0 #000,
      -1px 1px 0 #000, 0 1px 0 #000, 1px 1px 0 #000, 0 0 3px #000;
    pointer-events: none;
  }
  .none {
    margin-top: 1rem;
    color: var(--g-muted);
  }

  dialog {
    /* reset */
    background-color: transparent;
    width: max-content;
    height: max-content;
    overflow: hidden;
    border: 0;
    padding: 0;
  }
  dialog::backdrop {
    background-color: rgba(10, 10, 10, 0.86);
  }
</style>
