<script>
  import * as Lib from "../lib";
  import AutoComplete from "$lib/auto-complete/index.svelte";
  import { growthValuesSorted } from "$lib/auto-complete/autoCompleteValues";
  import Section from "$lib/section.svelte";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import GrowthWidths from "./growth-widths.svelte";
  import { cellWidthsStatus } from "./growth-widths";
  import { reorderRow, reorderEnd, moveItem } from "$lib/reorder";
  import ReorderArrows from "$lib/reorder/arrows.svelte";

  function useGrowthSets() {
    spiritBoard.growth.useGrowthSets = true;
  }

  // function easyReport() {
  //   console.log("it ran");
  // }

  function removeAllGrowthSets() {
    // "Turns off" Growth Sets, collapsing all growth groups into the first Set
    spiritBoard.growth.useGrowthSets = false;
    spiritBoard.growth.directions = "";
    let firstSet = spiritBoard.growth.growthSets[0];
    for (let i = 1; i < spiritBoard.growth.growthSets.length; i++) {
      while (spiritBoard.growth.growthSets[i].growthGroups.length > 0) {
        firstSet.growthGroups.push(spiritBoard.growth.growthSets[i].growthGroups.shift());
        firstSet.growthGroups[firstSet.growthGroups.length - 1].id =
          firstSet.growthGroups.length - 1;
      }
      spiritBoard = spiritBoard;
    }
    while (spiritBoard.growth.growthSets.length > 1) {
      spiritBoard.growth.growthSets.pop();
    }
  }

  function addGrowthSet() {
    spiritBoard = Lib.addGrowthSet(spiritBoard);
    addGrowthGroup(spiritBoard.growth.growthSets.length - 1);
  }

  function addGrowthGroup(setIndex) {
    spiritBoard = Lib.addGrowthGroup(spiritBoard, setIndex);
    addGrowthAction(setIndex, spiritBoard.growth.growthSets[setIndex].growthGroups.length - 1);
  }

  function addGrowthAction(setIndex, groupIndex) {
    spiritBoard = Lib.addGrowthAction(spiritBoard, setIndex, groupIndex);
  }

  // A remove button is easy to hit by accident with a finger, so on a touch
  // screen removing asks first.
  function okToRemove(what) {
    if (!window.matchMedia("(pointer: coarse)").matches) return true;
    return window.confirm(`Are you sure? Removing ${what}`);
  }

  function removeGrowthAction(setIndex, groupIndex, actionIndex) {
    const { effect } =
      spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].growthActions[actionIndex];
    // An empty action has nothing to lose.
    if (effect && !okToRemove(`"${effect}"`)) return;
    spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].growthActions.splice(
      actionIndex,
      1
    );
    spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].growthActions.forEach(
      (growthAction, i) => {
        growthAction.id = i;
      }
    );
    spiritBoard = spiritBoard;
  }

  function removeGrowthGroup(setIndex, groupIndex) {
    if (!okToRemove(`Group ${groupIndex + 1}`)) return;
    spiritBoard.growth.growthSets[setIndex].growthGroups.splice(groupIndex, 1);
    spiritBoard.growth.growthSets[setIndex].growthGroups.forEach((growthGroup, i) => {
      growthGroup.id = i;
    });
    spiritBoard = spiritBoard;
  }

  function removeGrowthSet(setIndex) {
    if (!okToRemove(`Set ${setIndex + 1}`)) return;
    spiritBoard.growth.growthSets.splice(setIndex, 1);
    spiritBoard.growth.growthSets.forEach((growthSet, i) => {
      growthSet.id = i;
    });
    spiritBoard = spiritBoard;
  }

  function setCost(setIndex, groupIndex) {
    spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasCost =
      !spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasCost;

    let focusId = "set" + setIndex + "group" + groupIndex + "cost";
    //Set the focus to the Growth Group Cost if it is visible.
    if (spiritBoard.growth.isVisible) {
      if (spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasCost) {
        setTimeout(() => {
          document.getElementById(focusId).focus();
        }, 100);
      }
    }
  }

  function setTint(setIndex, groupIndex) {
    spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTint =
      !spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTint;

    let focusId = "set" + setIndex + "group" + groupIndex + "tint";
    //Set the focus to the Growth Group Cost if it is visible.
    if (spiritBoard.growth.isVisible) {
      if (spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTint) {
        setTimeout(() => {
          document.getElementById(focusId).focus();
        }, 100);
      }
    }
  }

  function setTitle(setIndex, groupIndex) {
    spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTitle =
      !spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTitle;

    let focusId = "set" + setIndex + "group" + groupIndex + "title";
    //Set the focus to the Growth Group Cost if it is visible.
    if (spiritBoard.growth.isVisible) {
      if (spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].hasTitle) {
        setTimeout(() => {
          document.getElementById(focusId).focus();
        }, 100);
      }
    }
  }

  function updateGrowthActionLocal(setIndex, groupIndex, actionIndex) {
    let newGrowthActionText =
      spiritBoard.growth.growthSets[setIndex].growthGroups[groupIndex].growthActions[actionIndex]
        .effect;
    let templateGrowthID = "s" + setIndex + "g" + groupIndex + "a" + actionIndex;
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    console.log("Rewriting Growth Node ID: " + templateGrowthID);

    // This edit unlocked the hand-set widths: show the board without them.
    if (
      cellWidthsStatus(spiritBoard) === "unlocked" &&
      previewFrame.document.querySelector("growth[cell-widths]")
    ) {
      document.getElementById("updateButton").click();
      return;
    }

    // Check growth height
    let growthPanel = previewFrame.document.getElementsByTagName("growth")[0];
    let growthHeight = growthPanel.offsetHeight;

    // Try to write a new node

    let growthActionTest = "";
    try {
      growthActionTest = previewFrame.writeGrowthAction(newGrowthActionText);
    } catch (err) {
      growthActionTest = previewFrame.writeGrowthAction("custom(error! check syntax)");
      console.log("Malformed growth option, try again");
    }
    growthActionTest = previewFrame.replaceIcon(growthActionTest);

    // Create dummy node with new content
    const placeholder = document.createElement("div");
    placeholder.innerHTML = growthActionTest;
    const newNode = placeholder.firstElementChild;

    // Transfer new node into preview
    let findGrowth = previewFrame.document.getElementById(templateGrowthID);
    findGrowth.innerHTML = newNode.innerHTML;

    // A presence-track()'s banner is centered from measurements, which only
    // happen at the end of a full render — re-center after swapping a cell in.
    previewFrame.addGrowthTrackBanners(previewFrame.document.querySelectorAll("board")[0]);

    // If new growth panel is larger, re-run
    let newGrowthHeight = growthPanel.offsetHeight;
    if (newGrowthHeight > growthHeight) {
      console.log('Recommend Re-running the whole board (click "Update Preview")');
      document.getElementById("updateButton").classList.add("is-flashy");
    }
  }

  function nextNode(event) {
    console.log("nextnodeingrowth");
    Lib.nextNode(event);
  }

  // Reordering, see $lib/reorder. An action's position is { set, group, index },
  // a group's is { set, index }.
  const actionsAt = ({ set, group }) =>
    spiritBoard.growth.growthSets[set].growthGroups[group].growthActions;
  const groupsAt = ({ set }) => spiritBoard.growth.growthSets[set].growthGroups;

  function afterMove(changed) {
    if (!changed) return;
    spiritBoard = spiritBoard;
    renderPreview();
  }

  function moveAction(from, to, after) {
    afterMove(moveItem(actionsAt(from), from.index, actionsAt(to), to.index + (after ? 1 : 0)));
  }

  function moveGroup(from, to, after) {
    afterMove(moveItem(groupsAt(from), from.index, groupsAt(to), to.index + (after ? 1 : 0)));
  }

  // Where an arrow takes an action: one place along in its group, or from the
  // edge of the group into the neighbouring group (of the next set, if need
  // be). Null at either end of the board.
  function actionStep(growthSets, from, step) {
    const index = from.index + step;
    if (index >= 0 && index < growthSets[from.set].growthGroups[from.group].growthActions.length) {
      return { to: { ...from, index }, after: step > 0 };
    }
    const groups = growthSets.flatMap((growthSet, set) =>
      growthSet.growthGroups.map((growthGroup, group) => ({ set, group, growthGroup }))
    );
    const here = groups.findIndex((g) => g.set === from.set && g.group === from.group);
    const next = groups[here + step];
    if (!next) return null;
    const { set, group, growthGroup } = next;
    return {
      to: { set, group, index: step > 0 ? 0 : growthGroup.growthActions.length },
      after: false,
    };
  }

  // The same for a group: along in its set, then into the neighbouring set.
  function groupStep(growthSets, from, step) {
    const index = from.index + step;
    if (index >= 0 && index < growthSets[from.set].growthGroups.length) {
      return { to: { ...from, index }, after: step > 0 };
    }
    const set = from.set + step;
    if (!growthSets[set]) return null;
    return {
      to: { set, index: step > 0 ? 0 : growthSets[set].growthGroups.length },
      after: false,
    };
  }

  function stepAction(from, step) {
    const target = actionStep(spiritBoard.growth.growthSets, from, step);
    if (target) moveAction(from, target.to, target.after);
  }

  function stepGroup(from, step) {
    const target = groupStep(spiritBoard.growth.growthSets, from, step);
    if (target) moveGroup(from, target.to, target.after);
  }

  function switchLeft(growthGroup) {
    growthGroup.hasTitleLeft = !growthGroup.hasTitleLeft;
    console.log(growthGroup);
    spiritBoard = spiritBoard;
  }

  function hideGrowthTexts() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let growthPanel = previewFrame.document.getElementsByTagName("growth")[0];
    growthPanel.classList.add("hide-text");
  }

  function toggleNewRow(growthGroup) {
    growthGroup.newRow = !growthGroup.newRow;
    spiritBoard = spiritBoard;
  }

  export let spiritBoard;
  /** Passed on to the growth widths session, see growth-widths.svelte. */
  export let focusPreview = () => null;
  export let renderPreview = async () => {};
  export let previewRenders = 0;

  // The renderer refuses widths that don't match the rows it laid out.
  let widthsRefused = false;
  function checkWidthsRefused() {
    if (typeof document === "undefined") return;
    const preview = document.getElementById("preview-iframe")?.contentDocument;
    widthsRefused = Boolean(preview?.querySelector("growth[cell-widths-ignored]"));
  }
  $: previewRenders, checkWidthsRefused();

  $: savedStatus = cellWidthsStatus(spiritBoard);
  $: widthsStatus = savedStatus === "locked" && widthsRefused ? "unlocked" : savedStatus;

  // Point at the button that brings the preview up to date. Until the user
  // clicks OK on the message, undoing the change brings the widths back.
  let lastWidthsStatus = null;
  function announceUnlock(status) {
    if (lastWidthsStatus === "locked" && status === "unlocked") {
      if (!widthsRefused) document.getElementById("updateButton")?.classList.add("is-flashy");
    }
    lastWidthsStatus = status;
  }
  $: announceUnlock(widthsStatus);

  function discardWidths() {
    spiritBoard.growth.cellWidths = null;
    spiritBoard = spiritBoard;
    renderPreview();
  }
