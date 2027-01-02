<script>
  export let powerCards;
  import Section from "$lib/section.svelte";
  import LanguageButtons from "$lib/language-buttons.svelte";

  function setLanguage(language, cards) {
    cards.language = language;
    powerCards = cards;
    document.getElementById("updateButton").click();
  }
</script>

<Section title={`Language`} bind:isVisible={powerCards.languageOptions.isVisible}>
  <!-- Overwriting Headings -->
  <label class="label mb-0" for="spiritNameInput">Translation Support Features</label>
  <!-- Languages -->
  <LanguageButtons
    current={powerCards.language}
    exclude={["ja"]}
    on:select={(event) => setLanguage(event.detail, powerCards)} />
</Section>
