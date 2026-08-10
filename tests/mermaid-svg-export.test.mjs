import assert from "node:assert/strict";
import test from "node:test";
import { prepareSvgForDownload } from "../app/tools/mermaidExport.ts";

test("centers the Mermaid SVG root without discarding its size constraint", () => {
  const source =
    '<svg width="100%" style="max-width: 860px;" viewBox="0 0 860 175"><g /></svg>';

  const exported = prepareSvgForDownload(source);

  assert.match(exported, /preserveAspectRatio="xMidYMid meet"/);
  assert.match(exported, /style="max-width: 860px; display: block; margin: auto;"/);
  assert.equal((exported.match(/\sstyle=/g) ?? []).length, 1);
});

test("keeps the SVG export normalization idempotent", () => {
  const source = '<svg viewBox="0 0 320 180"><g /></svg>';
  const once = prepareSvgForDownload(source);

  assert.equal(prepareSvgForDownload(once), once);
});
