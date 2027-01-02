<script>
  export let adversary;
  import { tick } from "svelte";
  import Section from "$lib/section.svelte";
  import ImageInput from "$lib/image-input.svelte";

  async function toggleBack() {
    adversary.back.hasBack = !adversary.back.hasBack;
    adversary = adversary;
    // The preview only shows the back once it is rendered again.
    await tick();
    document.getElementById("updateButton").click();
  }
</script>

<Section title="Back Side" bind:isVisible={adversary.back.isVisible}>
  {#if adversary.back.hasBack}
    <button class="button is-warning is-light is-small row-button mb-2" on:click={toggleBack}
      >Remove Back Side</button>
    <ImageInput id="adversaryBackArt" title="Art" reload bind:imageURL={adversary.back.image} />
    <div class="content is-small mb-1">
      <p>
        <i>
          The art fills the inside of the border. The back is included in image and PDF downloads.
        </i>
      </p>
    </div>
  {:else}
    <button class="button is-warning is-light is-small row-button" on:click={toggleBack}
      >Add Back Side</button>
  {/if}
</Section>
