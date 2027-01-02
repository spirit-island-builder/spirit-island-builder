<script>
  import Section from "$lib/section.svelte";
  import LanguageButtons from "$lib/language-buttons.svelte";

  // exports allow for properties to be passed into this component. So the value of aspect can be set by whatever component is the parent of this one. See https://svelte.dev/tutorial/declaring-props
  export let aspect;

  function setLanguage(language, aspect) {
    aspect.languageOptions.language = language;
    aspect = aspect;
    document.getElementById("updateButton").click();
  }
</script>

<Section title="Language and Accessibility" bind:isVisible={aspect.languageOptions.isVisible}>
  <!-- Languages -->
  <label class="label mb-0" for="spiritNameInput">Translate Auto-Generated Text</label>
  <LanguageButtons
    current={aspect.languageOptions.language}
    on:select={(event) => setLanguage(event.detail, aspect)} />
</Section>

<style>
  div.content {
    font-size: 14px;
  }
</style>
