<script>
  export let id;
  export let title;
  export let smallTitle = false;
  export let imageURL;
  export let usedDefault;
  export let imageScale;
  export let includeScale = false;
  export let scaleLabel = "Vertical Scale:";
  export let info;
  export let reload = false;
  export let includeInfo = false;
  export let examples = null;
  export let exampleDescription = "Example";

  import ExampleModal from "./example-modal.svelte";
  let examplesModal;

  async function loadExample(banner) {
    console.log(banner);
    imageURL = banner.imageURL;
    usedDefault = true;
    console.log("here");
    if (reload) {
      console.log("attempting reload");
      console.log(document);
      document.getElementById("updateButton").click();
    }
  }

  let files;

  const handleInput = () => {
    const file = files.item(0);
    console.log(files);
    if (file) {
      const fileReader = new FileReader();
      fileReader.onload = (event) => {
        imageURL = event.target.result;
        usedDefault = false;
        console.log("here");
        if (reload) {
          console.log("attempting reload");
          console.log(document);
          document.getElementById("updateButton").click();
        }
      };
      console.log("reading new image");
      // This reads the file and then triggers the onload function above once it finishes
      fileReader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    imageURL = "";
    usedDefault = false;
  };
  const quickClear = (event) => {
    console.log(event.target);
    event.target.value = "";
  };
</script>

<div class="field">
  <label class="label" class:is-small={smallTitle} for="{id}-input">{title}</label>
</div>
<div class="field has-addons is-horizontal is-justify-content-left" class:mb-0={includeScale}>
  <div class="control" style="width: 100%;">
    <div class="field  is-horizontal is-justify-content-left mb-1">
      <!-- Can use CSS to change how this looks. Maybe we could use a toggle to switch between file input and URL input -->
      <input
        id="{id}-file-input"
        accept="image/png, image/jpeg"
        bind:files
        on:click={quickClear}
        on:change={handleInput}
        type="file"
        class="input is-small" />
      <!-- Showing that the image is available -->
      {#if examples}
        <div class="field  is-horizontal is-justify-content-left">
          <button class="button js-modal-trigger is-small" on:click={examplesModal.open}>
            or use {exampleDescription}
          </button>
          <ExampleModal
            bind:this={examplesModal}
            {loadExample}
            title="Load {exampleDescription}"
            {examples} />
        </div>
      {/if}
      {#if imageURL}
        <button
          class="button is-warning is-light is-small row-button"
          style="position:relative;"
          on:click={removeImage}>
          Remove
        </button>
      {/if}
    </div>
    {#if imageURL}
      <img src={imageURL} alt={title} />
    {/if}
    <div class="field has-addons is-horizontal is-justify-content-left mb-0" />
    <!-- No need for a button because spiritBoard.nameAndArt.artPath is bound to this input already, and the image won't be loaded until the board gets generated again -->
  </div>
</div>
<!-- Spirit Art Scale -->
{#if includeScale}
  <div class="field has-addons is-horizontal is-justify-content-left" class:mb-0={includeInfo}>
    <div class="field-label is-small">
      <label class="label" for="{id}-scale">{scaleLabel}</label>
    </div>
    <div class="control">
      <input
        id="{id}-scale"
        class="input is-small"
        type="text"
        placeholder="%"
        bind:value={imageScale} />
    </div>
  </div>
{/if}
{#if includeInfo}
  <div class="content is-small is-flex is-justify-content-right mb-1">
    <p>
      <i>
        {info}
      </i>
    </p>
  </div>
{/if}

<style>
  img {
    width: 100%;
    max-height: 200px;
    object-fit: contain;
    object-position: center center;
  }
</style>
