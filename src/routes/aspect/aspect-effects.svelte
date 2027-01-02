<script>
  import AutoComplete from "$lib/auto-complete/index.svelte";
  import { iconValuesSorted } from "$lib/auto-complete/autoCompleteValues";
  import { growthValuesSorted } from "$lib/auto-complete/autoCompleteValues";
  import Section from "$lib/section.svelte";
  import * as Lib from "../lib";
  import { reorderRow, reorderEnd, moveItem } from "$lib/reorder";
  import LoadButton from "$lib/load-button.svelte";

  async function loadInnatePowers(url, k) {
    if (await Lib.loadInnatePowersInto(aspect.aspectEffects[k].innatePowers.powers, url)) {
      aspect = aspect;
      document.getElementById("updateButton").click();
    }
  }

  export let aspect;

  function addSpecialRule(k) {
    aspect.aspectEffects[k] = Lib.addSpecialRule(aspect.aspectEffects[k]);
    aspect = aspect;
  }

  function removeSpecialRule(index, k) {
    aspect.aspectEffects[k] = Lib.removeSpecialRule(aspect.aspectEffects[k], index);
    aspect = aspect;
  }

  function setSpeedTextbox(powerSpeed, innatePower) {
    innatePower.speed = powerSpeed;
    aspect = aspect;
    document.getElementById("updateButton").click();
  }

  function setTargetTextbox(targetTitle, innatePower) {
    innatePower.targetTitle = targetTitle;
    aspect = aspect;
  }

  function removeLevel(powerIndex, levelIndex, k) {
    aspect.aspectEffects[k].innatePowers.powers[powerIndex].levels.splice(levelIndex, 1);
    aspect.aspectEffects[k].innatePowers.powers[powerIndex].levels.forEach((level, i) => {
      level.id = i;
    });
    aspect = aspect;
  }

  function addLevel(powerIndex, k) {
    aspect.aspectEffects[k] = Lib.addLevel(aspect.aspectEffects[k], powerIndex);
  }

  function addInnatePower(k) {
    aspect.aspectEffects[k] = Lib.addInnatePower(aspect.aspectEffects[k]);
  }

  function removeInnatePower(powerIndex, k) {
    aspect.aspectEffects[k].innatePowers.powers.splice(powerIndex, 1);
    aspect.aspectEffects[k].innatePowers.powers.forEach((power, i) => {
      power.id = i;
    });
    aspect = aspect;
  }

  function toggleHasGrowth(rule, k) {
    if (rule.hasGrowth) {
      rule.hasGrowth = false;
      rule.growthActions = [];
    } else {
      addGrowthAction(rule, k);
      rule.hasGrowth = true;
    }
    console.log(rule);
    aspect = aspect;
  }

  function addGrowthAction(rule, k, actionEffect = "") {
    // <!-- // aspectEffect k, rule i, growthAction g -->
    if (!rule.hasGrowth) {
      rule.growthActions = [];
      rule.hasGrowth = true;
    }
    let focusId = "part" + k + "specialRule" + rule.id + "growthAction" + rule.growthActions.length;
    rule.growthActions.push({
      id: rule.growthActions.length,
      effect: actionEffect,
    });
    //Set the focus to the Growth Action if it is visible.
    if (aspect.aspectEffects[k].isVisible) {
      setTimeout(() => {
        document.getElementById(focusId).focus();
      }, 100);
    }
    aspect = aspect;
  }

  function removeGrowthAction(rule, actionIndex) {
    rule.growthActions.splice(actionIndex, 1);
    rule.growthActions.forEach((growthAction, i) => {
      growthAction.id = i;
    });
    aspect = aspect;
  }

  function switchLong(powerIndex, levelIndex, k) {
    aspect.aspectEffects[k].innatePowers.powers[powerIndex].levels[levelIndex].isLong =
      !aspect.aspectEffects[k].innatePowers.powers[powerIndex].levels[levelIndex].isLong;
  }

  function selectNode(event) {
    // Select the field that was actually focused. Looking it up by id lands on
    // the first element with that id, which can be in another open part.
    event.target.select();
    setCurrentValue(event);
  }

  function nextNode(event) {
    Lib.nextNode(event);
  }

  function toggleProfile(k) {
    aspect.aspectEffects[k].profile = !aspect.aspectEffects[k].profile;
    aspect = aspect;
    document.getElementById("updateButton").click();
  }

  function toggleBonusNode(k) {
    aspect.aspectEffects[k].bonusNode.has = !aspect.aspectEffects[k].bonusNode.has;
    aspect = aspect;
  }
  let initialValue = "";
  function setCurrentValue(event) {
    initialValue = event.target.value;
    console.log("initialvalue=" + initialValue);
  }

  function detectUpdate(event) {
    const currentValue = event.target.value;
    console.log("we made it to detect update");
    if (initialValue !== currentValue) {
      console.log("Value has changed!");
      // Perform your desired actions here
      initialValue = currentValue; // Update the initial value
      document.getElementById("updateButton").click();
    }
  }

  function addReplacement(k) {
    let focusId = `replacesInput${k}-` + aspect.aspectEffects[k].replacements.length;
    aspect.aspectEffects[k].replacements.push({
      id: aspect.aspectEffects[k].replacements.length,
      aspectRelacement: "",
      rulesReplaced: "",
    });
    //Set the focus to the Special Rule if it is visible.
    if (aspect.aspectEffects[k].isVisible) {
      setTimeout(() => {
        document.getElementById(focusId).focus();
      }, 100);
    }
    aspect = aspect;
  }

  function removeReplacement(index, k) {
    aspect.aspectEffects[k].replacements.splice(index, 1);
    aspect.aspectEffects[k].replacements.forEach((replacement, i) => {
      replacement.id = i;
    });
    aspect = aspect;
  }

  function removeAspectPart(k) {
    if (window.confirm(`Are you sure? Removing Aspect Part ${k + 1}`)) {
      aspect.aspectEffects.splice(k, 1);
      aspect.aspectEffects.forEach((part, i) => {
        part.id = i;
      });
      aspect = aspect;
      document.getElementById("updateButton").click();
    }
  }

  // Dragging a level, see $lib/reorder. A level's position is
  // { part, power, index }; it can be dropped into any innate power of any part.
  function moveLevel(from, to, after) {
    const levelsAt = ({ part, power }) =>
      aspect.aspectEffects[part].innatePowers.powers[power].levels;
    if (!moveItem(levelsAt(from), from.index, levelsAt(to), to.index + (after ? 1 : 0))) return;
    aspect = aspect;
    document.getElementById("updateButton").click();
  }

  function moveThresholdLevel(i, to, from, k) {
    aspect.aspectEffects[k].innatePowers.powers[i].levels.splice(
      to,
      0,
      aspect.aspectEffects[k].innatePowers.powers[i].levels.splice(from, 1)[0]
    );
    aspect.aspectEffects[k].innatePowers.powers[i].levels.forEach((level, i) => {
      level.id = i;
    });
    aspect = aspect;
    document.getElementById("updateButton").click();
  }

  function addAspectPart() {
    // A new part starts in the same orientation as the part before it.
    const lastPart = aspect.aspectEffects[aspect.aspectEffects.length - 1];
    aspect.aspectEffects.push({
      id: aspect.aspectEffects.length,
      isVisible: false,
      profile: lastPart ? lastPart.profile : false,
      replacements: [
        {
          id: 0,
          aspectRelacement: "",
          rulesReplaced: "",
        },
      ],
      specialRules: {
        rules: [
          {
            id: 0,
            name: "",
            effect: "",
            hasGrowth: false,
            growthActions: [
              {
                id: 0,
                effect: "",
              },
            ],
          },
        ],
      },
      innatePowers: {
        powers: [],
      },
      bonusNode: {
        has: false,
        effect: "",
      },
    });

    aspect = aspect;
    document.getElementById("updateButton").click();
  }
