#!/usr/bin/env node
/**
 * Captures Retina screenshots of the REAL packaged Loopy desktop app (Electron window, native
 * traffic lights included), in the Loopy theme with dither off, light and dark.
 *
 * Isolation: the app is launched with a throwaway HOME and a clean environment, so it has its own
 * data dir, its own server port and its own single-instance lock. Your live Loopy session is never
 * touched or captured; only seeded demo projects appear.
 *
 * Needs: Node.js 22.16 or later (node:sqlite), macOS, /Applications/Loopy.app (or "Loopy (Beta).app"), Screen Recording permission
 * for the terminal. Set LOOPY_CAPTURE_APP to the path of another build, such as a release candidate. Output:
 *   public/screens/app[-dark].png        native-window screenshots (hero)
 *   public/mock/{thread,approval,worktree}-{light,dark}.html + app.css + assets/
 *     static snapshots of the real app UI (its own markup and stylesheet), shown in iframes
 */
import { execFileSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import * as net from "node:net";
import * as os from "node:os";
import * as path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const FINAL_SCREENS_DIR = path.join(REPO_ROOT, "public", "screens");
const FINAL_MOCK_DIR = path.join(REPO_ROOT, "public", "mock");
// Output is staged in the temp dir and copied over the real folders only after a complete run,
// so a failed capture never leaves a half-written public/mock or public/screens.
let SCREENS_DIR = FINAL_SCREENS_DIR;
let MOCK_DIR = FINAL_MOCK_DIR;

function initGitRepo(dir, files, uncommitted = {}) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const target = path.join(dir, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  const gitEnv = {
    // Drop inherited GIT_* (GIT_DIR etc.) so these commands can only touch the temp repo.
    ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_"))),
    GIT_AUTHOR_NAME: "Loopy Demo",
    GIT_AUTHOR_EMAIL: "demo@loopy.local",
    GIT_COMMITTER_NAME: "Loopy Demo",
    GIT_COMMITTER_EMAIL: "demo@loopy.local",
  };
  execFileSync("git", ["init", "-b", "main"], { cwd: dir, env: gitEnv, stdio: "ignore" });
  execFileSync("git", ["add", "."], { cwd: dir, env: gitEnv, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", "Initial commit"], {
    cwd: dir,
    env: gitEnv,
    stdio: "ignore",
  });
  for (const [rel, content] of Object.entries(uncommitted)) {
    const target = path.join(dir, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

async function waitForMigrations(dbPath, timeoutMs = 30_000) {
  const required = [
    "projection_projects",
    "orchestration_v2_projection_threads",
    "orchestration_v2_projection_runs",
    "orchestration_v2_projection_nodes",
    "orchestration_v2_projection_runtime_requests",
    "orchestration_v2_projection_messages",
    "orchestration_v2_projection_turn_items",
    "orchestration_v2_turn_item_positions",
  ];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (fs.existsSync(dbPath)) {
      let db;
      try {
        db = new DatabaseSync(dbPath, { readOnly: true });
        const rows = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all()
          .map((r) => r.name);
        if (required.every((t) => rows.includes(t))) {
          db.close();
          return;
        }
      } catch {
      } finally {
        try {
          db?.close();
        } catch {}
      }
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Migrations did not finish in ${dbPath}`);
}

function isoAgo(minutesAgo) {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

function seedDatabase(dbPath, workspaces) {
  const db = new DatabaseSync(dbPath, { timeout: 15_000 });
  const claudeModel = { instanceId: "claudeAgent", model: "claude-sonnet-4-6" };
  const codexModel = { instanceId: "codex", model: "gpt-5.4" };
  const opusModel = { instanceId: "claudeAgent", model: "claude-opus-4-6" };

  const projects = [
    {
      id: "proj-loopy-site",
      title: "loopy-site",
      workspaceRoot: workspaces.loopySite,
      modelSelection: claudeModel,
      createdAt: isoAgo(60 * 24 * 12),
      updatedAt: isoAgo(1),
    },
    {
      id: "proj-billing-api",
      title: "billing-api",
      workspaceRoot: workspaces.billingApi,
      modelSelection: codexModel,
      createdAt: isoAgo(60 * 24 * 10),
      updatedAt: isoAgo(4),
    },
    {
      id: "proj-ios-app",
      title: "ios-app",
      workspaceRoot: workspaces.iosApp,
      modelSelection: opusModel,
      createdAt: isoAgo(60 * 24 * 7),
      updatedAt: isoAgo(9),
    },
    {
      id: "proj-docs",
      title: "docs",
      workspaceRoot: workspaces.docs,
      modelSelection: claudeModel,
      createdAt: isoAgo(60 * 24 * 5),
      updatedAt: isoAgo(35),
    },
  ];

  const threads = [
    {
      id: "thr-clamp-math",
      projectId: "proj-loopy-site",
      title: "Add ASCII mountains to the hero",
      providerInstanceId: "claudeAgent",
      modelSelection: claudeModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "feat/mountains-hero",
      worktreePath: null,
      minutesAgo: 1,
      status: "completed",
      userText:
        "Replace the hero backdrop with an ASCII mountain field in a neutral palette, with a static fallback before the canvas hydrates.",
      assistantText: [
        "Done — the hero now draws an ASCII mountain field behind the copy.",
        "",
        "- Neutral black and white palette in both light and dark",
        "- Canvas pauses off-screen and respects `prefers-reduced-motion`",
        "- Static first frame renders before hydration, so there is no flash",
        "",
        "```ts",
        "export const MOUNTAINS = {",
        '  dark: { low: [60, 60, 64], high: [235, 235, 238] },',
        '  light: { low: [150, 150, 154], high: [18, 18, 20] },',
        "} as const;",
        "```",
        "",
        "| Check | Command | Result |",
        "| --- | --- | --- |",
        "| Types | `npx tsc --noEmit` | Passed |",
        "| Build | `npm run build` | Passed |",
      ].join("\n"),
      runDurationMs: 12_400,
    },
    {
      id: "thr-hero-perf",
      projectId: "proj-loopy-site",
      title: "Make the hero screenshot load faster",
      providerInstanceId: "claudeAgent",
      modelSelection: claudeModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "perf/hero-preload",
      worktreePath: null,
      minutesAgo: 22,
      status: "completed",
      userText: "Preload the active screenshot variant cleanly without blocking first paint.",
      assistantText:
        "Switched hero images to crisp Retina captures and deferred offscreen variants.",
      runDurationMs: 6_200,
    },
    {
      id: "thr-idempotency",
      projectId: "proj-billing-api",
      title: "Add idempotency keys to webhooks",
      providerInstanceId: "codex",
      modelSelection: codexModel,
      runtimeMode: "approval-required",
      interactionMode: "default",
      branch: "wt/idempotency-keys",
      worktreePath: workspaces.billingApi,
      minutesAgo: 4,
      status: "approval",
      userText: "Add idempotency key deduplication to Stripe webhook retries and run the suite.",
      command: "npm test -- webhooks/idempotency.test.ts",
    },
    {
      id: "thr-proration",
      projectId: "proj-billing-api",
      title: "Fix proration rounding on upgrades",
      providerInstanceId: "codex",
      modelSelection: codexModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "fix/proration-rounding",
      worktreePath: null,
      minutesAgo: 48,
      status: "completed",
      userText: "Ensure seat upgrade proration rounds half-to-even in cents.",
      assistantText: "Updated `prorateSeatDelta` and added boundary unit tests.",
      runDurationMs: 8_100,
    },
    {
      id: "thr-push-provider",
      projectId: "proj-ios-app",
      title: "Pick a push notification provider",
      providerInstanceId: "claudeAgent",
      modelSelection: opusModel,
      runtimeMode: "approval-required",
      interactionMode: "plan",
      branch: "feat/push-alerts",
      worktreePath: workspaces.iosApp,
      minutesAgo: 9,
      status: "question",
      userText: "Wire iOS push notifications for agent approval alerts.",
      question: {
        id: "push-transport",
        header: "Push Transport",
        question: "Which push transport should we configure first?",
        options: [
          {
            label: "APNs direct (Recommended)",
            description: "Token-based HTTP/2 delivery straight to Apple Push Notification service.",
          },
          {
            label: "Firebase Cloud Messaging",
            description: "Shared cross-platform routing for both iOS and Android clients.",
          },
        ],
      },
    },
    {
      id: "thr-docs-worktrees",
      projectId: "proj-docs",
      title: "Document Git worktree safety guard",
      providerInstanceId: "claudeAgent",
      modelSelection: claudeModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "docs/worktree-guard",
      worktreePath: null,
      minutesAgo: 35,
      status: "completed",
      userText: "Document how Loopy protects dirty worktrees when closing threads.",
      assistantText: "Added the worktree retention section and CLI examples.",
      runDurationMs: 4_800,
    },
  ];

  try {
    db.exec("BEGIN IMMEDIATE");
    db.exec(`
      DELETE FROM projection_projects;
      DELETE FROM orchestration_v2_turn_item_positions;
      DELETE FROM orchestration_v2_projection_turn_items;
      DELETE FROM orchestration_v2_projection_messages;
      DELETE FROM orchestration_v2_projection_runtime_requests;
      DELETE FROM orchestration_v2_projection_nodes;
      DELETE FROM orchestration_v2_projection_runs;
      DELETE FROM orchestration_v2_projection_threads;
    `);

    const insertProject = db.prepare(`
      INSERT INTO projection_projects (
        project_id, title, workspace_root, default_model_selection_json,
        scripts_json, created_at, updated_at, deleted_at, default_thread_env_mode, auto_pull, has_custom_title
      ) VALUES (?, ?, ?, ?, '[]', ?, ?, NULL, 'local', 0, 1)
    `);
    for (const p of projects) {
      insertProject.run(
        p.id,
        p.title,
        p.workspaceRoot,
        JSON.stringify(p.modelSelection),
        p.createdAt,
        p.updatedAt,
      );
    }

    const insertThread = db.prepare(`
      INSERT INTO orchestration_v2_projection_threads (
        thread_id, project_id, title, default_provider, provider_instance_id,
        runtime_mode, interaction_mode, active_provider_thread_id,
        created_at, updated_at, archived_at, deleted_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, NULL, NULL, ?)
    `);

    const insertRun = db.prepare(`
      INSERT INTO orchestration_v2_projection_runs (
        run_id, thread_id, ordinal, provider, provider_instance_id,
        provider_thread_id, status, requested_at, completed_at, payload_json
      ) VALUES (?, ?, 1, ?, ?, NULL, ?, ?, ?, ?)
    `);

    const insertNode = db.prepare(`
      INSERT INTO orchestration_v2_projection_nodes (
        node_id, thread_id, run_id, parent_node_id, root_node_id,
        kind, status, provider_thread_id, provider_turn_id,
        runtime_request_id, started_at, completed_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)
    `);

    const insertMsg = db.prepare(`
      INSERT INTO orchestration_v2_projection_messages (
        message_id, thread_id, run_id, node_id, role, streaming,
        created_at, updated_at, payload_json, search_text
      ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `);

    const insertItem = db.prepare(`
      INSERT INTO orchestration_v2_projection_turn_items (
        turn_item_id, thread_id, run_id, node_id, provider_thread_id,
        provider_turn_id, parent_item_id, ordinal, type, status,
        updated_at, payload_json, inline_work_output
      ) VALUES (?, ?, ?, ?, NULL, NULL, NULL, ?, ?, ?, ?, ?, 0)
    `);

    const insertPos = db.prepare(`
      INSERT INTO orchestration_v2_turn_item_positions (thread_id, turn_item_id, ordinal)
      VALUES (?, ?, ?)
    `);

    const insertReq = db.prepare(`
      INSERT INTO orchestration_v2_projection_runtime_requests (
        runtime_request_id, thread_id, node_id, provider_turn_id,
        kind, status, created_at, resolved_at, payload_json
      ) VALUES (?, ?, ?, NULL, ?, 'pending', ?, NULL, ?)
    `);

    for (const t of threads) {
      const createdAt = isoAgo(t.minutesAgo + 25);
      const userAt = isoAgo(t.minutesAgo + 2);
      const updatedAt = isoAgo(t.minutesAgo);
      const runId = `run-${t.id}`;
      const rootNodeId = `node-root-${t.id}`;
      const userMsgId = `msg-user-${t.id}`;
      const isWaiting = t.status === "approval" || t.status === "question";
      const runStatus = isWaiting ? "waiting" : "completed";
      const completedAt = isWaiting ? null : updatedAt;

      const threadPayload = {
        createdBy: "user",
        creationSource: "web",
        id: t.id,
        projectId: t.projectId,
        title: t.title,
        providerInstanceId: t.providerInstanceId,
        modelSelection: t.modelSelection,
        runtimeMode: t.runtimeMode,
        interactionMode: t.interactionMode,
        branch: t.branch,
        worktreePath: t.worktreePath,
        linkedPullRequest: null,
        pullRequests: [],
        branchPullRequest: null,
        activeProviderThreadId: null,
        lineage: {
          parentThreadId: null,
          relationshipToParent: null,
          rootThreadId: t.id,
        },
        forkedFrom: null,
        createdAt,
        updatedAt,
        archivedAt: null,
        settledOverride: null,
        settledAt: null,
        lastVisitedAt: t.id === "thr-clamp-math" ? updatedAt : isoAgo(t.minutesAgo + 120),
        deletedAt: null,
      };

      insertThread.run(
        t.id,
        t.projectId,
        t.title,
        t.providerInstanceId,
        t.providerInstanceId,
        t.runtimeMode,
        t.interactionMode,
        createdAt,
        updatedAt,
        JSON.stringify(threadPayload),
      );

      const startedAt = new Date(Date.parse(updatedAt) - (t.runDurationMs ?? 43_000)).toISOString();
      const runPayload = {
        id: runId,
        threadId: t.id,
        ordinal: 1,
        providerInstanceId: t.providerInstanceId,
        modelSelection: t.modelSelection,
        providerThreadId: null,
        userMessageId: userMsgId,
        rootNodeId,
        activeAttemptId: null,
        status: runStatus,
        requestedAt: userAt,
        startedAt,
        completedAt,
        checkpointId: null,
        contextHandoffId: null,
      };
      insertRun.run(
        runId,
        t.id,
        t.providerInstanceId,
        t.providerInstanceId,
        runStatus,
        userAt,
        completedAt,
        JSON.stringify(runPayload),
      );

      const rootNodePayload = {
        id: rootNodeId,
        threadId: t.id,
        runId,
        parentNodeId: null,
        rootNodeId,
        kind: "root_turn",
        status: runStatus,
        countsForRun: true,
        providerThreadId: null,
        providerTurnId: null,
        nativeItemRef: null,
        runtimeRequestId: null,
        checkpointScopeId: null,
        startedAt,
        completedAt,
      };
      insertNode.run(
        rootNodeId,
        t.id,
        runId,
        null,
        rootNodeId,
        "root_turn",
        runStatus,
        null,
        startedAt,
        completedAt,
        JSON.stringify(rootNodePayload),
      );

      // User message + item
      const userMsgPayload = {
        createdBy: "user",
        creationSource: "web",
        id: userMsgId,
        threadId: t.id,
        runId,
        nodeId: rootNodeId,
        role: "user",
        text: t.userText,
        attachments: [],
        streaming: false,
        createdAt: userAt,
        updatedAt: userAt,
      };
      insertMsg.run(
        userMsgId,
        t.id,
        runId,
        rootNodeId,
        "user",
        userAt,
        userAt,
        JSON.stringify(userMsgPayload),
        t.userText,
      );
      const userItemId = `item-user-${t.id}`;
      insertItem.run(
        userItemId,
        t.id,
        runId,
        rootNodeId,
        0,
        "user_message",
        "completed",
        userAt,
        JSON.stringify({
          createdBy: "user",
          creationSource: "web",
          id: userItemId,
          threadId: t.id,
          runId,
          nodeId: rootNodeId,
          providerThreadId: null,
          providerTurnId: null,
          nativeItemRef: null,
          parentItemId: null,
          ordinal: 0,
          status: "completed",
          title: null,
          startedAt: userAt,
          completedAt: userAt,
          updatedAt: userAt,
          type: "user_message",
          messageId: userMsgId,
          inputIntent: "turn_start",
          text: t.userText,
          attachments: [],
        }),
      );
      insertPos.run(t.id, userItemId, 1_000_001);

      if (t.status === "completed") {
        const asstMsgId = `msg-asst-${t.id}`;
        const asstPayload = {
          createdBy: "agent",
          creationSource: "provider",
          id: asstMsgId,
          threadId: t.id,
          runId,
          nodeId: rootNodeId,
          role: "assistant",
          text: t.assistantText,
          attachments: [],
          streaming: false,
          createdAt: updatedAt,
          updatedAt,
        };
        insertMsg.run(
          asstMsgId,
          t.id,
          runId,
          rootNodeId,
          "assistant",
          updatedAt,
          updatedAt,
          JSON.stringify(asstPayload),
          t.assistantText,
        );
        const asstItemId = `item-asst-${t.id}`;
        insertItem.run(
          asstItemId,
          t.id,
          runId,
          rootNodeId,
          1,
          "assistant_message",
          "completed",
          updatedAt,
          JSON.stringify({
            id: asstItemId,
            threadId: t.id,
            runId,
            nodeId: rootNodeId,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            parentItemId: null,
            ordinal: 1,
            status: "completed",
            title: null,
            startedAt,
            completedAt: updatedAt,
            updatedAt,
            type: "assistant_message",
            messageId: asstMsgId,
            text: t.assistantText,
            streaming: false,
          }),
        );
        insertPos.run(t.id, asstItemId, 1_000_002);
      } else if (t.status === "approval") {
        const reqId = `req-${t.id}`;
        const childNodeId = `node-approval-${t.id}`;
        const cmdItemId = `item-cmd-${t.id}`;
        const appItemId = `item-approval-${t.id}`;
        insertNode.run(
          childNodeId,
          t.id,
          runId,
          rootNodeId,
          rootNodeId,
          "approval_request",
          "waiting",
          reqId,
          updatedAt,
          null,
          JSON.stringify({
            id: childNodeId,
            threadId: t.id,
            runId,
            parentNodeId: rootNodeId,
            rootNodeId,
            kind: "approval_request",
            status: "waiting",
            countsForRun: true,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            runtimeRequestId: reqId,
            checkpointScopeId: null,
            startedAt: updatedAt,
            completedAt: null,
          }),
        );
        insertReq.run(
          reqId,
          t.id,
          childNodeId,
          "command",
          updatedAt,
          JSON.stringify({
            id: reqId,
            nodeId: childNodeId,
            providerTurnId: null,
            nativeRequestRef: null,
            kind: "command",
            status: "pending",
            responseCapability: {
              type: "live",
              providerSessionId: `sess-${t.id}`,
            },
            createdAt: updatedAt,
            resolvedAt: null,
          }),
        );
        insertItem.run(
          cmdItemId,
          t.id,
          runId,
          rootNodeId,
          1,
          "command_execution",
          "waiting",
          updatedAt,
          JSON.stringify({
            id: cmdItemId,
            threadId: t.id,
            runId,
            nodeId: rootNodeId,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            parentItemId: null,
            ordinal: 1,
            status: "waiting",
            title: "Running npm test",
            startedAt: updatedAt,
            completedAt: null,
            updatedAt,
            type: "command_execution",
            input: t.command,
          }),
        );
        insertPos.run(t.id, cmdItemId, 1_000_002);
        insertItem.run(
          appItemId,
          t.id,
          runId,
          childNodeId,
          2,
          "approval_request",
          "waiting",
          updatedAt,
          JSON.stringify({
            id: appItemId,
            threadId: t.id,
            runId,
            nodeId: childNodeId,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            parentItemId: null,
            ordinal: 2,
            status: "waiting",
            title: null,
            startedAt: updatedAt,
            completedAt: null,
            updatedAt,
            type: "approval_request",
            requestId: reqId,
            requestKind: "command",
            prompt: t.command,
          }),
        );
        insertPos.run(t.id, appItemId, 1_000_003);
      } else if (t.status === "question") {
        const reqId = `req-${t.id}`;
        const childNodeId = `node-question-${t.id}`;
        const qItemId = `item-question-${t.id}`;
        insertNode.run(
          childNodeId,
          t.id,
          runId,
          rootNodeId,
          rootNodeId,
          "user_input_request",
          "waiting",
          reqId,
          updatedAt,
          null,
          JSON.stringify({
            id: childNodeId,
            threadId: t.id,
            runId,
            parentNodeId: rootNodeId,
            rootNodeId,
            kind: "user_input_request",
            status: "waiting",
            countsForRun: true,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            runtimeRequestId: reqId,
            checkpointScopeId: null,
            startedAt: updatedAt,
            completedAt: null,
          }),
        );
        insertReq.run(
          reqId,
          t.id,
          childNodeId,
          "user_input",
          updatedAt,
          JSON.stringify({
            id: reqId,
            nodeId: childNodeId,
            providerTurnId: null,
            nativeRequestRef: null,
            kind: "user_input",
            status: "pending",
            responseCapability: { type: "message" },
            createdAt: updatedAt,
            resolvedAt: null,
          }),
        );
        insertItem.run(
          qItemId,
          t.id,
          runId,
          childNodeId,
          1,
          "user_input_request",
          "completed",
          updatedAt,
          JSON.stringify({
            id: qItemId,
            threadId: t.id,
            runId,
            nodeId: childNodeId,
            providerThreadId: null,
            providerTurnId: null,
            nativeItemRef: null,
            parentItemId: null,
            ordinal: 1,
            status: "completed",
            title: null,
            startedAt: updatedAt,
            completedAt: updatedAt,
            updatedAt,
            type: "user_input_request",
            requestId: reqId,
            questions: [t.question],
          }),
        );
        insertPos.run(t.id, qItemId, 1_000_002);
      }
    }

    db.exec("COMMIT");
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {}
    throw err;
  } finally {
    db.close();
  }
}


const APPS = process.env.LOOPY_CAPTURE_APP
  ? [process.env.LOOPY_CAPTURE_APP]
  : ["/Applications/Loopy.app", "/Applications/Loopy (Beta).app"];
const WIDTH = 1440;
const HEIGHT = 900;
// A free port per run, so we can only ever attach to the instance we started.
let cdpPort = 0;
const getFreePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function resolveApp() {
  for (const app of APPS) {
    const name = path.basename(app, ".app");
    const bin = path.join(app, "Contents", "MacOS", name);
    if (fs.existsSync(bin)) return { bin, label: path.basename(app) };
  }
  throw new Error(`No Loopy app found at ${APPS.join(" or ")}.`);
}

// CGWindowList needs Swift; compile a tiny helper once.
function buildWindowIdTool(dir) {
  const src = path.join(dir, "winid.swift");
  const bin = path.join(dir, "winid");
  fs.writeFileSync(
    src,
    `import CoreGraphics
import Foundation
let pid = Int32(CommandLine.arguments[1])!
let list = CGWindowListCopyWindowInfo(.optionOnScreenOnly, kCGNullWindowID) as! [[String: Any]]
var best = 0; var area = 0.0
for w in list where (w[kCGWindowOwnerPID as String] as! Int32) == pid && (w[kCGWindowLayer as String] as! Int) == 0 {
  let b = w[kCGWindowBounds as String] as! [String: Any]
  let a = (b["Width"] as! Double) * (b["Height"] as! Double)
  if a > area { area = a; best = w[kCGWindowNumber as String] as! Int }
}
print(best)
`,
  );
  execFileSync("swiftc", ["-O", src, "-o", bin], { stdio: "ignore" });
  return bin;
}

// A plain gradient window parked behind Loopy. With the translucent sidebar on, the desktop shows
// through the window, so this keeps your real desktop and other windows out of the screenshots.
function buildBackdropTool(dir) {
  const src = path.join(dir, "backdrop.swift");
  const bin = path.join(dir, "backdrop");
  fs.writeFileSync(
    src,
    `import AppKit
func rgb(_ h: String) -> NSColor {
  let v = UInt32(h, radix: 16)!
  return NSColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
}
final class Fill: NSView {
  let a: NSColor, b: NSColor
  init(frame: NSRect, a: NSColor, b: NSColor) { self.a = a; self.b = b; super.init(frame: frame) }
  required init?(coder: NSCoder) { fatalError() }
  override func draw(_ r: NSRect) { NSGradient(starting: a, ending: b)!.draw(in: bounds, angle: 315) }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let frame = NSScreen.main!.frame
let w = NSWindow(contentRect: frame, styleMask: .borderless, backing: .buffered, defer: false)
w.contentView = Fill(frame: frame, a: rgb(CommandLine.arguments[1]), b: rgb(CommandLine.arguments[2]))
w.isOpaque = true
w.hasShadow = false
w.level = .normal
w.orderFrontRegardless()
app.run()
`,
  );
  execFileSync("swiftc", ["-O", src, "-o", bin], { stdio: "ignore" });
  return bin;
}

function launchApp(app, home) {
  const child = spawn(app.bin, [`--remote-debugging-port=${cdpPort}`, "--use-mock-keychain"], {
    // Pass nothing else through. A terminal inside Loopy sets T3CODE_HOME, which would open your real data.
    env: {
      PATH: "/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:/usr/local/bin",
      TMPDIR: process.env.TMPDIR,
      LANG: "en_US.UTF-8",
      SHELL: "/bin/zsh",
      HOME: home,
      T3CODE_DISABLE_AUTO_UPDATE: "true",
      T3CODE_TELEMETRY_ENABLED: "false",
    },
    stdio: "ignore",
  });
  return child;
}

async function connect() {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const browser = await chromium.connectOverCDP(`http://127.0.0.1:${cdpPort}`);
      const page = browser.contexts()[0]?.pages()[0];
      if (page) return { browser, page };
      await browser.close();
    } catch {}
    await sleep(500);
  }
  throw new Error("Loopy did not expose a debugging port in time.");
}

