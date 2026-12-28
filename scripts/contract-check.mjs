#!/usr/bin/env node
// Checks that a T3 Code server still offers everything Threadside depends on.
// Usage: T3_URL=http://127.0.0.1:3773 T3_TOKEN=<bearer> node scripts/contract-check.mjs
// Without T3_TOKEN it issues a short-lived token with the local `t3` CLI (T3_CLI, default `t3`).
import { execFileSync } from "node:child_process";
import { fetchDescriptor, parseIssued, SUPPORTED_PROTOCOL } from "../src/connection/discovery.ts";
import { ReleaseFeed } from "../src/connection/updates.ts";

const base = (process.env.T3_URL ?? "http://127.0.0.1:3773").replace(/\/+$/, "");
const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}`);
  if (!ok) failures.push(label);
};

function token() {
  if (process.env.T3_TOKEN) return process.env.T3_TOKEN;
  const cli = process.env.T3_CLI ?? "t3";
  const out = execFileSync(cli, ["auth", "session", "issue", "--json", "--ttl", "10m", "--label", "threadside contract check", "--scope", "orchestration:read"], {
    encoding: "utf8",
  });
  return parseIssued(out).token;
}

const descriptor = await fetchDescriptor(base);
// Unmanaged servers (a plain `t3 serve`, as in CI) omit the key.
const selfUpdate = descriptor.capabilities?.serverSelfUpdate;
check(
  selfUpdate === undefined || ["boot-service", "respawn", "desktop-managed"].includes(selfUpdate),
  `capabilities.serverSelfUpdate is absent or a known method (${selfUpdate ?? "absent"})`,
);
check(descriptor.orchestrationProtocolVersion === SUPPORTED_PROTOCOL, `orchestration protocol is ${SUPPORTED_PROTOCOL} (server ${descriptor.serverVersion})`);

const bearer = token();
const session = await (await fetch(`${base}/api/auth/session`, { headers: { authorization: `Bearer ${bearer}` } })).json();
check(session.authenticated === true, "bearer tokens authenticate HTTP requests");

const ticketResponse = await fetch(`${base}/api/auth/websocket-ticket`, { method: "POST", headers: { authorization: `Bearer ${bearer}` } });
const { ticket } = await ticketResponse.json();
check(ticketResponse.ok && typeof ticket === "string", "bearer tokens get WebSocket tickets");

const lookup = descriptor.capabilities?.npmReleaseLookup === true && !descriptor.serverVersion.includes("-preview.");
const shell = await new Promise((resolve, reject) => {
  const url = new URL("/ws", base);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("orchestrationProtocol", String(SUPPORTED_PROTOCOL));
  url.searchParams.set("clientSurface", "web");
  url.searchParams.set("wsTicket", ticket);
  const socket = new WebSocket(url);
  const timer = setTimeout(() => finish(new Error("Timed out checking T3 Code RPCs.")), 30_000);
  let snapshot;
  function finish(error) {
    clearTimeout(timer);
    socket.close();
    if (error) reject(error);
    else resolve(snapshot);
  }
  function request(id, tag, payload) {
    socket.send(JSON.stringify({ _tag: "Request", id, tag, payload, headers: [] }));
  }
  let release;
  socket.onopen = () => request("1", "orchestration.subscribeShell", {});
  socket.onmessage = (event) => {
    const message = JSON.parse(String(event.data));
    if (message.requestId === "2" && message._tag === "Exit") {
      if (message.exit._tag !== "Success") return finish(new Error("server.getNpmRelease failed."));
      release(message.exit.value);
      return;
    }
    if (message._tag !== "Chunk" || snapshot) return;
    snapshot = message.values.find((value) => value.kind === "snapshot")?.snapshot;
    if (!snapshot) return;
    if (!lookup) return finish();
    new ReleaseFeed().newer(descriptor, (spec) => new Promise((resolveRelease) => {
      release = resolveRelease;
      request("2", "server.getNpmRelease", { spec });
    })).then(() => {
      check(true, "server.getNpmRelease returns a version on this channel");
      finish();
    }, finish);
  };
  socket.onerror = () => finish(new Error("T3 Code WebSocket failed."));
});
check(Boolean(shell), "orchestration.subscribeShell streams a snapshot");
if (shell) {
  check(Array.isArray(shell.threads) && Array.isArray(shell.projects), "snapshot has threads and projects");
  const thread = shell.threads[0];
  // Only the fields ThreadShell (src/connection/shell.ts) marks required; optional ones may be omitted upstream.
  const fields = ["id", "projectId", "title", "status", "worktreePath", "branch", "updatedAt", "createdAt"];
  if (thread) check(fields.every((field) => field in thread), `thread shells carry ${fields.join(", ")}`);
  const project = shell.projects[0];
  if (project) check(["id", "title", "workspaceRoot"].every((field) => field in project), "project shells carry id, title, workspaceRoot");
}

// The bridge hooks into these parts of the web app; a rename upstream shows up here first.
const html = await (await fetch(`${base}/`)).text();
check(/<head[^>]*>/i.test(html), "the web app serves an HTML document with <head>");
const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1]);
let bundle = "";
const seen = new Set();
const queue = [...assets];
while (queue.length && seen.size < 400) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const source = await (await fetch(`${base}${path}`)).text();
  bundle += source;
  for (const match of source.matchAll(/["'`(]\.?\/?((?:assets\/)?[\w.-]+\.js)["'`)]/g)) {
    const next = match[1].startsWith("assets/") ? `/${match[1]}` : `/assets/${match[1]}`;
    if (!seen.has(next)) queue.push(next);
  }
}
for (const marker of ["composer-editor", "chat-markdown-file-link", "application/x-t3code-composer-mention", "Expand composer", "prefers-color-scheme", "sidebar-wrapper", "data-sidebar-state", "data-thread-item", "t3code:ui-state:v1", "sidebarProjectScopeKeys", "data-composer-command-drawer", "t3code:client-settings:v1", "x-t3-context-fragment+json", "t3-context://v1/", "data-surface-launcher-keys", "command-item", "server.updateServerWithProgress", "server.commitDesktopUpdate", "sidebarWorkingShelfEnabled"]) {
  check(bundle.includes(marker), `web bundle still contains "${marker}"`);
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed against T3 Code ${descriptor.serverVersion}.`);
  process.exit(1);
}
console.log(`\nAll checks passed against T3 Code ${descriptor.serverVersion}.`);
