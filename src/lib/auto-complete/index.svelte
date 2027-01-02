<script>
  // A text field that offers completions as you type.
  //
  // What is offered, and where in the text, is decided by a completion source
  // (see ./sources.js). There are three:
  //   - icons in free text, started by "{"            (the default)
  //   - one value for the whole field, a growth action (showListImmediately)
  //   - anything else, passed in as `source`           (presence track nodes)
  //
  // This component is only the field, the list, the keyboard and the help
  // panel. It keeps no record of what was typed: every event asks the source
  // again, from the text and the caret as they are.
  import { tick } from "svelte";
  import * as Lib from "../../routes/lib";
  import { iconSource, fieldSource, isExactMatch, applyItem } from "./sources";

  export let elementType;
  export let placeholder = "";
  export let validAutoCompleteValues = [];
  export let endCharacters = ["}", " "];
  export let startCharacter = "{";
  export let value;
  export let id;
  export let classNames = "";
  /** The field holds one value from the list, offered as soon as it is focused. */
  export let showListImmediately = false;
  /** Select everything on focus, as an input does, in a textarea too. */
  export let selectAnyway = false;
  /** Run when the field loses focus. Left out, the preview is updated if the text changed. */
  export let additionalOnBlurFunction = undefined;
  export let nextField = "";
  export let nextFieldDefault = "";
  /** A completion source of your own, in place of the two built in. */
  export let source = undefined;

  $: completionSource =
    source ??
    (showListImmediately
      ? fieldSource(validAutoCompleteValues)
      : iconSource(validAutoCompleteValues, { startCharacter, endCharacters }));

  let field;
  // The list or the help panel, whichever is showing.
  let panel;
  let isFocused = false;
  let justFocused = false;
  let valueAtFocus = "";

  // The list. `replaces` is the part of the text an accepted item goes in for.
  let items = [];
  let replaces = { start: 0, end: 0 };
  let activeItem = -1;
  // Syntax help for the function the caret is inside.
  let help = [];
  let isHelpDismissed = false;

  $: isListOpen = isFocused && items.length > 0;
  $: isHelpOpen = isFocused && !isListOpen && help.length > 0 && !isHelpDismissed;

  function closeList() {
    items = [];
    activeItem = -1;
  }

  /**
   * Ask the source what fits at the caret.
   * - typing: the text just changed, so the list may open.
   * - force: the user asked for the list.
   * Otherwise the caret only moved: an open list follows it or closes, and a
   * closed one stays closed.
   */
  function refresh({ typing = false, force = false } = {}) {
    const wasOpen = items.length > 0;
    const found = completionSource(field.value, field.selectionEnd, { force });
    help = found?.help ?? [];
    if (!found || !(typing || force || wasOpen)) {
      closeList();
      return;
    }
    // Nothing is preselected when the text already is a complete value, or
    // when nothing was typed and the list was not asked for. Enter and Tab
    // then do what they always do, and never change a value in passing.
    const isExact = isExactMatch(found.items, found.query);
    if (isExact && found.items.length === 1) {
      closeList();
      return;
    }
    items = found.items;
    replaces = { start: found.start, end: found.end };
    activeItem = items.length && !isExact && (found.query || found.trigger) && typing ? 0 : -1;
    scrollToActiveItem();
  }

  function handleFocus(event) {
    isFocused = true;
    isHelpDismissed = false;
    valueAtFocus = event.target.value;
    // select all for 'input' type fields
    if (event.target.tagName === "INPUT" || selectAnyway) {
      event.target.select();
    }
    justFocused = true;
    closeList();
    refresh({ force: showListImmediately });
  }

  function handleInput() {
    isHelpDismissed = false;
    refresh({ typing: true });
  }

  // The caret moved without the text changing.
  function handleCaretMove() {
    refresh();
  }

  function handleKeyUp(event) {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      handleCaretMove();
    }
  }

  function handleKeyDown(event) {
    if (isListOpen) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        // Stops the caret from jumping to the start or end of the text
        event.preventDefault();
        moveActiveItem(event.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if ((event.key === "Enter" || event.key === "Tab") && activeItem > -1) {
        // Stops the key from also moving on to the next field
        event.preventDefault();
        accept(items[activeItem]);
        return;
      }
      if (event.key === "Escape") {
        closeList();
        return;
      }
    } else if (event.key === "Escape") {
      isHelpDismissed = true;
    } else if (event.key === "ArrowDown" && event.target.tagName === "INPUT") {
      // Ask for the list. Not in a textarea, where the key moves between lines.
      refresh({ force: true });
      if (items.length) {
        event.preventDefault();
        activeItem = 0;
      }
      return;
    }
    if (event.key === "Enter") {
      closeList();
      Lib.nextNode(event);
    }
  }

  function moveActiveItem(step) {
    if (activeItem === -1) {
      activeItem = step > 0 ? 0 : items.length - 1;
    } else {
      // Wraps around at both ends of the list
      activeItem = (activeItem + step + items.length) % items.length;
    }
    scrollToActiveItem();
  }

  async function scrollToActiveItem() {
    await tick();
    const item = isListOpen ? panel?.children[activeItem] : null;
    if (item) {
      // Puts the middle of the item in the middle of the list
      panel.scrollTop = item.offsetTop - panel.clientHeight / 2 + item.clientHeight / 2;
    }
  }

  async function accept(item) {
    const result = applyItem(field.value, replaces, item);
    value = result.text;
    closeList();
    // The caret goes where the item wants it once the new text is in the field.
    // Without this it lands at the end.
    await tick();
    field.focus();
    field.setSelectionRange(result.caret, result.caret);
    isHelpDismissed = false;
    refresh();
  }

  // Picking with the mouse happens on mousedown, and its default is prevented,
  // so that the field never loses focus (which would close the list first).
  function handleItemMouseDown(event, item) {
    event.preventDefault();
    accept(item);
  }

  function handleBlur(event) {
    isFocused = false;
    closeList();
    if (additionalOnBlurFunction) {
      additionalOnBlurFunction();
    } else if (valueAtFocus !== event.target.value) {
      // Nothing else was asked for: show the change in the preview
      document.getElementById("updateButton")?.click();
    }
    valueAtFocus = event.target.value;
  }

  function handleInputMouseDown(event) {
    // If already focused, cancel the pending "keep selection" so cursor can be placed freely
    if (document.activeElement === event.target) {
      justFocused = false;
    }
  }

  function handleMouseUp(event) {
    if (justFocused) {
      justFocused = false;
      event.preventDefault(); // preserve the select-all; browser would otherwise place cursor at click position
      return;
    }
    handleCaretMove();
  }

  // "name(x) : what it does" has its first part in bold.
  function splitHelpLine(line) {
    const at = line.indexOf(" : ");
    return at === -1 ? ["", line] : [line.slice(0, at), line.slice(at)];
  }
