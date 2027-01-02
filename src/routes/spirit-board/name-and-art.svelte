<script>
  import Section from "$lib/section.svelte";
  import ImageInput from "$lib/image-input.svelte";

  import banners from "./banners.json";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import TrackBannerLinks from "./track-banner-links.svelte";
  import { trackBannerModeOf } from "./track-banner-mode";

  // exports allow for properties to be passed into this component. So the value of spiritBoard can be set by whatever component is the parent of this one. See https://svelte.dev/tutorial/declaring-props
  export let spiritBoard;
  // Starts dragging a piece of art on the preview; supplied by the tab root.
  export let handPlace = () => {};
  // For the linked track banner's node picker: dims the page around the
  // preview, and a count of finished preview renders.
  export let focusPreview = () => null;
  export let previewRenders = 0;

  function setType(type) {
    spiritBoard.nameAndArt.starlight = type;
    spiritBoard.nameAndArt.rumu = false;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function setTypeRumu(type) {
    spiritBoard.nameAndArt.rumu = type;
    spiritBoard.nameAndArt.starlight = false;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function setTypeFlip(type) {
    spiritBoard.nameAndArt.flipboard = type;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  // Track banners. One banner serves the name and both tracks unless one of
  // these mutually exclusive options is in use (see track-banner-mode.js).
  const TRACK_BANNER_OPTIONS = [
    ["path", "Custom Paths"],
    ["perTrack", "Different Banners"],
    ["combined", "Combined Banner"],
  ];
  // The option whose menu was last opened. A menu only shows for the option in
  // use, so loading a file that uses another one closes it.
  let openedMenu = "";
  $: trackBannerMode = trackBannerModeOf(spiritBoard);
  $: shownMenu = openedMenu === trackBannerMode ? openedMenu : "";
  // The single banner's track scale does nothing while the tracks have art of their own.
  $: tracksHaveOwnArt = trackBannerMode === "perTrack" || trackBannerMode === "combined";

  function useTrackBannerOption(option) {
    const art = spiritBoard.nameAndArt;
    // Starting from what is already on the tracks beats starting from nothing.
    if (option === "perTrack" && !art.energyBannerPath && !art.playsBannerPath) {
      art.energyBannerPath = art.playsBannerPath = art.bannerPath;
      art.energyBannerScale = art.playsBannerScale = art.unifiedBannerScale;
    }
    art.trackBannerMode = option;
    openedMenu = option;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  // Clicking an option switches to it and opens its menu; clicking the one in
  // use only opens or closes its menu.
  function clickTrackBannerOption(option) {
    if (trackBannerMode === option) {
      openedMenu = shownMenu === option ? "" : option;
    } else {
      useTrackBannerOption(option);
    }
  }
</script>

<Section title="Spirit Name & Artwork" bind:isVisible={spiritBoard.nameAndArt.isVisible}>
  <div class="mb-1 p-1 note">
    <InstructionsLink anchor="spirit-name-and-art" />
  </div>
  <div class="field">
    <label class="label" for="spiritNameInput">Spirit Name</label>
    <div class="control">
      <input
        id="spiritNameInput"
        class="input"
        type="text"
        bind:value={spiritBoard.nameAndArt.name} />
    </div>
  </div>
  <div class="field has-addons">
    <div class="buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0">
      <label class="label mr-2" for="starlight-board-button">Board Type:</label>
      <button
        class:is-light={spiritBoard.nameAndArt.starlight}
        class="button is-success is-small button-hold mb-0"
        on:click={setType(false, spiritBoard)}>Regular</button>
      <button
        class:is-light={!spiritBoard.nameAndArt.starlight}
        class="button is-info is-small button-hold mb-0"
        on:click={setType(true, spiritBoard)}>Starlight Style</button>
      <button
        class:is-light={!spiritBoard.nameAndArt.rumu}
        class="button is-info is-small button-hold mb-0"
        on:click={setTypeRumu(true, spiritBoard)}>Alternate</button>
    </div>
    <div
      class="control buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0 ml-1">
      <button
        class:is-light={spiritBoard.nameAndArt.flipboard === true}
        class="button is-success is-small mb-0"
        on:click={() => setTypeFlip(false, spiritBoard)}>Regular</button>
      <button
        class="button is-info is-small mb-0"
        class:is-light={spiritBoard.nameAndArt.flipboard !== true}
        on:click={() => setTypeFlip(true, spiritBoard)}>Flip</button>
    </div>
  </div>
  <!-- Spirit Art -->
  <ImageInput
    id="spiritArt"
    title="Spirit Art"
    includeScale
    includeInfo
    bind:imageURL={spiritBoard.nameAndArt.artPath}
    bind:imageScale={spiritBoard.nameAndArt.artScale}
    info="Use % or px, and art ratio up to 9x6" />
  {#if spiritBoard.nameAndArt.artPath}
    <div class="field is-flex is-align-items-center is-justify-content-flex-end is-small mb-1">
      <button
        class="button is-info is-small mr-2"
        title="Drag the art into place on the preview"
        on:click={() => handPlace({ kind: "spirit-art" })}>Manually Place</button>
      <label class="label is-small mb-0 mr-1" for="spiritArtX">x:</label>
      <div class="control">
        <input
          id="spiritArtX"
          class="input is-small art-offset"
          type="text"
          placeholder="0"
          bind:value={spiritBoard.nameAndArt.artX} />
      </div>
      <label class="label is-small mb-0 ml-2 mr-1" for="spiritArtY">y:</label>
      <div class="control">
        <input
          id="spiritArtY"
          class="input is-small art-offset"
          type="text"
          placeholder="0"
          bind:value={spiritBoard.nameAndArt.artY} />
      </div>
    </div>
  {/if}
  <!-- Artist Credits -->
  <div class="field has-addons is-horizontal is-justify-content-left">
    <div class="field-label is-small">
      <label class="label" for="spiritArtistCreditInput">Artist Credit(s): </label>
    </div>
    <div class="control">
      <input
        id="spiritArtistCreditInput"
        class="input is-small"
        type="text"
        placeholder="Artist credits appear in bottom left of Spirit Board"
        bind:value={spiritBoard.nameAndArt.artistCredit} />
    </div>
  </div>
  <!-- Banner art: one image for the name and both tracks, then three options
       for tracks that need more than that. -->
  <ImageInput
    id="spiritBanner"
    title={tracksHaveOwnArt ? "Banner Art (Name)" : "Banner Art (Name & Tracks)"}
    examples={banners}
    exampleDescription="Pre-Made Banners"
    includeScale
    scaleLabel="Name Vertical Scale:"
    bind:imageURL={spiritBoard.nameAndArt.bannerPath}
    bind:imageScale={spiritBoard.nameAndArt.bannerScale} />
  <div class="field has-addons is-horizontal is-justify-content-left">
    <div class="field-label is-small">
      <label class="label" for="spiritBanner-tracks-scale">Tracks Vertical Scale:</label>
    </div>
    <div class="control">
      <input
        id="spiritBanner-tracks-scale"
        class="input is-small"
        type="text"
        placeholder="%"
        disabled={tracksHaveOwnArt}
        title={tracksHaveOwnArt ? "The tracks have their own banner art below" : null}
        bind:value={spiritBoard.nameAndArt.unifiedBannerScale} />
    </div>
  </div>
  <div class="label is-small mb-1">More track banner options (one at a time):</div>
  <div class="buttons mb-1">
    {#each TRACK_BANNER_OPTIONS as [option, label]}
      <button
        class="button is-info is-small mb-0"
        class:is-light={trackBannerMode !== option}
        aria-expanded={shownMenu === option}
        title={trackBannerMode === option ? "In use" : "Use this for the tracks"}
        on:click={() => clickTrackBannerOption(option)}
        >{label} {shownMenu === option ? "▾" : "▸"}</button>
    {/each}
  </div>
  {#if shownMenu}
    <div class="track-banner-option">
      {#if shownMenu === "path"}
        <TrackBannerLinks bind:spiritBoard {focusPreview} {previewRenders} />
      {:else if shownMenu === "perTrack"}
        <ImageInput
          id="energyBanner"
          title="Energy Track Banner"
          includeScale
          examples={banners}
          exampleDescription="Pre-Made Banners"
          bind:imageURL={spiritBoard.nameAndArt.energyBannerPath}
          bind:imageScale={spiritBoard.nameAndArt.energyBannerScale} />
        <ImageInput
          id="playsBanner"
          title="Plays Track Banner"
          includeScale
          examples={banners}
          exampleDescription="Pre-Made Banners"
          bind:imageURL={spiritBoard.nameAndArt.playsBannerPath}
          bind:imageScale={spiritBoard.nameAndArt.playsBannerScale} />
      {:else}
        <p class="help mt-0 mb-1">
          One image laid over both tracks at once, for art drawn to fit a particular layout.
        </p>
        <ImageInput
          id="combinedBanner"
          title="Combined Track Banner"
          includeScale
          bind:imageURL={spiritBoard.nameAndArt.combinedBannerPath}
          bind:imageScale={spiritBoard.nameAndArt.combinedBannerScaleV} />
      {/if}
      <button class="button is-small is-light" on:click={() => useTrackBannerOption("")}
        >Go back to one banner for the name and tracks</button>
    </div>
  {/if}
</Section>

<style>
  .art-offset {
    width: 70px;
  }

  .track-banner-option {
    margin-bottom: 0.75rem;
    padding: 0.5rem 0.75rem;
    border-left: 3px solid #3e8ed0;
  }
</style>
