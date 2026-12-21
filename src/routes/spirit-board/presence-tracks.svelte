<script>
  export let spiritBoard;
  /** Passed on to the node moving session, see track-node-shift.svelte. */
  export let focusPreview = () => null;
  export let renderPreview = async () => {};
  export let previewRenders = 0;
  import * as Lib from "../lib";
  import TrackNodeShift from "./track-node-shift.svelte";
  import {
    insertedNode,
    removedNode,
    removedAdditionalTrack,
    removedAdditionalTrackNoEdge,
    additionalTrack as additionalTrackName,
  } from "./track-banner-links";

  // Banner links name nodes by position, so they follow every add and remove.
  function renameBannerLinks(change, track, number) {
    const links = spiritBoard.presenceTrack.bannerLinks;
    if (links?.length) {
      spiritBoard.presenceTrack.bannerLinks = change(links, track, number);
    }
  }
  import AutoComplete from "$lib/auto-complete/index.svelte";
  import { iconValuesSorted } from "$lib/auto-complete/autoCompleteValues";
  import Section from "$lib/section.svelte";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import { reorderRow, reorderEnd, moveItem } from "$lib/reorder";

  // Dragging a node, see $lib/reorder. A node's position is { track, index },
  // where track is "e", "p" or the index of an additional track.
  const nodesOf = (track) =>
    track === "e"
      ? spiritBoard.presenceTrack.energyNodes
      : track === "p"
      ? spiritBoard.presenceTrack.playsNodes
      : spiritBoard.presenceTrack.additionalTracks[track].additionalNodes;
  const linkTrack = (track) => (typeof track === "number" ? additionalTrackName(track + 1) : track);

  function moveNode(from, to, after) {
    const fromList = nodesOf(from.track);
    const toList = nodesOf(to.track);
    const toIndex = to.index + (after ? 1 : 0);
    if (!moveItem(fromList, from.index, toList, toIndex)) return;
    // Banner links name places on a track, not what is in them: within a track
    // they stay as they are. Between tracks, one lost a place and one gained it.
    if (fromList !== toList) {
      renameBannerLinks(removedNode, linkTrack(from.track), from.index + 1);
      renameBannerLinks(insertedNode, linkTrack(to.track), toIndex + 1);
    }
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function insertEnergyTrackNode(index) {
    let focusId = "energy" + (index + 1) + "builder";
    spiritBoard.presenceTrack.energyNodes.splice(index + 1, 0, {
      id: spiritBoard.presenceTrack.energyNodes.length,
      effect: "",
    });
    renameBannerLinks(insertedNode, "e", index + 2);
    //Set the focus to the new Node if it is visible.
    if (spiritBoard.presenceTrack.isVisible) {
      setTimeout(() => {
        document.getElementById(focusId).focus();
      }, 100);
    }
    spiritBoard = spiritBoard;
    insertTemplatePresenceNode(index, "energy");
  }

  function insertPlaysTrackNode(index) {
    let focusId = "plays" + (index + 1) + "builder";
    spiritBoard.presenceTrack.playsNodes.splice(index + 1, 0, {
      id: spiritBoard.presenceTrack.playsNodes.length,
      effect: "",
    });
    renameBannerLinks(insertedNode, "p", index + 2);
    //Set the focus to the new Node if it is visible.
    if (spiritBoard.presenceTrack.isVisible) {
      setTimeout(() => {
        document.getElementById(focusId).focus();
      }, 100);
    }
    spiritBoard = spiritBoard;
    insertTemplatePresenceNode(index, "card");
  }

  function insertAdditionalTrackNode(t, index) {
    let focusId = "additional" + t + "node" + (index + 1) + "builder";
    let additionalTrack = spiritBoard.presenceTrack.additionalTracks[t];
    // an empty track's first node goes in at the start, whatever index says
    const position = Math.min(index + 1, additionalTrack.additionalNodes.length);
    additionalTrack.additionalNodes.splice(position, 0, {
      id: additionalTrack.additionalNodes.length,
      effect: "",
    });
    renameBannerLinks(insertedNode, additionalTrackName(t + 1), position + 1);
    //Set the focus to the new Node if it is visible.
    if (spiritBoard.presenceTrack.isVisible) {
      setTimeout(() => {
        document.getElementById(focusId).focus();
      }, 100);
    }
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function insertTemplatePresenceNode(index, type) {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let findPresenceNode = previewFrame.document.getElementById(type + index);
    let newPresenceNode = previewFrame.getPresenceNodeHtml(
      "custom(new presence node)",
      false,
      index,
      type,
      type === "energy"
    );
    const placeholder = document.createElement("td");
    placeholder.innerHTML = newPresenceNode;
    console.log(placeholder);
    findPresenceNode.parentElement.after(placeholder);
    previewFrame.updatePresenceNodeIDs();
  }

  function removeEnergyTrackNode(index) {
    spiritBoard.presenceTrack.energyNodes.splice(index, 1);
    renameBannerLinks(removedNode, "e", index + 1);
    spiritBoard.presenceTrack.energyNodes.forEach((node, i) => {
      node.id = i;
    });
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function removePlaysTrackNode(index) {
    spiritBoard.presenceTrack.playsNodes.splice(index, 1);
    renameBannerLinks(removedNode, "p", index + 1);
    spiritBoard.presenceTrack.playsNodes.forEach((node, i) => {
      node.id = i;
    });
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function removeAdditionalTrackNode(t, index) {
    spiritBoard.presenceTrack.additionalTracks[t].additionalNodes.splice(index, 1);
    renameBannerLinks(removedNode, additionalTrackName(t + 1), index + 1);
    spiritBoard.presenceTrack.additionalTracks[t].additionalNodes.forEach((node, i) => {
      node.id = i;
    });
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function removeAdditionalTrack(trackIndex) {
    spiritBoard.presenceTrack.additionalTracks.splice(trackIndex, 1);
    const links = spiritBoard.presenceTrack.bannerLinks;
    if (links?.length) {
      spiritBoard.presenceTrack.bannerLinks = removedAdditionalTrack(links, trackIndex + 1);
    }
    spiritBoard.presenceTrack.bannerNoEdge = removedAdditionalTrackNoEdge(
      spiritBoard.presenceTrack.bannerNoEdge,
      trackIndex + 1
    );
    spiritBoard.presenceTrack.additionalTracks.forEach((additionalTrack, i) => {
      additionalTrack.id = i;
    });
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function updatePresenceNodeLocal() {
    console.log("update presence node");
    document.getElementById("updateButton").click();
  }

  function nextNode(event) {
    Lib.nextNode(event);
  }

  function selectNode(event) {
    Lib.selectNode(event);
  }

  function addPresenceTrack() {
    spiritBoard = Lib.addPresenceTrack(spiritBoard);
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }
</script>

<Section title="Presence Tracks" bind:isVisible={spiritBoard.presenceTrack.isVisible}>
  <div class="mb-1 p-1 note">
    <InstructionsLink anchor="presence-tracks" />
  </div>
  <div class="field">
    <label class="label is-flex is-justify-content-space-between" for="spiritGrowthInput"
      >Energy Track
    </label>
    <div class="presence-track-row">
      {#each spiritBoard.presenceTrack.energyNodes as energyNode, i (energyNode.id)}
        <div
          use:reorderRow={{
            kind: "presence-node",
            horizontal: true,
            position: { track: "e", index: i },
            onMove: moveNode,
          }}>
          <div class="control">
            <input
              id={`energy${i}builder`}
              class="input is-small presence-input-block"
              type="text"
              data-next-field="energy{i + 1}builder"
              data-next-field-default="energy{i}builderadd"
              on:focus={selectNode}
              on:blur={() => updatePresenceNodeLocal()}
              on:keydown={nextNode}
              bind:value={spiritBoard.presenceTrack.energyNodes[i].effect} />
            <div class="is-flex is-flex-direction-row-reverse is-justify-content-flex-start">
              <button
                class="presence-track-add-node button is-light is-primary presence-track-button "
                id={`energy${i}builderadd`}
                on:click={insertEnergyTrackNode(i)}
                ><span style="margin-top:11px;pointer-events: none;">+</span>
              </button>
              <button
                class="button is-light presence-track-button presence-track-remove-node"
                on:click={removeEnergyTrackNode(i)}
                ><span style="margin-top:-1px;pointer-events: none;font-size: 9px;">✖</span>
              </button>
              <div class="reorder-handle is-horizontal" data-reorder-handle />
            </div>
          </div>
        </div>
      {:else}
        <button
          class="presence-track-add-node button is-light is-primary presence-track-button "
          id={`energy${0}builderadd`}
          use:reorderEnd={{
            kind: "presence-node",
            position: { track: "e", index: 0 },
            onMove: moveNode,
          }}
          on:click={insertEnergyTrackNode(0)}
          ><span style="margin-top:11px;pointer-events: none;">+</span>
        </button>
      {/each}
    </div>
  </div>
  <div class="field">
    <label class="label is-flex is-justify-content-space-between" for="spiritGrowthInput"
      >Plays Track
    </label>
    <div class="presence-track-row">
      {#each spiritBoard.presenceTrack.playsNodes as playNode, i (playNode.id)}
        <div
          use:reorderRow={{
            kind: "presence-node",
            horizontal: true,
            position: { track: "p", index: i },
            onMove: moveNode,
          }}>
          <div class="control">
            <input
              id={`plays${i}builder`}
              class="input is-small presence-input-block"
              type="text"
              data-next-field="plays{i + 1}builder"
              data-next-field-default="plays{i}builderadd"
              on:blur={() => updatePresenceNodeLocal}
              on:focus={selectNode}
              on:keydown={nextNode}
              bind:value={spiritBoard.presenceTrack.playsNodes[i].effect} />
            <div class="is-flex is-flex-direction-row-reverse is-justify-content-flex-start">
              <button
                class="presence-track-add-node button is-light is-primary presence-track-button "
                id={`plays${i}builderadd`}
                on:click={insertPlaysTrackNode(i)}
                ><span style="margin-top:11px;pointer-events: none;">+</span>
              </button>
              <button
                class="button is-light presence-track-button presence-track-remove-node"
                on:click={removePlaysTrackNode(i)}
                ><span style="margin-top:-1px;pointer-events: none;font-size: 9px;">✖</span>
              </button>
              <div class="reorder-handle is-horizontal" data-reorder-handle />
            </div>
          </div>
        </div>
      {:else}
        <button
          class="presence-track-add-node button is-light is-primary presence-track-button "
          id={`plays${0}builderadd`}
          use:reorderEnd={{
            kind: "presence-node",
            position: { track: "p", index: 0 },
            onMove: moveNode,
          }}
          on:click={insertPlaysTrackNode(0)}
          ><span style="margin-top:11px;pointer-events: none;">+</span>
        </button>
      {/each}
    </div>
  </div>
  {#if spiritBoard.presenceTrack.hasAdditionalTracks}
    <div class="field">
      {#each spiritBoard.presenceTrack.additionalTracks as additionalTrack, t (additionalTrack.id)}
        <div style="display: flex;">
          <label class="label is-flex is-justify-content-space-between" for="spiritGrowthInput"
            >Additional Track {t + 1}
          </label>
          <button class="button presence-track-remove" on:click={removeAdditionalTrack(t)}
            >&#10006;</button>
        </div>
        <div class="presence-track-row">
          {#each additionalTrack.additionalNodes as additionalNode, i (additionalNode.id)}
            <div
              use:reorderRow={{
                kind: "presence-node",
                horizontal: true,
                position: { track: t, index: i },
                onMove: moveNode,
              }}>
              <div class="control">
                <input
                  id={`additional${t}node${i}builder`}
                  class="input is-small presence-input-block"
                  type="text"
                  data-next-field="additional{t}node{i + 1}builder"
                  data-next-field-default="additional{t}node{i}builderadd"
                  on:focus={selectNode}
                  on:keydown={nextNode}
                  bind:value={additionalNode.effect} />
                <div class="is-flex is-flex-direction-row-reverse is-justify-content-flex-start">
                  <button
                    class="presence-track-add-node button is-light is-primary presence-track-button "
                    id={`additional${t}node${i}builderadd`}
                    on:click={insertAdditionalTrackNode(t, i)}
                    ><span style="margin-top:11px;pointer-events: none;">+</span>
                  </button>
                  <button
                    class="button is-light presence-track-button presence-track-remove-node"
                    on:click={removeAdditionalTrackNode(t, i)}
                    ><span style="margin-top:-1px;pointer-events: none;font-size: 9px;">✖</span>
                  </button>
                  <div class="reorder-handle is-horizontal" data-reorder-handle />
                </div>
              </div>
            </div>
          {:else}
            <button
              class="presence-track-add-node button is-light is-primary presence-track-button "
              id={`additional${t}node${0}builderadd`}
              use:reorderEnd={{
                kind: "presence-node",
                position: { track: t, index: 0 },
                onMove: moveNode,
              }}
              on:click={insertAdditionalTrackNode(t, 0)}
              ><span style="margin-top:11px;pointer-events: none;">+</span>
            </button>
          {/each}
        </div>
      {/each}
    </div>
  {/if}
  <div class="field has-addons">
    <label class="label is-small has-addons mr-2" for="presenceTrackNote">Note:</label>
    <div class="control field" style="width:100%">
      <AutoComplete
        id={`presenceTrackNote`}
        elementType="input"
        placeholder="Presence Track Note (optional, like Finder)"
        classNames="is-small"
        additionalOnBlurFunction={() => document.getElementById("updateButton").click()}
        validAutoCompleteValues={iconValuesSorted}
        bind:value={spiritBoard.presenceTrack.note} />
    </div>
  </div>
  <button class="button is-primary is-small is-light mb-1" on:click={addPresenceTrack}
    >Add Additional Presence Track</button>
  <label class="label mt-2 mb-0" for="moveNodesButton">Special Options</label>
  <TrackNodeShift bind:spiritBoard {focusPreview} {renderPreview} {previewRenders} />
</Section>