async function quit(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((r) => child.once("exit", r));
  child.kill("SIGTERM");
  await Promise.race([exited, sleep(8000)]);
  if (child.exitCode === null && child.signalCode === null) {
    child.kill("SIGKILL");
    await exited; // never return while the old process may still hold its database files
  }
}

async function setScheme(page, scheme) {
  await page.evaluate(() => {
    location.hash = "#/settings/appearance";
  });
  await page.getByRole("button", { name: `Use ${scheme} mode`, exact: true }).first().click();
  await sleep(600);
}

// Hide anything that would leak this machine's name or clutter the shot: provider error banners
// (the throwaway home has no agent logins) and the right-hand details panel.
async function cleanUi(page) {
  for (const btn of await page.locator('button[aria-label^="Dismiss"]').all()) {
    await btn.click({ timeout: 2000 }).catch(() => {});
  }
  if (await page.getByText("Open in VS Code").first().isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Toggle thread details panel" }).first().click();
    await sleep(300);
  }
  if (await page.getByText("Open a surface").first().isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Toggle right panel" }).first().click();
  }
  await sleep(500);
  const text = await page.evaluate(() => document.body.innerText);
  if (/anton|florendo/i.test(text)) throw new Error("A personal name is visible in the window; refusing to capture.");
}

async function applyAppearance(page, { translucent }) {
  await page.evaluate(() => {
    location.hash = "#/settings/appearance";
  });
  const dither = page.getByRole("switch", { name: "Dither", exact: true });
  await dither.waitFor({ timeout: 15_000 });
  if ((await dither.getAttribute("aria-checked")) === "true") await dither.click();
  const sidebar = page.getByRole("switch", { name: "Translucent sidebar", exact: true });
  if (((await sidebar.getAttribute("aria-checked")) === "true") !== translucent) await sidebar.click();
  await sleep(400);
  if (translucent) {
    // Glass opacity all the way down (most see-through).
    const thumb = page.getByRole("slider", { name: /glass opacity/i }).first();
    await thumb.focus();
    await page.keyboard.press("Home");
  }
  await sleep(500);
}

