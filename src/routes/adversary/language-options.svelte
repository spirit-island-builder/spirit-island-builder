<script>
  export let adversary;
  import Section from "$lib/section.svelte";
  import LanguageButtons from "$lib/language-buttons.svelte";

  function setLanguage(language, adv) {
    adv.language = language;
    adversary = adv;
    document.getElementById("updateButton").click();
  }
</script>

<Section title={`Language & Options`} bind:isVisible={adversary.languageOptions.isVisible}>
  <!-- Overwriting Headings -->
  <label class="label mb-0" for="adversaryPreview">Translation Support Features</label>
  <!-- Languages -->
  <LanguageButtons
    current={adversary.language}
    on:select={(event) => setLanguage(event.detail, adversary)} />
</Section>
