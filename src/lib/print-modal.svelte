<script>
  /** Called with (pageType, mode, gap) when the user clicks Create PDF. `gap`
   *  is the space between cards in inches, 0 when they touch. */
  export let onPrint;
  /** Whether there are backs to print; without them only "fronts" is offered. */
  export let hasBacks = true;
  /** Shown when there are no backs: how to get some. */
  export let noBacksHint = "Add a card back image to print backs.";

  const PAPER_KEY = "print-modal-paper";
  const GAP_KEY = "print-modal-gap";
  /** Space between cards when the user asks for one. */
  const GAP_MM = 3;

  const modes = [
    {
      value: "fronts",
      label: "Fronts only",
      help: "No duplex printer: print this first, then put the sheets back in for the backs.",
    },
    {
      value: "backs",
      label: "Backs only",
      help: "Print onto the back of the fronts you already printed.",
    },
    {
      value: "duplex",
      label: "Duplex (one PDF)",
      help: "Fronts and backs on alternating pages, for printers that print both sides.",
    },
    {
      value: "stacked",
      label: "Fronts above backs (single-sided)",
      help: "Each card's back is printed directly below its front, on the same side of the sheet. Fold between them and both sides are the right way up.",
    },
  ];

  let modal;
  let pageType = "letter";
  let mode = "duplex";
  let spaced = false;

  $: if (!hasBacks) mode = "fronts";

  export const open = () => {
    try {
      pageType = localStorage.getItem(PAPER_KEY) || pageType;
      spaced = localStorage.getItem(GAP_KEY) === "true";
    } catch (e) {
      // Storage unavailable: keep the default.
    }
    modal.showModal();
  };

  const close = () => {
    modal.close();
  };

  const print = () => {
    try {
      localStorage.setItem(PAPER_KEY, pageType);
      localStorage.setItem(GAP_KEY, String(spaced));
    } catch (e) {
      // Storage unavailable: nothing to remember.
    }
    close();
    onPrint(pageType, mode, spaced ? GAP_MM / 25.4 : 0);
  };

  const clickBackdrop = (event) => {
    if (event.target === modal) {
      close();
    }
  };
</script>

<dialog bind:this={modal} on:click={clickBackdrop}>
  <div class="box">
    <h1 class="mb-3"><b>Create PDF</b></h1>

    <p class="mb-1">Paper size</p>
    <div class="field">
      <label class="radio mr-3">
        <input type="radio" bind:group={pageType} value="letter" /> Letter
      </label>
      <label class="radio">
        <input type="radio" bind:group={pageType} value="a4" /> A4
      </label>
    </div>

    <p class="mb-1">What to print</p>
    {#each modes as option}
      {@const disabled = !hasBacks && option.value !== "fronts"}
      <div class="field mb-2" class:unavailable={disabled}>
        <label class="radio">
          <input type="radio" bind:group={mode} value={option.value} {disabled} />
          <b>{option.label}</b>
        </label>
        <p class="help">{option.help}</p>
      </div>
    {/each}
    {#if !hasBacks}
      <p class="help mb-2"><em>{noBacksHint}</em></p>
    {/if}

    <p class="mb-1 mt-3">Spacing</p>
    <div class="field mb-2">
      <label class="checkbox">
        <input type="checkbox" bind:checked={spaced} />
        <b>{GAP_MM} mm gap between cards</b>
      </label>
      <p class="help">
        For print shops and cutting machines that need room around each card. Leave off to cut
        neighbouring cards apart with a single cut. May fit fewer cards per sheet.
      </p>
    </div>

    <div class="mt-4">
      <button class="button is-success mr-1" on:click={print}>Create PDF</button>
      <button class="button" on:click={close}>Cancel</button>
    </div>
  </div>
  <button class="modal-close is-large" aria-label="close" on:click={close} />
</dialog>

<style>
  /* Bulma's .radio and .help set their own colors, so fade the whole option. */
  .unavailable {
    opacity: 0.4;
  }
  .unavailable label {
    cursor: not-allowed;
  }
  .box {
    overflow-y: auto;
    max-height: calc(100vh - 40px);
    max-width: 50ch;
  }
  dialog {
    /* reset */
    background-color: transparent;
    width: max-content;
    max-width: calc(100vw - 32px);
    height: max-content;
    overflow: hidden;
    border: 0;
    padding: 0;
  }
  dialog::backdrop {
    background-color: rgba(10, 10, 10, 0.86);
  }
</style>
