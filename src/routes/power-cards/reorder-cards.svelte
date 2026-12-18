<script>
  export let powerCards;
  import Section from "$lib/section.svelte";

  import { reorderRow, moveItem } from "$lib/reorder";
  import ReorderArrows from "$lib/reorder/arrows.svelte";

  // onMove of $lib/reorder: positions are indexes into powerCards.cards.
  function move(from, to, after) {
    if (!moveItem(powerCards.cards, from, powerCards.cards, to + (after ? 1 : 0))) return;
    powerCards = powerCards;
    document.getElementById("updateButton").click();
  }
</script>

<Section title={`Reorder Cards`} bind:isVisible={powerCards.reorderCards.isVisible}>
  {#each powerCards.cards as card, i (card.id)}
    <div
      class="power-card-dnd-container"
      use:reorderRow={{ kind: "power-card", position: i, onMove: move }}>
      <div class="power-card-handle" data-reorder-handle />
      <ReorderArrows
        canUp={i > 0}
        canDown={i < powerCards.cards.length - 1}
        on:up={() => move(i, i - 1, false)}
        on:down={() => move(i, i + 1, true)} />
      <div class="control" style="width:100%;">
        <label class="label is-unselectable ml-1 mt-1 mb-1 is-small" for="power-card-name-label"
          >{card.name}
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