async function openThread(page, title, waitFor) {
  await page.evaluate(() => {
    location.hash = "#/";
  });
  await sleep(500);
  await page.getByText(title, { exact: true }).first().click();
  await page.getByText(waitFor).first().waitFor({ timeout: 15_000 });
  await sleep(700);
}

async function grab(winTool, pid, page, outPath) {
  await page.bringToFront();
  await page.mouse.move(WIDTH - 4, HEIGHT - 4); // park the pointer so no hover state shows
  await sleep(300);
  const id = execFileSync(winTool, [String(pid)], { encoding: "utf8" }).trim();
  if (!id || id === "0") throw new Error("Could not find the Loopy window. Is it on screen?");
  // -o: no drop shadow, -x: no sound. Captures only this window, at native Retina scale.
  execFileSync("screencapture", ["-x", "-o", "-l", id, outPath]);
}

// Serialise the live UI into a static, script-free HTML page that links one shared stylesheet.
// Returns { css, html } for the current screen.
async function snapshotUi(page) {
  return page.evaluate(async () => {
    let css = "";
    for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) {
      try {
        css += [...sheet.cssRules].map((r) => r.cssText).join("\n") + "\n";
      } catch {}
    }
    const root = document.documentElement.cloneNode(true);
    root.querySelectorAll("script, link, style, noscript, meta[http-equiv]").forEach((n) => n.remove());
    root.querySelectorAll("a[href]").forEach((n) => n.removeAttribute("href"));
    root.querySelectorAll("[autofocus]").forEach((n) => n.removeAttribute("autofocus"));
    // Inert removes everything from focus and input, which pointer-events:none alone does not.
    root.querySelector("body")?.setAttribute("inert", "");
    // Drop attributes that carry local paths (throwaway workspace locations).
    for (const el of root.querySelectorAll("*")) {
      for (const attr of [...el.attributes]) if (/\/(var\/folders|private|Users)\//.test(attr.value)) el.removeAttribute(attr.name);
    }
    return { css, html: root.outerHTML };
  });
}