</script>

{#each aspect.aspectEffects as aspectEffect, k (aspectEffect.id)}
  <Section
    title={aspectEffect.nameOverride
      ? aspectEffect.nameOverride
      : `${aspect.info.aspectName} (${k + 1} of ${aspect.aspectEffects.length})`}
    bind:isVisible={aspectEffect.isVisible}>
    <div class="field is-flex is-justify-content-space-between is-align-items-center mb-2">
      <div class="is-flex is-align-items-center">
        <label class="label mb-0 mr-2 is-unselectable" for={`part${k}FormatLandscape`}
          >Format:</label>
        <div class="buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0">
          <button
            id={`part${k}FormatLandscape`}
            class="button is-success is-small button-hold mb-0"
            class:is-light={aspectEffect.profile}
            on:click={() => aspectEffect.profile && toggleProfile(k)}>Landscape</button>
          <button
            id={`part${k}FormatPortrait`}
            class="button is-success is-small button-hold mb-0"
            class:is-light={!aspectEffect.profile}
            on:click={() => !aspectEffect.profile && toggleProfile(k)}>Portrait</button>
        </div>
      </div>
      <button class="button is-small is-success is-light" on:click={removeAspectPart(k)}
        >Remove Part {k + 1}</button>
    </div>
    <div class="field mb-3">
      <label class="label" for={`part${k}ReplacesInput0`}>Setup Replacements</label>
      {#each aspectEffect.replacements as replacement, i (replacement.id)}
        <div class="field is-flex is-small is-flex-direction-row mb-1">
          <div class="field is-flex is-small is-flex-direction-column mb-0" style="width:30%">
            <label
              class="label is-flex is-justify-content-space-between mb-0 is-small"
              for="part{k}ReplacesInput{i}"
              >Replacement #{i + 1}
            </label>
            <div class="field is-flex is-small mb-0">
              <div class="control" style="width:100%">
                <AutoComplete
                  id={`part${k}ReplacesInput${i}`}
                  elementType="input"
                  classNames="is-small"
                  placeholder="ie. Replaces Special Rule"
                  validAutoCompleteValues={iconValuesSorted}
                  nextField={`part${k}RulesReplacedInput${i}`}
                  bind:value={replacement.aspectRelacement} />
              </div>
            </div>
          </div>
          <div
            class="field is-flex is-small is-flex-direction-column is-justify-content-space-between mb-0"
            style="width:70%">
            <label
              class="label is-flex is-justify-content-space-between mb-0 is-small"
              for="part{k}RulesReplacedInput{i}"
              >Rule/Power Name
            </label>
            <div class="field is-flex is-small mb-0">
              <div class="control" style="width:100%">
                <AutoComplete
                  id={`part${k}RulesReplacedInput${i}`}
                  elementType="input"
                  classNames="is-small"
                  placeholder="ie. The Name of a Spirit's Special Rule"
                  validAutoCompleteValues={iconValuesSorted}
                  nextField={`part${k}ReplacesInput${i + 1}`}
                  nextFieldDefault={`part${k}addReplacement`}
                  bind:value={replacement.rulesReplaced} />
              </div>
            </div>
          </div>
          <button
            class="button is-primary is-light is-warning is-small row-button is-align-self-flex-end"
            on:click={removeReplacement(i, k)}>Remove</button>
        </div>
      {/each}
      <button
        class="button is-primary is-light is-small"
        id="part{k}addReplacement"
        on:click={addReplacement(k)}>Add Replacement</button>
    </div>
    {#each aspectEffect.specialRules.rules as rule, i (rule.id)}
      <div class="field mb-0">
        <div class="is-flex is-justify-content-space-between">
          <label
            class="label is-flex is-justify-content-space-between"
            for={`part${k}RuleNameInput${i}`}
            >Special Rule {i + 1}
          </label>
          <button class="button is-warning is-light is-small" on:click={removeSpecialRule(i, k)}
            >Remove Special Rule</button>
        </div>
        <div class="growth-action-container">
          <div class="control" style="width:100%">
            <input
              id={`part${k}RuleNameInput${i}`}
              class="input"
              type="text"
              placeholder="Name"
              data-next-field={`part${k}RuleEffectInput${i}`}
              on:keydown={nextNode}
              on:focus={selectNode}
              bind:value={rule.name} />
          </div>
        </div>
        <AutoComplete
          id={`part${k}RuleEffectInput${i}`}
          elementType="textarea"
          placeholder="Effect"
          classNames="is-small"
          validAutoCompleteValues={iconValuesSorted}
          bind:value={rule.effect} />
      </div>
      <div class="control mb-2">
        {#if rule.hasGrowth}
          <button class="button is-warning is-small is-light" on:click={toggleHasGrowth(rule, k)}
            >Remove Growth Options</button>
          {#each rule.growthActions as growthAction, g (growthAction.id)}
            <div class="growth-action-container">
              <div class="control">
                <AutoComplete
                  id={`part${k}specialRule${i}growthAction${g}`}
                  elementType="input"
                  placeholder="Growth Action"
                  showListImmediately={true}
                  validAutoCompleteValues={growthValuesSorted}
                  bind:value={growthAction.effect} />
              </div>
              <button class="button is-light row-button" on:click={removeGrowthAction(rule, g)}
                >Remove</button>
            </div>
          {/each}
          <div class="control">
            <button
              id={`part${k}SpecialRule${i}AddAction`}
              class="button is-primary is-light is-small row-button"
              on:click={() => addGrowthAction(rule, k)}>Add Growth Action</button>
          </div>
        {:else}
          <button class="button is-primary is-small is-light" on:click={toggleHasGrowth(rule, k)}
            >Add Growth Options to Special Rule</button>
        {/if}
      </div>
    {/each}
    <div class="field mt-2">
      <div class="control">
        <button class="button is-primary is-light is-small" on:click={addSpecialRule(k)}
          >Add Special Rule</button>
      </div>
    </div>
    <hr class="mt-1 mb-1" />
    {#each aspectEffect.innatePowers.powers as power, i (power.id)}
      <div class="field mt-2">
        <div class="is-flex is-justify-content-space-between">
          <label class="label mb-1 is-unselectable" for={`part${k}PowerName${i}`}
            >{`Innate Power ${i + 1}`}</label>
          <div>
            <button
              class="button is-success is-small is-light"
              title="Save this Innate Power to a file, to load into another aspect or a spirit board"
              on:click={() => Lib.saveInnatePower(power)}>Save</button>
            <button
              class="button is-primary is-small is-light is-warning"
              on:click={removeInnatePower(i, k)}>Remove</button>
          </div>
        </div>
        <div class="is-flex is-flex-direction-row">
          <div class="control" style="width:100%">
            <input
              id={`part${k}PowerName${i}`}
              class="input"
              type="text"
              placeholder="Power Name"
              on:keydown={nextNode}
              on:focus={selectNode}
              bind:value={power.name} />
          </div>
        </div>
      </div>
      <div class="is-flex is-flex-direction-row is-flex-wrap-nowrap">
        <div class="is-flex is-flex-direction-column-reverse">
          <div class="buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0">
            <button
              class="button is-danger button-hold mb-0 is-small"
              class:is-light={power.speed.toLowerCase() === "slow"}
              on:click={setSpeedTextbox("Fast", power)}>Fast</button>
            <button
              class="button is-info button-hold mb-0 is-small"
              class:is-light={power.speed.toLowerCase() !== "slow"}
              on:click={setSpeedTextbox("Slow", power)}>Slow</button>
          </div>
        </div>
        <div class="is-flex is-flex-direction-column is-flex-wrap-nowrap">
          <div class="is-flex is-flex-direction-row-reverse is-flex-wrap-nowrap">
            <div class="buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0">
              {#if power.targetTitle === ""}
                <button
                  class="button is-success is-light is-small mb-0"
                  on:click={setTargetTextbox("Target Land", power)}>Target Land</button>
                <button
                  class="button is-success is-light is-small mb-0"
                  on:click={setTargetTextbox("Target", power)}>Target</button>
              {:else if power.targetTitle === "target" || power.targetTitle === "Target"}
                <button
                  class="button is-success is-light is-small mb-0"
                  on:click={setTargetTextbox("Target Land", power)}>Target Land</button>
                <button
                  class="button is-success is-small mb-0"
                  on:click={setTargetTextbox("Target", power)}>Target</button>
              {:else}
                <button
                  class="button is-success is-small mb-0"
                  on:click={setTargetTextbox("Target Land", power)}>Target Land</button>
                <button
                  class="button is-success is-light is-small mb-0"
                  on:click={setTargetTextbox("Target", power)}>Target</button>
              {/if}
            </div>
          </div>
          <div class="buttons has-addons is-flex is-flex-direction-row is-flex-wrap-nowrap mb-0">
            <div class="control">
              <input
                id={`part${k}PowerRange${i}`}
                class="input is-small"
                type="text"
                placeholder="Range"
                on:keydown={nextNode}
                on:focus={selectNode}
                on:blur={detectUpdate}
                bind:value={power.range} />
            </div>
            <div class="control">
              <AutoComplete
                id={`part${k}PowerTarget${i}`}
                elementType="input"
                classNames="is-small"
                placeholder="Target"
                validAutoCompleteValues={iconValuesSorted}
                bind:value={power.target} />
            </div>
          </div>
        </div>
      </div>
      <div class="control field">
        <AutoComplete
          id={`part${k}PowerNote${i}`}
          elementType="input"
          placeholder="Note (optional)"
          classNames="is-small"
          validAutoCompleteValues={iconValuesSorted}
          bind:value={power.note} />
      </div>
      <button
        class="button is-primary is-light is-small"
        id={`part${k}Power${i}AddLevel`}
        use:reorderEnd={{
          kind: "innate-level",
          position: { part: k, power: i, index: 0 },
          lineBelow: true,
          onMove: moveLevel,
        }}
        on:click={addLevel(i, k)}>Add Level</button>
      {#each power.levels as level, j (level.id)}
        <div
          class="is-flex is-flex-direction-row is-flex-wrap-nowrap power-level-fonts"
          use:reorderRow={{
            kind: "innate-level",
            position: { part: k, power: i, index: j },
            onMove: moveLevel,
          }}>
          <div class="reorder-handle" data-reorder-handle />
          <div class="control">
            <input
              id={`part${k}Power${i}levelThreshold${j}`}
              class="input is-small small-power"
              type="text"
              placeholder="Threshold"
              on:keydown={nextNode}
              on:focus={selectNode}
              on:blur={detectUpdate}
              bind:value={level.threshold} />
          </div>
          <div class="control" style="width:100%">
            <AutoComplete
              id={`part${k}Power${i}levelEffect${j}`}
              elementType="textarea"
              selectAnyway
              placeholder="Effect"
              classNames="is-small small-power"
              validAutoCompleteValues={iconValuesSorted}
              additionalOnBlurFunction={() => document.getElementById("updateButton").click()}
              bind:value={level.effect} />
          </div>
          <div
            class="control has-addons is-tiny comment-buttons is-flex is-flex-direction-column reorder-touch-only">
            <button
              class="button is-light is-small level-move-buttons"
              disabled={j === 0}
              on:click={moveThresholdLevel(i, j - 1, j, k)}>&#11165;</button>
            <button
              class="button is-light is-small level-move-buttons"
              disabled={j + 1 === power.levels.length}
              on:click={moveThresholdLevel(i, j + 1, j, k)}>&#11167;</button>
          </div>
          <button
            class="button is-primary is-light is-warning is-small"
            class:is-light={!level.isLong}
            style="padding: 2px;"
            on:click={switchLong(i, j, k)}>Long</button>
          <button
            class="button is-warning is-small is-light"
            style="width:30px;"
            on:click={removeLevel(i, j, k)}>&#10006;</button>
        </div>
      {/each}
    {/each}
    <div class="pt-1">
      <button class="button is-primary is-light is-small" on:click={addInnatePower(k)}
        >Add Innate Power</button>
      <LoadButton
        accept="text/html"
        class="button is-success is-light is-small"
        hovertext="Add the Innate Powers saved in a file: a single power, a spirit board or an aspect"
        loadObjectURL={(url) => loadInnatePowers(url, k)}>Load Innate Power</LoadButton>
    </div>
    <hr class="mt-1 mb-1" />
    <label class="label is-flex is-justify-content-space-between" for={`part${k}BonusNodeEffect`}
      >Bonus Presence Node
    </label>
    {#if aspectEffect.bonusNode.has}
      <div class="mb-1 p-1 note">Note: will only show in 'landscape' layout.</div>
      <div class="field is-flex is-small mb-0">
        <label class="label incarna-label mr-1" for={`part${k}BonusNodeEffect`}>Effect: </label>
        <div class="control" style="width:100%;">
          <input
            id={`part${k}BonusNodeEffect`}
            class="input is-small"
            type="text"
            placeholder="Effect"
            on:keydown={nextNode}
            on:focus={selectNode}
            bind:value={aspectEffect.bonusNode.effect} />
        </div>
      </div>
      <div class="pt-1">
        <button class="button is-warning is-small is-light" on:click={toggleBonusNode(k)}
          >Remove Bonus Node</button>
      </div>
    {:else}
      <div class="pt-1">
        <button class="button is-primary is-small is-light" on:click={toggleBonusNode(k)}
          >Add Bonus Node</button>
      </div>
    {/if}
    <hr class="mt-1 mb-1" />
    <div class="field is-flex is-small mb-0">
      <label class="label mr-1" for={`part${k}NameOverride`}>Name Override: </label>
      <div class="control">
        <input
          id={`part${k}NameOverride`}
          class="input is-small"
          type="text"
          placeholder="Optional (defaults to the Aspect name)"
          on:keydown={nextNode}
          on:focus={selectNode}
          bind:value={aspectEffect.nameOverride} />
      </div>
    </div>
    <hr class="mt-1 mb-1" />
  </Section>
{/each}
<div class="mb-1 mt-1 is-flex is-justify-content-right">
  <button class="button is-small is-success is-light" on:click={addAspectPart}
    >Add Aspect Part {aspect.aspectEffects.length + 1}</button>
</div>

<style>
  .level-move-buttons {
    padding: 0px;
    height: 15px;
    width: 30px;
  }
</style>
