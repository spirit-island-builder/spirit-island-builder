<script>
  import Section from "$lib/section.svelte";
  import ImageInput from "$lib/image-input.svelte";

  // The overlays stay in spiritBoard.nameAndArt.overlayImages, where saved
  // builder state already keeps them; only the form lives in its own section.
  export let spiritBoard;
  // Starts dragging a piece of art on the preview; supplied by the tab root.
  export let handPlace = () => {};

  let isVisible = false;

  function addCustomOverlayImage() {
    spiritBoard.nameAndArt.overlayImages.push({
      id: spiritBoard.nameAndArt.overlayImages.length,
      name: "",
      x: `${1766 / 2}`,
      y: `${1176 / 2}`,
      w: `${250}`,
      h: "",
      placement: "",
    });
    spiritBoard = spiritBoard;
  }

  // Where an overlay mounts; the values are the save format's imgplacement.
  const overlayPlacements = [
    { value: "", label: "Full Panel (on top)" },
    { value: "special-rules", label: "Special Rules" },
    { value: "growth", label: "Growth" },
    { value: "presence-tracks", label: "Presence Tracks" },
    { value: "innate-powers", label: "Innate Powers" },
  ];

  function removeCustomOverlayImage(iconIndex) {
    spiritBoard.nameAndArt.overlayImages.splice(iconIndex, 1);
    spiritBoard.nameAndArt.overlayImages.forEach((icon, i) => {
      icon.id = i;
    });
    spiritBoard = spiritBoard;
  }
</script>

<Section title="Art Overlays" bind:isVisible>
  <div class="mb-1 p-1 note content">
    Art overlays let you add images on top of the spirit panel, to cover anything that is not
    otherwise built in. Tips:
    <ul>
      <li>Everything is in pixels (no units). The board is 1766px wide by 1177px tall.</li>
      <li>x is from the left side, and y is from the top (ie it will move your image down).</li>
      <li>The coordinates to go the center of your image.</li>
      <li>
        Placement puts the image on top of the whole panel, or inside one section — behind that
        section's text and icons but in front of its background. For a section, x and y are measured
        from the section's top-left corner.
      </li>
      <li>Overlays never block the mouse; click-to-edit still works through them.</li>
    </ul>
  </div>
  {#each spiritBoard.nameAndArt.overlayImages as image, i (image.id)}
    <div class="field has-addons is-flex is-flex-direction-column is-justify-content-left mb-0">
      <div class="field is-flex is-flex-direction-row is-justify-content-space-between mb-0">
        <ImageInput
          id="customOverlay{i}"
          title="Image Overlay {i + 1}"
          smallTitle
          bind:imageURL={image.name}
          info="Use % or px, and art ratio up to 9x6" />
        <button
          class="button is-warning is-light is-small row-button"
          on:click={removeCustomOverlayImage(i)}>Remove</button>
      </div>
      {#if image.name}
        <div class="field is-flex is-align-items-center is-small mb-1">
          <label class="label overlay-custom-label mb-0" for={`overlayPlacement${i}`}
            >placement:
          </label>
          <div class="placement-select">
            <select
              id={`overlayPlacement${i}`}
              class="button is-info is-small"
              bind:value={image.placement}>
              {#each overlayPlacements as option}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
          </div>
        </div>
        <div class="field is-flex is-small mb-1">
          <span class="overlay-custom-label" />
          <button
            class="button is-info is-small"
            title="Drag this overlay into place on the preview"
            on:click={() => handPlace({ kind: "overlay", index: i })}>Manually Place</button>
        </div>
        <div class="field is-flex is-small mb-0">
          <label class="label overlay-custom-label" for={`overlayX${i}`}>x: </label>
          <div class="control">
            <input
              id={`overlayX${i}`}
              class="input is-small"
              type="text"
              placeholder="pixel"
              bind:value={image.x} />
          </div>
          <label class="label overlay-custom-label" for={`overlayY${i}`}>y: </label>
          <div class="control">
            <input
              id={`overlayY${i}`}
              class="input is-small"
              type="text"
              placeholder="pixel"
              bind:value={image.y} />
          </div>
        </div>
      {/if}
    </div>
    {#if image.name}
      <div class="field has-addons is-flex is-flex-direction-column is-justify-content-left mb-2">
        <div class="field is-flex is-small mb-0">
          <label class="label overlay-custom-label" for={`overlayW${i}`}>width: </label>
          <div class="control">
            <input
              id={`overlayW${i}`}
              class="input is-small"
              type="text"
              placeholder="250"
              bind:value={image.w} />
          </div>
          <label class="label overlay-custom-label" for={`overlayH${i}`}>height: </label>
          <div class="control">
            <input
              id={`overlayH${i}`}
              class="input is-small"
              type="text"
              placeholder="blank for default"
              bind:value={image.h} />
          </div>
        </div>
      </div>
    {/if}
  {/each}
  <div class="field is-flex is-justify-content-right">
    <div class="control">
      <button class="button is-primary is-light is-small" on:click={addCustomOverlayImage}
        >{spiritBoard.nameAndArt.overlayImages.length > 0
          ? "Another Overlay Image"
          : "Add Overlay Image"}</button>
    </div>
  </div>
</Section>

<style>
  .overlay-custom-label {
    width: 80px;
    text-align: end;
    margin-right: 5px;
  }
  /* The one dropdown in the builder, dressed as one of its buttons: the
     <select> carries the button classes, so it follows the theme too. */
  .placement-select {
    position: relative;
  }
  .placement-select select {
    padding-right: 2em;
    cursor: pointer;
  }
  .placement-select::after {
    content: "";
    position: absolute;
    right: 0.8em;
    top: 50%;
    width: 0.45em;
    height: 0.45em;
    margin-top: -0.35em;
    border-right: 2px solid #fff;
    border-bottom: 2px solid #fff;
    transform: rotate(45deg);
    pointer-events: none;
  }
  /* The open list is drawn by the browser; keep it readable in both themes. */
  .placement-select option {
    background: #fff;
    color: #363636;
  }
  :global([data-theme="dark"]) .placement-select option {
    background: #1f1f1f;
    color: #e6e6e6;
  }
</style>