// Copy the app's bundled fonts next to the stylesheet and point the CSS at them.
async function localiseFonts(page, css) {
  const urls = [...new Set([...css.matchAll(/url\("?(\/assets\/[^")]+\.woff2)"?\)/g)].map((m) => m[1]))];
  const assetsDir = path.join(MOCK_DIR, "assets");
  fs.mkdirSync(assetsDir, { recursive: true });
  for (const url of urls) {
    const base64 = await page.evaluate(async (u) => {
      const buf = new Uint8Array(await (await fetch(u)).arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(bin);
    }, url);
    fs.writeFileSync(path.join(assetsDir, path.basename(url)), Buffer.from(base64, "base64"));
    css = css.split(url).join(`assets/${path.basename(url)}`);
  }
  return css;
}

function writeMock(name, { html }) {
  const page =
    "<!doctype html>" +
    html.replace(
      "</head>",
      '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="app.css"><style>html,body{overflow:hidden!important;pointer-events:none!important;user-select:none!important}</style></head>',
    );
  fs.writeFileSync(path.join(MOCK_DIR, `${name}.html`), page);
}

async function openWorktreeMenu(page) {
  await page.evaluate(() => {
    location.hash = "#/";
  });
  await sleep(500);
  await page.getByRole("navigation", { name: "Threads" }).getByRole("button", { name: "New thread in loopy-site" }).click();
  await page.getByText("What should we build in").locator("visible=true").first().waitFor({ timeout: 15_000 });
  await cleanUi(page);
  await page.getByText("Current checkout").locator("visible=true").first().click({ timeout: 8000 });
  await page.getByText("New worktree").first().waitFor({ timeout: 8000 });
  await sleep(400);
}

async function main() {
  const app = resolveApp();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "loopy-site-native-"));
  const home = path.join(tmp, "home");
  const userdata = path.join(home, ".loopy", "userdata");
  fs.mkdirSync(userdata, { recursive: true });
  cdpPort = await getFreePort();
  SCREENS_DIR = path.join(tmp, "out-screens");
  MOCK_DIR = path.join(tmp, "out-mock");
  fs.mkdirSync(SCREENS_DIR, { recursive: true });
  const winTool = buildWindowIdTool(tmp);

  const wsDir = path.join(tmp, "workspaces");
  const workspaces = {
    loopySite: path.join(wsDir, "loopy-site"),
    billingApi: path.join(wsDir, "billing-api"),
    iosApp: path.join(wsDir, "ios-app"),
    docs: path.join(wsDir, "docs"),
  };
  initGitRepo(workspaces.loopySite, { "package.json": '{"name":"loopy-site","private":true}\n' });
  initGitRepo(
    workspaces.billingApi,
    {
      "package.json": '{"name":"billing-api","private":true}\n',
      "webhooks/idempotency.ts": "export function handleWebhook(id: string) { return id; }\n",
    },
    {
      "webhooks/idempotency.ts":
        "const seen = new Set<string>();\nexport function handleWebhook(id: string) {\n  if (seen.has(id)) return null;\n  seen.add(id);\n  return id;\n}\n",
    },
  );
  initGitRepo(workspaces.iosApp, { "Package.swift": "// swift-tools-version: 6.0\n" });
  initGitRepo(workspaces.docs, { "README.md": "# Loopy Docs\n" });

  let child;
  let browser;
  let backdrop;
  try {
    // Launch 1: let the app create and migrate its database, then quit.
    console.log(`Launching ${app.label} in an isolated home to create its database...`);
    child = launchApp(app, home);
    ({ browser } = await connect());
    await waitForMigrations(path.join(userdata, "statev2.sqlite"), 60_000);
    await sleep(1500);
    await browser.close().catch(() => {});
    await quit(child);

    // Seed while the app is closed, so in-flight demo threads stay live on the next launch.
    fs.rmSync(path.join(home, "Library", "Application Support", "loopy", "IndexedDB"), { recursive: true, force: true });
    fs.rmSync(path.join(home, "Library", "Application Support", "loopy", "Local Storage"), { recursive: true, force: true });
    fs.rmSync(path.join(home, "Library", "Application Support", "loopy", "Session Storage"), { recursive: true, force: true });
    const dbPath = path.join(userdata, "statev2.sqlite");
    execFileSync("node", ["--no-warnings", "-e", `const {DatabaseSync}=require("node:sqlite");const d=new DatabaseSync(${JSON.stringify(dbPath)});d.exec("DELETE FROM orchestration_events");d.close();`]);
    seedDatabase(dbPath, workspaces);
    fs.writeFileSync(
      path.join(userdata, "settings.json"),
      JSON.stringify({ onboardingCompletedAt: "2026-01-01T00:00:00.000Z" }, null, 2),
    );

    console.log("Relaunching with demo data...");
    child = launchApp(app, home);
    let page;
    ({ browser, page } = await connect());
    await page.evaluate(([w, h]) => {
      window.moveTo(60, 40);
      window.resizeTo(w, h);
    }, [WIDTH, HEIGHT]);
    await sleep(1000);

    // Onboarding screen on a fresh home: skip it.
    const skip = page.getByText("Start without an agent");
    if (await skip.isVisible().catch(() => false)) {
      await skip.click();
      await sleep(1500);
    }
    await page.getByText("Add ASCII mountains to the hero", { exact: true }).first().waitFor({ timeout: 30_000 });

    // Startup recovery cancels the in-flight demo runs (the approval would read "Cancelled").
    // Re-seed now that it has run, drop the client's cached snapshot, and reload.
    await sleep(2000);
    seedDatabase(dbPath, workspaces);
    execFileSync("node", ["--no-warnings", "-e", `const {DatabaseSync}=require("node:sqlite");const d=new DatabaseSync(${JSON.stringify(dbPath)});d.exec("DELETE FROM orchestration_events");d.close();`]);
    await page.evaluate(async () => {
      for (const db of (await indexedDB.databases?.()) ?? []) if (db.name) indexedDB.deleteDatabase(db.name);
      sessionStorage.clear();
    });
    await page.reload();
    await page.getByText("Add idempotency keys to webhooks", { exact: true }).first().waitFor({ timeout: 30_000 });
    const pid = child.pid;
    const backdropTool = buildBackdropTool(tmp);
    if (process.env.LOOPY_CAPTURE_HOLD) {
      await applyAppearance(page, { translucent: false });
      console.log("HOLD: app left running on CDP port", cdpPort);
      await sleep(Number(process.env.LOOPY_CAPTURE_HOLD) * 1000);
      return;
    }

    // Part 1: static snapshots of the real UI (solid sidebar, dither off).
    await applyAppearance(page, { translucent: false });
    fs.mkdirSync(MOCK_DIR, { recursive: true });
    let wroteCss = false;
    for (const scheme of ["light", "dark"]) {
      await setScheme(page, scheme);
      const views = [
        ["thread", async () => openThread(page, "Add ASCII mountains to the hero", "Static first frame renders before hydration")],
        ["approval", async () => openThread(page, "Add idempotency keys to webhooks", "Waiting for approval")],
        ["worktree", async () => openWorktreeMenu(page)],
      ];
      for (const [name, open] of views) {
        await open();
        if (name !== "worktree") await cleanUi(page);
        const snap = await snapshotUi(page);
        if (!wroteCss) {
          fs.writeFileSync(path.join(MOCK_DIR, "app.css"), await localiseFonts(page, snap.css));
          wroteCss = true;
        }
        writeMock(`${name}-${scheme}`, snap);
        if (name === "worktree") await page.keyboard.press("Escape");
      }
      console.log(`Snapshotted ${scheme} UI.`);
    }

    // Part 2: native-window screenshots for the hero (translucent sidebar over a clean backdrop).
    await applyAppearance(page, { translucent: true });
    for (const scheme of ["dark", "light"]) {
      const suffix = scheme === "dark" ? "-dark" : "";
      backdrop?.kill();
      backdrop = spawn(backdropTool, scheme === "dark" ? ["2b2b30", "0d0d10"] : ["e9e9ec", "bdbdc4"], { stdio: "ignore" });
      await sleep(800);
      await setScheme(page, scheme);
      await openThread(page, "Add ASCII mountains to the hero", "Static first frame renders before hydration");
      await cleanUi(page);
      await grab(winTool, pid, page, path.join(SCREENS_DIR, `app${suffix}.png`));
      console.log(`Captured ${scheme} screenshot.`);
    }

    // Everything succeeded: verify the bundle, then replace the real folders.
    const expected = ["app.css", ...["thread", "approval", "worktree"].flatMap((v) => [`${v}-light.html`, `${v}-dark.html`])];
    const missing = expected.filter((f) => !fs.existsSync(path.join(MOCK_DIR, f)));
    if (missing.length || !fs.existsSync(path.join(SCREENS_DIR, "app.png")) || !fs.existsSync(path.join(SCREENS_DIR, "app-dark.png"))) {
      throw new Error(`Incomplete capture, leaving public/ untouched. Missing: ${missing.join(", ") || "screenshots"}`);
    }
    fs.rmSync(FINAL_MOCK_DIR, { recursive: true, force: true });
    fs.cpSync(MOCK_DIR, FINAL_MOCK_DIR, { recursive: true });
    fs.mkdirSync(FINAL_SCREENS_DIR, { recursive: true });
    for (const f of ["app.png", "app-dark.png"]) fs.copyFileSync(path.join(SCREENS_DIR, f), path.join(FINAL_SCREENS_DIR, f));
    console.log(`Done (${app.label}): public/screens/app*.png and public/mock/.`);
  } finally {
    backdrop?.kill();
    await browser?.close().catch(() => {});
    if (child) await quit(child);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
