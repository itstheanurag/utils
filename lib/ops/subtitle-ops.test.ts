import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  parseSubtitles,
  processSubtitle,
  SAMPLE_SRT,
  SAMPLE_SUBTITLE_JSON,
  SAMPLE_VTT,
  subtitleSample,
} from "./subtitle-ops";

test("subtitle samples preserve multilingual multiline cues and leading-zero milliseconds", async () => {
  const srtToVtt = await processSubtitle(
    "srt-to-vtt",
    subtitleSample("srt-to-vtt"),
  );
  assert.equal(srtToVtt.text, SAMPLE_VTT);

  const vttToSrt = await processSubtitle(
    "vtt-to-srt",
    subtitleSample("vtt-to-srt"),
  );
  assert.equal(vttToSrt.text, SAMPLE_SRT);

  const fromJson = await processSubtitle(
    "from-json",
    subtitleSample("from-json"),
  );
  assert.equal(fromJson.text, SAMPLE_SRT);

  const toJson = await processSubtitle("to-json", SAMPLE_SRT);
  assert.deepEqual(JSON.parse(toJson.text), JSON.parse(SAMPLE_SUBTITLE_JSON));

  const cues = parseSubtitles(SAMPLE_SRT);
  assert.equal(cues[0]?.start, 1.005);
  assert.equal(cues[0]?.text, "Olá, João!\nこんにちは、世界！");
});
