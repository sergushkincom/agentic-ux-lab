import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_STATE,
  FRAME_WIDTH_VALUES,
  PICKER_VALUES,
  STEP_VALUES,
  parseCommentIdFromSearch,
  parseStateFromSearch,
  serializeStateToSearch,
  type PrototypeState,
} from "../src/app/experiments/state-comments/url-state.ts";

describe("parseStateFromSearch", () => {
  it("returns defaults when query is empty", () => {
    assert.deepEqual(parseStateFromSearch(""), DEFAULT_STATE);
    assert.deepEqual(parseStateFromSearch("?"), DEFAULT_STATE);
  });

  it("parses a complete valid state", () => {
    assert.deepEqual(parseStateFromSearch("?step=2&picker=open&w=360"), {
      step: 2,
      picker: "open",
      width: 360,
    });
  });

  it("falls back to defaults for invalid values", () => {
    assert.deepEqual(parseStateFromSearch("?step=9&picker=maybe&w=500"), DEFAULT_STATE);
    assert.deepEqual(parseStateFromSearch("?step=0&picker=open&w=320"), {
      step: DEFAULT_STATE.step,
      picker: "open",
      width: 320,
    });
  });
});

describe("serializeStateToSearch", () => {
  it("writes the canonical parameter order", () => {
    const state: PrototypeState = { step: 3, picker: "closed", width: 1280 };
    assert.equal(serializeStateToSearch(state), "step=3&picker=closed&w=1280");
  });

  it("round-trips every supported state", () => {
    for (const step of STEP_VALUES) {
      for (const picker of PICKER_VALUES) {
        for (const width of FRAME_WIDTH_VALUES) {
          const input: PrototypeState = { step, picker, width };
          const serialized = serializeStateToSearch(input);
          const parsed = parseStateFromSearch(serialized);
          assert.deepEqual(parsed, input);
        }
      }
    }
  });
});

describe("comment id in the URL", () => {
  it("reads a valid comment id", () => {
    assert.equal(parseCommentIdFromSearch("?step=2&picker=open&w=360&c=seed-picker-clip-360"), "seed-picker-clip-360");
    assert.equal(
      parseCommentIdFromSearch("c=3f2b8c1e-9a4d-4c7e-8f1a-2b3c4d5e6f70"),
      "3f2b8c1e-9a4d-4c7e-8f1a-2b3c4d5e6f70",
    );
  });

  it("ignores a missing, empty or unsafe id", () => {
    assert.equal(parseCommentIdFromSearch("?step=2"), null);
    assert.equal(parseCommentIdFromSearch("?c="), null);
    assert.equal(parseCommentIdFromSearch("?c=%3Cscript%3E"), null);
    assert.equal(parseCommentIdFromSearch(`?c=${"a".repeat(65)}`), null);
  });

  it("appends c after the state and round-trips it", () => {
    const state: PrototypeState = { step: 2, picker: "open", width: 360 };
    const search = serializeStateToSearch(state, "seed-picker-clip-360");
    assert.equal(search, "step=2&picker=open&w=360&c=seed-picker-clip-360");
    assert.deepEqual(parseStateFromSearch(search), state);
    assert.equal(parseCommentIdFromSearch(search), "seed-picker-clip-360");
  });

  it("leaves c out when there is no valid id", () => {
    const state: PrototypeState = { step: 1, picker: "closed", width: 320 };
    assert.equal(serializeStateToSearch(state, null), "step=1&picker=closed&w=320");
    assert.equal(serializeStateToSearch(state, "bad id"), "step=1&picker=closed&w=320");
  });
});
