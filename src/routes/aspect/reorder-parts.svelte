<script>
  export let aspect;
  import Section from "$lib/section.svelte";

  import { reorderRow, moveItem } from "$lib/reorder";
  import ReorderArrows from "$lib/reorder/arrows.svelte";

  // onMove of $lib/reorder: positions are indexes into aspect.aspectEffects.
  function move(from, to, after) {
    if (!moveItem(aspect.aspectEffects, from, aspect.aspectEffects, to + (after ? 1 : 0))) return;
    aspect = aspect;
    document.getElementById("updateButton").click();
  }
</script>

<Section title={`Reorder Parts`} bind:isVisible={aspect.reorderParts.isVisible}>
  {#each aspect.aspectEffects as part, i (part.id)}
    <div
      class="power-card-dnd-container"
      use:reorderRow={{ kind: "aspect-part", position: i, onMove: move }}>
      <div class="power-card-handle" data-reorder-handle />
      <ReorderArrows
        canUp={i > 0}
        canDown={i < aspect.aspectEffects.length - 1}
        on:up={() => move(i, i - 1, false)}
        on:down={() => move(i, i + 1, true)} />
      <div class="control" style="width:100%;">
        <label class="label is-unselectable ml-1 mt-1 mb-1 is-small" for="power-card-name-label"
          >{part.nameOverride
            ? part.nameOverride
            : `${aspect.info.aspectName} (${i + 1} of ${aspect.aspectEffects.length})`}
        </label>
      </div>
    </div>
  {/each}
</Section>

<style>
  .power-card-dnd-container {
    margin: 2px;
    background-color: #b4b4b496;
    border-radius: 4px;
    display: flex;
    flex-direction: row;
  }

  .power-card-handle {
    cursor: move;
    background-image: url("/template/_global/images/dragdots.png");
    background-repeat: no-repeat;
    background-size: contain;
    width: 12px;
    background-position: center;
    z-index: 5;
    opacity: 0.4;
    margin: 0px;
    margin-left: 4px;
    height: 26px;
  }
</style>