</script>

<Section title="Growth" bind:isVisible={spiritBoard.growth.isVisible}>
  <div class="mb-1 p-1 note">
    <InstructionsLink anchor="growth" />
  </div>
  {#if !spiritBoard.growth.useGrowthSets}
    <div class="control is-flex is-justify-content-space-between">
      <label class="label is-unselectable mr-1 mt-1 is-small" for="growthDirections"
        >Directions:
      </label>
      <input
        id="growthDirections"
        class="input is-small"
        type="text"
        placeholder="Growth Directions (ie. &quot;Pick Two&quot;)"
        data-next-field="growthSet0Group0Action0"
        on:keydown={nextNode}
        bind:value={spiritBoard.growth.directions} />
    </div>
  {/if}
  {#if !spiritBoard.growth.useGrowthSets}
    <div class="control">
      <button class="button is-primary is-light is-small row-button" on:click={useGrowthSets}
        >Use Growth Sets</button>
    </div>
  {:else}
    <div class="control">
      <button class="button is-danger is-light is-small row-button" on:click={removeAllGrowthSets}
        >Stop Using Growth Sets</button>
    </div>
  {/if}
  {#each spiritBoard.growth.growthSets as growthSet, i (growthSet.id)}
    <div class="growth-set">
      {#if spiritBoard.growth.useGrowthSets}
        <div class="growth-set-title">
          <div />
          <div class="label is-unselectable">Set {i + 1}</div>
          <button class="button growth-set-button" on:click={removeGrowthSet(i)}>&#10006;</button>
        </div>
      {/if}
      <div class="growth-set-info">
        {#if spiritBoard.growth.useGrowthSets}
          <div class="control is-flex is-justify-content-space-between">
            <label class="label is-unselectable mr-1 mt-1 is-small" for={`growthSetChoice${i}`}
              >Set Directions:
            </label>
            <input
              id={`growthSetChoice${i}`}
              class="input is-small"
              style="width:70%;"
              type="text"
              placeholder="Growth Set Choice ie. (PICK ONE OF)"
              data-next-field="growthSet{i}Group0Action0"
              on:keydown={nextNode}
              bind:value={growthSet.choiceText} />
          </div>
        {/if}
        {#each growthSet.growthGroups as growthGroup, j (growthGroup.id)}
          <div
            class="growth-group"
            use:reorderRow={{
              kind: "growth-group",
              position: { set: i, index: j },
              onMove: moveGroup,
            }}>
            <div class="growth-group-title">
              <div class="growth-group-handle" data-reorder-handle />
              <ReorderArrows
                stacked
                canUp={Boolean(groupStep(spiritBoard.growth.growthSets, { set: i, index: j }, -1))}
                canDown={Boolean(groupStep(spiritBoard.growth.growthSets, { set: i, index: j }, 1))}
                on:up={() => stepGroup({ set: i, index: j }, -1)}
                on:down={() => stepGroup({ set: i, index: j }, 1)} />
              <div class="label is-unselectable">Group {j + 1}</div>
              <button class="button growth-group-button" on:click={removeGrowthGroup(i, j)}
                >&#10006;</button>
            </div>
            <div class="growth-group-info">
              <div>
                {#if !growthGroup.hasCost}
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setCost(i, j)}>Add Cost</button>
                {/if}
                {#if !growthGroup.hasTint}
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setTint(i, j)}>Color Tint</button>
                {/if}
                {#if !growthGroup.hasTitle}
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setTitle(i, j)}>Add Title</button>
                {/if}
                <button
                  class:is-light={growthGroup.newRow !== true}
                  class="button is-warning is-light is-small row-button"
                  on:click={toggleNewRow(growthGroup)}>Start New Growth Row</button>
              </div>
              {#if growthGroup.hasCost}
                <div class="growth-action-container">
                  <div class="field-label  is-small is-unselectable">Cost</div>
                  <div class="control">
                    <input
                      id={`set${i}group${j}cost`}
                      class="input  is-small"
                      type="text"
                      placeholder="Try &quot;2&quot; or &quot;3,dahan&quot;"
                      data-next-field="set{i}group{j}tint"
                      data-next-field-default="growthSet{i}Group{j}Action0"
                      on:keydown={nextNode}
                      bind:value={growthGroup.cost} />
                  </div>
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setCost(i, j)}>Remove</button>
                </div>
              {/if}
              {#if growthGroup.hasTint}
                <div class="growth-action-container">
                  <div class="field-label  is-small is-unselectable">Tint</div>
                  <div class="control">
                    <input
                      id={`set${i}group${j}tint`}
                      class="input  is-small"
                      type="text"
                      placeholder="Try &quot;blue&quot; or &quot;#ff0058&quot;"
                      data-next-field="set{i}group{j}title"
                      data-next-field-default="growthSet{i}Group{j}Action0"
                      on:keydown={nextNode}
                      bind:value={growthGroup.tint} />
                  </div>
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setTint(i, j)}>Remove</button>
                </div>
              {/if}
              {#if growthGroup.hasTitle}
                <div class="growth-action-container">
                  <div class="field-label is-small is-unselectable">Title</div>
                  <div class="control">
                    <input
                      id={`set${i}group${j}title`}
                      class="input  is-small"
                      type="text"
                      placeholder="Try &quot;Max 1/Game&quot;"
                      data-next-field="growthSet{i}Group{j}Action0"
                      on:keydown={nextNode}
                      bind:value={growthGroup.title} />
                  </div>
                  {#if !growthGroup.hasTitleLeft}
                    <button
                      class="button is-warning is-light is-small row-button"
                      on:click={switchLeft(growthGroup)}>Left</button>
                  {:else}
                    <button
                      class="button is-warning is-small row-button"
                      on:click={switchLeft(growthGroup)}>Left</button>
                  {/if}
                  <button
                    class="button is-warning is-light is-small row-button"
                    on:click={setTitle(i, j)}>Remove</button>
                </div>
              {/if}
              {#each growthGroup.growthActions as growthAction, k (growthAction.id)}
                <div
                  class="growth-action-container"
                  use:reorderRow={{
                    kind: "growth-action",
                    position: { set: i, group: j, index: k },
                    onMove: moveAction,
                  }}>
                  <div class="growth-action-handle" data-reorder-handle />
                  <ReorderArrows
                    canUp={Boolean(
                      actionStep(spiritBoard.growth.growthSets, { set: i, group: j, index: k }, -1)
                    )}
                    canDown={Boolean(
                      actionStep(spiritBoard.growth.growthSets, { set: i, group: j, index: k }, 1)
                    )}
                    on:up={() => stepAction({ set: i, group: j, index: k }, -1)}
                    on:down={() => stepAction({ set: i, group: j, index: k }, 1)} />
                  <div class="control" style="width:100%;">
                    <AutoComplete
                      id={`growthSet${i}Group${j}Action${k}`}
                      elementType="input"
                      classNames="is-small"
                      placeholder="Growth Action"
                      nextField="growthSet{i}Group{j}Action{k + 1}"
                      nextFieldDefault="growthSet{i}Group{j}AddAction"
                      showListImmediately={true}
                      validAutoCompleteValues={growthValuesSorted}
                      additionalOnBlurFunction={() => updateGrowthActionLocal(i, j, k)}
                      bind:value={growthAction.effect} />
                  </div>
                  <!-- <button
                    class="button is-warning is-light is-small row-button"
                    on:click={updateGrowthActionLocal(i, j, k)}
                    on:dragover={(event) => event.preventDefault()}>&#x21bb;</button> -->
                  <button
                    class="button is-light is-small row-button"
                    on:click={removeGrowthAction(i, j, k)}>Remove</button>
                </div>
              {/each}
              <div
                class="control"
                use:reorderEnd={{
                  kind: "growth-action",
                  position: { set: i, group: j, index: growthGroup.growthActions.length },
                  onMove: moveAction,
                }}>
                <button
                  id={`growthSet${i}Group${j}AddAction`}
                  class="button is-primary is-light is-small row-button"
                  on:click={addGrowthAction(i, j)}>Add Growth Action</button>
              </div>
            </div>
          </div>
        {/each}
        <div class="field">
          <div
            class="control"
            use:reorderEnd={{
              kind: "growth-group",
              position: { set: i, index: growthSet.growthGroups.length },
              onMove: moveGroup,
            }}>
            <button
              class="button is-primary is-light is-small row-button"
              on:click={addGrowthGroup(i)}>Add Growth Group</button>
          </div>
        </div>
      </div>
    </div>
  {/each}
  {#if spiritBoard.growth.useGrowthSets}
    <div class="field">
      <div class="control">
        <button class="button is-primary is-light is-small row-button" on:click={addGrowthSet}
          >Add Growth Set</button>
      </div>
    </div>
  {/if}
  <label class="label mt-2 mb-0" for="hideGrowthTextButton">Special Options</label>
  <GrowthWidths
    bind:spiritBoard
    status={widthsStatus}
    {focusPreview}
    {renderPreview}
    {previewRenders} />
  <div class="control">
    <button class="button is-warning is-light is-small row-button" on:click={hideGrowthTexts}
      >Hide Growth Texts</button>
  </div>
</Section>

<!-- Outside the section: the language can reset the widths with Growth closed. -->
{#if widthsStatus === "unlocked"}
  <div class="widths-reset" id="growthWidthsReset" role="alert">
    <span>Growth options changed. Growth widths reset to default.</span>
    <button class="button is-small is-info" on:click={discardWidths}>OK</button>
  </div>
{/if}

<style>
  .widths-reset {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100vw - 20px);
    padding: 12px 16px;
    border-left: 5px solid #ffb020;
    border-radius: 6px;
    background: #fff;
    color: #363636;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
  }

  :global([data-theme="dark"]) .widths-reset {
    background: #1f1f1f;
    color: #e6e6e6;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14), 0 4px 18px rgba(0, 0, 0, 0.7);
  }
</style>
