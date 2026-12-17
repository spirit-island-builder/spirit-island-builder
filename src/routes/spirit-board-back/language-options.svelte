<script>
  import Section from "$lib/section.svelte";
  import LanguageButtons from "$lib/language-buttons.svelte";
  export let spiritBoardBack;

  function setLanguage(language, back) {
    back.language = language;
    spiritBoardBack = back;
    document.getElementById("updateButton").click();
  }
</script>

<Section
  title="Language and Accessibility"
  bind:isVisible={spiritBoardBack.languageOptions.isVisible}>
  <!-- Overwriting Headings -->
  <label class="label mb-0" for="spiritNameInput">Translation Support Features</label>
  <!-- Languages -->
  <LanguageButtons
    current={spiritBoardBack.language}
    exclude={["ko", "ja"]}
    on:select={(event) => setLanguage(event.detail, spiritBoardBack)} />
</Section>
