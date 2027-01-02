<script>
  // Shown in place of the drag handle on touch screens, see reorder.css.
  import { createEventDispatcher } from "svelte";

  export let canUp = true;
  export let canDown = true;
  /** One above the other, for a narrow column. */
  export let stacked = false;

  const dispatch = createEventDispatcher();
</script>

<div class="reorder-arrows" class:is-stacked={stacked}>
  <button
    type="button"
    class="button is-small"
    aria-label="Move up"
    disabled={!canUp}
    on:click={() => dispatch("up")}>&#9650;</button>
  <button
    type="button"
    class="button is-small"
    aria-label="Move down"
    disabled={!canDown}
    on:click={() => dispatch("down")}>&#9660;</button>
</div>
