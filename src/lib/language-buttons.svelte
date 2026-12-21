<script>
  import { createEventDispatcher } from "svelte";
  import { languages } from "$lib/languages";

  // The code of the language in use; its button is drawn solid.
  export let current;
  // Codes this tab's renderer has no text for, so no button is offered.
  export let exclude = [];

  const dispatch = createEventDispatcher();

  $: shown = languages.filter((language) => !exclude.includes(language.code));
</script>

<div class="buttons has-addons mb-0">
  {#each shown as language (language.code)}
    <button
      class="button is-small is-success"
      class:is-light={current !== language.code}
      on:click={() => dispatch("select", language.code)}>{language.name}</button>
  {/each}
</div>
