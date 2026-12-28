import assert from "node:assert/strict";
import { test } from "node:test";
import { compareVersions, newerRelease, ReleaseFeed, updateMethod, type Release } from "../src/connection/updates.ts";

const release = (tag_name: string, prerelease = tag_name.includes("-nightly.")): Release => ({ tag_name, prerelease, draft: false });
const releases = [
  release("v0.1.7-nightly.20261102.4093"),
  release("v0.1.7-nightly.20261102.4080"),
  release("v0.1.7-nightly.20261101.4048"),
  { ...release("v0.1.8-nightly.20261103.5000"), draft: true },
  release("v0.1.6"),
  release("v0.1.5"),
];

test("a nightly server is offered the newest nightly, never a draft", () => {
  assert.equal(newerRelease("0.1.7-nightly.20261102.4080", releases), "0.1.7-nightly.20261102.4093");
  assert.equal(newerRelease("0.1.7-nightly.20261102.4093", releases), undefined);
});

test("a stable server is offered stable releases only", () => {
  assert.equal(newerRelease("0.1.5", releases), "0.1.6");
  assert.equal(newerRelease("0.1.6", releases), undefined);
});

test("versions order by number, then nightly date and build, with a nightly before its release", () => {
  assert.equal(compareVersions("0.1.10", "0.1.9"), 1);
  assert.equal(compareVersions("0.1.7-nightly.20261102.4093", "0.1.7-nightly.20261102.4080"), 1);
  assert.equal(compareVersions("0.1.7-nightly.20261102.4093", "0.1.7"), -1);
  assert.equal(newerRelease("dev", releases), undefined);
});

const server = (serverVersion: string, capabilities: Record<string, unknown> = { npmReleaseLookup: true }) => ({
  environmentId: "local", label: "Local", orchestrationProtocolVersion: 2, serverVersion, capabilities,
});

test("the server checks its own npm channel and never downgrades", async () => {
  const feed = new ReleaseFeed();
  const current = "0.1.19-nightly.20261227.6898";
  const next = "0.1.19-nightly.20261228.6924";
  assert.equal(await feed.newer(server(current), async (spec) => {
    assert.equal(spec, "nightly");
    return { version: next };
  }), next);
  assert.equal(await feed.newer(server("0.1.18"), async (spec) => {
    assert.equal(spec, "latest");
    return { version: "0.1.17" };
  }), undefined);
  assert.equal(await feed.newer(server(current), async () => ({ version: current })), undefined);
});

test("a missing, invalid or cross-channel npm release cannot trigger an update", async () => {
  const feed = new ReleaseFeed();
  for (const result of [null, { version: "dev" }, { version: "0.1.19-nightly.20261228.6924" }]) {
    await assert.rejects(feed.newer(server("0.1.18"), async () => result), /valid release/);
  }
  assert.equal(newerRelease("0.1.18", [release("v0.1.19-nightly.20261228.6924", false)]), undefined);
});

test("self-update uses only the RPC and installer advertised by the host", () => {
  const method = (serverSelfUpdate: string, extra = {}) => updateMethod(server("0.1.18", { serverSelfUpdate, ...extra }));
  assert.equal(method("desktop-managed"), undefined);
  assert.equal(method("desktop-managed", { desktopAppUpdate: true, serverSelfUpdateProgress: true }), "stream");
  assert.equal(method("boot-service", { serverSelfUpdateProgress: true }), "stream");
  assert.equal(method("respawn"), "call");
  assert.equal(method("unknown"), undefined);
  assert.equal(updateMethod(server("0.1.18")), undefined);
});
