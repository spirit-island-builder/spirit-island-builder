<script>
  /** Called with the chosen layout: "separate" or "combined". */
  export let onDownload;

  const options = [
    {
      value: "separate",
      label: "Separate images",
      help: "One PNG per card.",
    },
    {
      value: "combined",
      label: "All cards in one image",
      help: "A single PNG with every card side by side, up to four in a row.",
    },
  ];

  let modal;
  let choice = "separate";

  export const open = () => {
    choice = "separate";
    modal.showModal();
  };

  const close = () => {
    modal.close();
  };

  const download = () => {
    close();
    onDownload(choice);
  };

  const clickBackdrop = (event) => {
    if (event.target === modal) {
      close();
    }
  };
</script>

<dialog bind:this={modal} on:click={clickBackdrop}>
  <div class="box">
    <h1 class="mb-3"><b>Download Image</b></h1>

    {#each options as option}
      <div class="field mb-2">
        <label class="radio">
          <input type="radio" bind:group={choice} value={option.value} />
          <b>{option.label}</b>
        </label>
        <p class="help">{option.help}</p>
      </div>
    {/each}

    <div class="mt-4">
      <button class="button is-success mr-1" on:click={download}>Download</button>
      <button class="button" on:click={close}>Cancel</button>
    </div>
  </div>
  <button class="modal-close is-large" aria-label="close" on:click={close} />
</dialog>

<style>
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
