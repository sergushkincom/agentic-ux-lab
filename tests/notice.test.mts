import assert from "node:assert/strict";
import { test } from "node:test";
import { experiments } from "../src/lib/experiments.ts";
import { NOTICE_NOTES, notesFor } from "../src/lib/notice.ts";

const internal = experiments.filter((experiment) => !experiment.href);

test("every internal experiment has two to four notice notes", () => {
  assert.deepEqual(
    Object.keys(NOTICE_NOTES).sort(),
    internal.map((experiment) => experiment.slug).sort(),
  );

  for (const experiment of internal) {
    const notes = notesFor(experiment.slug);
    assert.ok(notes.length >= 2 && notes.length <= 4, experiment.slug);
    const ids = notes.map((note) => note.id);
    assert.equal(new Set(ids).size, ids.length, experiment.slug);
    for (const note of notes) {
      assert.ok(note.title.trim().length > 0, note.id);
      assert.ok(note.body.trim().length > 0, note.id);
    }
  }
});

test("external experiments have no notice notes", () => {
  for (const experiment of experiments.filter((entry) => entry.href)) {
    assert.equal(notesFor(experiment.slug).length, 0, experiment.slug);
  }
});