</script>

<div class="control autocomplete">
  {#if elementType === "input"}
    <input
      {id}
      bind:this={field}
      class={`input ${classNames}`}
      type="text"
      {placeholder}
      autocomplete="off"
      data-next-field={nextField}
      data-next-field-default={nextFieldDefault}
      on:input={handleInput}
      on:focus={handleFocus}
      on:blur={handleBlur}
      on:keydown={handleKeyDown}
      on:keyup={handleKeyUp}
      on:mousedown={handleInputMouseDown}
      on:mouseup={handleMouseUp}
      bind:value />
  {:else if elementType === "textarea"}
    <textarea
      {id}
      bind:this={field}
      class={`textarea ${classNames}`}
      {placeholder}
      autocomplete="off"
      data-next-field={nextField}
      data-next-field-default={nextFieldDefault}
      on:input={handleInput}
      on:focus={handleFocus}
      on:blur={handleBlur}
      on:keydown={handleKeyDown}
      on:keyup={handleKeyUp}
      on:mousedown={handleInputMouseDown}
      on:mouseup={handleMouseUp}
      bind:value />
  {/if}
  {#if isListOpen}
    <div id={`${id}AutoCompleteList`} class="autocomplete-items" role="listbox" bind:this={panel}>
      {#each items as item, j}
        <div
          role="option"
          tabindex="-1"
          aria-selected={activeItem === j}
          class:autocomplete-active={activeItem === j}
          on:mousedown={(event) => handleItemMouseDown(event, item)}>
          {activeItem === j ? "> " : ""}{item.label.slice(0, item.matchStart)}<strong
            >{item.label.slice(item.matchStart, item.matchStart + item.matchLength)}</strong
          >{item.label.slice(item.matchStart + item.matchLength)}
          {#if item.note}<span class="autocomplete-note">{item.note}</span>{/if}
        </div>
      {/each}
    </div>
  {:else if isHelpOpen}
    <div id={`${id}AutoCompleteList`} class="detail autocomplete-items" bind:this={panel}>
      {#each help as line}
        <div><strong>{splitHelpLine(line)[0]}</strong>{splitHelpLine(line)[1]}</div>
      {/each}
    </div>
  {/if}
</div>
