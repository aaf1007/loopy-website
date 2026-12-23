#!/usr/bin/env node
/**
 * Captures Retina screenshots of the REAL packaged Loopy desktop app (Electron window, native
 * traffic lights included), in the Loopy theme, light and dark.
 *
 * Isolation: the app is launched with a throwaway HOME and a clean environment, so it has its own
 * data dir, its own server port and its own single-instance lock. Your live Loopy session is never
 * touched or captured; only seeded demo projects appear.
 *
 * Needs: Node.js 22.16 or later (node:sqlite), macOS, /Applications/Loopy.app (or "Loopy (Beta).app"), Screen Recording permission
 * for the terminal. Set LOOPY_CAPTURE_APP to the path of another build, such as a release candidate. Output:
 *   public/screens/app[-dark].png        native-window screenshots (hero)
 *   public/mock/{thread,approval,worktree,profiles,bots,workflow}-{light,dark}.html + app.css + assets/
 *     static snapshots of the real app UI (its own markup and stylesheet), shown in iframes
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as net from "node:net";
import * as os from "node:os";
import * as path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";
import sharp from "sharp";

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
  const claudeModel = { instanceId: "claudeAgent", model: "claude-sonnet-5-5" };
  const codexModel = { instanceId: "codex", model: "gpt-6-astra" };
  const opusModel = { instanceId: "claudeAgent", model: "claude-opus-5-5" };

  const projects = [
    {
      id: "proj-storefront",
      title: "storefront",
      workspaceRoot: workspaces.storefront,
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
      projectId: "proj-storefront",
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
      id: "thr-canvas",
      parentId: "thr-clamp-math",
      projectId: "proj-storefront",
      title: "Draw the canvas",
      providerInstanceId: "claudeAgent",
      modelSelection: claudeModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "feat/mountains-canvas",
      worktreePath: workspaces.canvasWorktree,
      minutesAgo: 3,
      status: "completed",
      userText: "Draw the ASCII mountain field on a canvas that pauses off-screen.",
      assistantText: "The canvas draws the field and pauses when it leaves the viewport.",
      runDurationMs: 9_300,
    },
    {
      id: "thr-fallback",
      parentId: "thr-clamp-math",
      projectId: "proj-storefront",
      title: "Add a static fallback",
      providerInstanceId: "codex",
      modelSelection: codexModel,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: "feat/mountains-fallback",
      worktreePath: workspaces.fallbackWorktree,
      minutesAgo: 2,
      status: "completed",
      userText: "Render a static first frame before the canvas hydrates.",
      assistantText: "The first frame now renders on the server, so there is no flash.",
      runDurationMs: 7_700,
    },
    {
      id: "thr-hero-perf",
      projectId: "proj-storefront",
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
      DELETE FROM orchestration_v2_projection_subagents;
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

    // The sidebar counts a thread's agents from this table, not from the child threads.
    const insertSubagent = db.prepare(`
      INSERT INTO orchestration_v2_projection_subagents (
        subagent_id, thread_id, run_id, parent_node_id, provider, driver, provider_instance_id,
        child_thread_id, origin, status, started_at, completed_at, updated_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'app_owned', 'completed', ?, ?, ?, ?)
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
        createdBy: t.parentId ? "agent" : "user",
        creationSource: t.parentId ? "mcp" : "web",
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
          parentThreadId: t.parentId ?? null,
          relationshipToParent: t.parentId ? "subagent" : null,
          rootThreadId: t.parentId ?? t.id,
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

      if (t.parentId) {
        const subagent = {
          id: `node-agent-${t.id}`,
          threadId: t.parentId,
          runId: `run-${t.parentId}`,
          parentNodeId: `node-root-${t.parentId}`,
          origin: "app_owned",
          createdBy: "agent",
          driver: t.providerInstanceId,
          providerInstanceId: t.providerInstanceId,
          providerThreadId: null,
          childThreadId: t.id,
          nativeTaskRef: null,
          prompt: t.userText,
          title: t.title,
          model: t.modelSelection.model,
          status: "completed",
          result: t.assistantText,
          startedAt,
          completedAt,
          updatedAt,
        };
        insertSubagent.run(
          subagent.id,
          subagent.threadId,
          subagent.runId,
          subagent.parentNodeId,
          t.providerInstanceId,
          t.providerInstanceId,
          t.providerInstanceId,
          t.id,
          startedAt,
          completedAt,
          updatedAt,
          JSON.stringify(subagent),
        );
      }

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
let appPid = 0;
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
    cwd: home,
    // Pass nothing else through. A terminal inside Loopy sets T3CODE_HOME, which would open your real data.
    env: {
      PATH: "/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:/usr/local/bin",
      TMPDIR: process.env.TMPDIR,
      LANG: "en_US.UTF-8",
      SHELL: "/bin/zsh",
      HOME: home,
      T3CODE_ENVIRONMENT_LABEL: "MacBook",
      T3CODE_DISABLE_AUTO_UPDATE: "true",
      T3CODE_TELEMETRY_ENABLED: "false",
    },
    stdio: "ignore",
  });
  appPid = child.pid;
  return child;
}

// Stop before seeding if the app opened anything in your real Loopy data.
function assertIsolated() {
  const real = os.homedir();
  const processes = execFileSync("ps", ["-axo", "pid=,ppid="], { encoding: "utf8" })
    .trim()
    .split("\n")
    .map((line) => line.trim().split(/\s+/).map(Number));
  const pids = new Set([appPid]);
  for (let size = 0; size !== pids.size; ) {
    size = pids.size;
    for (const [pid, parent] of processes) if (pids.has(parent)) pids.add(pid);
  }
  // lsof exits 1 when a short-lived child is already gone, but still lists the rest.
  const { stdout: open } = spawnSync("lsof", ["-Fn", "-p", [...pids].join(",")], { encoding: "utf8" });
  if (!open?.includes(`p${appPid}\n`)) throw new Error("Could not check which files Loopy has open.");
  const leaks = open
    .split("\n")
    .map((line) => line.slice(1))
    .filter((file) =>
      [".loopy", ".t3", "Library/Application Support/loopy", ".claude", ".codex"].some((dir) =>
        file.startsWith(path.join(real, dir)),
      ),
    );
  if (leaks.length) throw new Error(`Loopy opened real data:\n${leaks.join("\n")}`);
  console.log(`Isolated: ${pids.size} processes, none using your Loopy data.`);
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

// Refuse to save anything that names this machine, its user or a home folder.
const ownNames = [os.userInfo().username, os.hostname().replace(/\.local$/, "")];
try {
  ownNames.push(execFileSync("scutil", ["--get", "ComputerName"], { encoding: "utf8" }).trim());
  ownNames.push(...execFileSync("id", ["-F"], { encoding: "utf8" }).trim().split(/\s+/));
} catch {}
function assertPrivate(text) {
  const lower = text.toLowerCase();
  if (/\/users\/|\/var\/folders\//.test(lower) || ownNames.some((name) => name && lower.includes(name.toLowerCase())))
    throw new Error("A personal name or local path is visible; refusing to capture.");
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
  assertPrivate(await page.evaluate(() => document.body.innerText));
}

async function applyAppearance(page, { translucent }) {
  await page.evaluate(() => {
    location.hash = "#/settings/appearance";
  });
  const sidebar = page.getByRole("switch", { name: "Translucent sidebar", exact: true });
  await sidebar.waitFor({ timeout: 15_000 });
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

// The hero thread, with its two worktree agents listed under it.
async function openMountains(page) {
  await openThread(page, "Add ASCII mountains to the hero", "Static first frame renders before hydration");
  const agent = page.getByText("Draw the canvas", { exact: true }).first();
  if (!(await agent.isVisible())) await page.getByRole("button", { name: /^2 (agents|done)/ }).first().click();
  await agent.waitFor();
}

async function grab(winTool, pid, page, outPath) {
  await page.bringToFront();
  await page.mouse.move(WIDTH - 4, HEIGHT - 4); // park the pointer so no hover state shows
  await sleep(300);
  const id = execFileSync(winTool, [String(pid)], { encoding: "utf8" }).trim();
  if (!id || id === "0") throw new Error("Could not find the Loopy window. Is it on screen?");
  // -o: no drop shadow, -x: no sound. Captures only this window, at native Retina scale.
  const { status } = spawnSync("screencapture", ["-x", "-o", "-l", id, outPath], { stdio: "ignore" });
  if (status === 0) return;
  // The app's own view of the window: the same pixels, without the macOS buttons or see-through sidebar.
  console.warn("No Screen Recording permission: saving the window's contents without the macOS buttons.");
  await applyAppearance(page, { translucent: false });
  await openMountains(page);
  await cleanUi(page);
  await page.screenshot({ path: outPath });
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
    // Typed text lives in properties, which a clone's markup leaves out.
    const fields = root.querySelectorAll("input, textarea");
    document.querySelectorAll("input, textarea").forEach((field, i) => {
      if (field.localName === "textarea") fields[i].textContent = field.value;
      else fields[i].setAttribute("value", field.value);
    });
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

// Copy the bundled fonts and images that `text` uses into public/mock/assets and point `text` at them.
async function localiseAssets(page, text) {
  const urls = new Set(text.match(/(?<=["'(]|&quot;)\/assets\/[^"')?#]+\.(?:woff2|webp|png|svg)/g));
  const assetsDir = path.join(MOCK_DIR, "assets");
  fs.mkdirSync(assetsDir, { recursive: true });
  for (const url of urls) {
    const base64 = await page.evaluate(async (u) => {
      const buf = new Uint8Array(await (await fetch(u)).arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(bin);
    }, url);
    const file = path.join(assetsDir, path.basename(url));
    fs.writeFileSync(file, Buffer.from(base64, "base64"));
    // Avatar sheets ship far larger than the 44px they are shown at.
    if (file.endsWith(".png")) execFileSync("sips", ["-Z", "400", file], { stdio: "ignore" });
    text = text.split(url).join(`assets/${path.basename(url)}`);
  }
  return text;
}

function writeMock(name, html) {
  assertPrivate(html);
  const page =
    "<!doctype html>" +
    html.replace(
      "</head>",
      '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="app.css"><style>html,body{overflow:hidden!important;pointer-events:none!important;user-select:none!important}*{content-visibility:visible!important}</style></head>',
    );
  fs.writeFileSync(path.join(MOCK_DIR, `${name}.html`), page);
}

async function openWorktreeMenu(page) {
  await page.evaluate(() => {
    location.hash = "#/";
  });
  await sleep(500);
  await page.getByRole("navigation", { name: "Threads" }).getByRole("button", { name: "New thread in storefront" }).click();
  await page.getByText("What should we build in").locator("visible=true").first().waitFor({ timeout: 15_000 });
  await cleanUi(page);
  await page.getByText("Current checkout").locator("visible=true").first().click({ timeout: 8000 });
  await page.getByText("New worktree").first().waitFor({ timeout: 8000 });
  await sleep(400);
}

// Sample profiles, bots and a workflow, made with the app's own controls.
async function addSamples(page) {
  const dialog = page.getByRole("dialog").last();
  for (const [name, projects] of [
    ["Client work", ["storefront", "billing-api"]],
    ["Side projects", ["ios-app", "docs"]],
  ]) {
    await page.getByRole("button", { name: "New project profile" }).first().click();
    await dialog.getByLabel("Name").fill(name);
    for (const project of projects) await dialog.getByText(project, { exact: true }).click();
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.waitFor({ state: "hidden" });
  }
  await page.getByRole("button", { name: "All projects" }).first().click();
  for (const [name, otter, soul] of [
    ["Release Pip", "Pip", "Draft release notes from merged pull requests. Ask before publishing."],
    [
      "Jira Scout",
      "Scout",
      "Prepare up to three stand-up bullets. Link Jira tickets and flag blockers first.\n\nWhen I ask about code, compare the current diff to the tickets. Ask before making any changes.",
    ],
  ]) {
    await page.getByRole("button", { name: "New bot" }).first().click();
    await dialog.getByLabel("Name").fill(name);
    await dialog.getByLabel(otter, { exact: true }).click();
    await dialog.getByLabel("Soul").fill(soul);
    await dialog.getByRole("button", { name: "Create bot" }).click();
    await page.getByRole("button", { name: `Open ${name} Home` }).waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  }
  await openCanvas(page);
  await drawReviewLoop(page);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await dialog.getByLabel("Workflow name").fill("Checkout review");
  await dialog.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText("Saved", { exact: true }).first().waitFor();
}

async function openCanvas(page) {
  await page.getByRole("button", { name: "Workflows", exact: true }).first().click();
  await page.getByRole("button", { name: "New workflow" }).first().click();
  await page.getByRole("dialog").last().getByText("storefront", { exact: true }).click();
  await page.getByText("Start from scratch").click();
  await page.getByRole("button", { name: "Add node" }).waitFor();
}

// The review loop from docs/user/studio.md in the app repo.
async function drawReviewLoop(page) {
  const node = (name) => page.locator(".react-flow__node").filter({ hasText: name });
  async function drag(from, to) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
    await sleep(250);
  }
  async function port(name, id) {
    const box = await node(name).locator(`[data-handleid="${id}"]`).boundingBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }
  for (const [kind, name, text, x, y] of [
    ["Agent", "Draft plan", "Check shipping edge cases.", 730, 200],
    ["Approval", "Review plan", "", 730, 370],
    ["Agent", "Implement", "Update rates and run tests.", 560, 560],
    ["Agent", "Revise plan", "Address review feedback.", 900, 560],
  ]) {
    await page.getByRole("button", { name: "Add node" }).click();
    await page.getByRole("dialog").getByRole("button", { name: kind, exact: true }).click();
    await page.getByLabel("Name", { exact: true }).fill(name);
    if (text) await page.getByLabel("Instructions", { exact: true }).fill(text);
    await page.getByRole("button", { name: "Close", exact: true }).last().click();
    await sleep(300);
    const box = await node(name).boundingBox();
    await drag({ x: box.x + 130, y: box.y + 36 }, { x, y });
  }
  for (const [from, id, to] of [
    ["Draft plan", "next", "Review plan"],
    ["Review plan", "first", "Implement"],
    ["Review plan", "second", "Revise plan"],
    ["Revise plan", "next", "Review plan"],
  ])
    await drag(await port(from, id), await port(to, "in"));
  if ((await page.locator(".react-flow__edge").count()) !== 4) throw new Error("The sample workflow is missing a connection.");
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
    storefront: path.join(wsDir, "storefront"),
    canvasWorktree: path.join(wsDir, "worktrees", "mountains-canvas"),
    fallbackWorktree: path.join(wsDir, "worktrees", "mountains-fallback"),
    billingApi: path.join(wsDir, "billing-api"),
    iosApp: path.join(wsDir, "ios-app"),
    docs: path.join(wsDir, "docs"),
  };
  initGitRepo(workspaces.storefront, { "package.json": '{"name":"storefront","private":true}\n' });
  for (const [branch, dir] of [
    ["feat/mountains-canvas", workspaces.canvasWorktree],
    ["feat/mountains-fallback", workspaces.fallbackWorktree],
  ]) {
    execFileSync("git", ["worktree", "add", "-b", branch, dir], { cwd: workspaces.storefront, stdio: "ignore" });
  }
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
    assertIsolated();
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
      console.log("HOLD: app left running on CDP port", cdpPort);
      await sleep(Number(process.env.LOOPY_CAPTURE_HOLD) * 1000);
      return;
    }

    // Part 1: static snapshots of the real UI (solid sidebar).
    await applyAppearance(page, { translucent: false });
    fs.mkdirSync(MOCK_DIR, { recursive: true });
    await page.evaluate(() => {
      location.hash = "#/";
    });
    await cleanUi(page);
    await addSamples(page);
    const workflowHash = new URL(page.url()).hash;
    for (const scheme of ["light", "dark"]) {
      await setScheme(page, scheme);
      const views = [
        ["thread", async () => openMountains(page)],
        ["approval", async () => openThread(page, "Add idempotency keys to webhooks", "Waiting for approval")],
        ["worktree", async () => openWorktreeMenu(page)],
        [
          "profiles",
          async () => {
            await openMountains(page);
            await cleanUi(page);
            await page.getByRole("button", { name: "Project profiles" }).click();
            await page.getByRole("dialog", { name: "Project profiles" }).waitFor();
          },
        ],
        [
          "bots",
          async () => {
            await page.keyboard.press("Escape");
            await page.getByRole("button", { name: "Options for Jira Scout" }).click();
            await page.getByRole("menuitem", { name: "Edit bot" }).click();
            await page.getByLabel("Soul").waitFor();
          },
        ],
        [
          "workflow",
          async () => {
            await page.keyboard.press("Escape");
            await page.evaluate((hash) => {
              location.hash = hash;
            }, workflowHash);
            await page.getByText("Revise plan").waitFor();
          },
        ],
      ];
      let css;
      for (const [name, open] of views) {
        await open();
        if (name === "thread" || name === "approval") await cleanUi(page);
        await sleep(500);
        const snap = await snapshotUi(page);
        css = snap.css;
        writeMock(`${name}-${scheme}`, await localiseAssets(page, snap.html));
        if (name === "worktree") await page.keyboard.press("Escape");
      }
      // Some screens load their styles on first use, so keep the stylesheet from the last one.
      if (scheme === "light") fs.writeFileSync(path.join(MOCK_DIR, "app.css"), await localiseAssets(page, css));
      console.log(`Snapshotted ${scheme} UI.`);
    }

    // Part 2: native-window screenshots for the hero (translucent sidebar over a clean backdrop).
    for (const scheme of ["dark", "light"]) {
      await applyAppearance(page, { translucent: true });
      const suffix = scheme === "dark" ? "-dark" : "";
      backdrop?.kill();
      backdrop = spawn(backdropTool, scheme === "dark" ? ["2b2b30", "0d0d10"] : ["e9e9ec", "bdbdc4"], { stdio: "ignore" });
      await sleep(800);
      await setScheme(page, scheme);
      await openMountains(page);
      await cleanUi(page);
      await grab(winTool, pid, page, path.join(SCREENS_DIR, `app${suffix}.png`));
      console.log(`Captured ${scheme} screenshot.`);
    }

    // Everything succeeded: verify the bundle, then replace the real folders.
    const expected = ["app.css", ...["thread", "approval", "worktree", "profiles", "bots", "workflow"].flatMap((v) => [`${v}-light.html`, `${v}-dark.html`])];
    const missing = expected.filter((f) => !fs.existsSync(path.join(MOCK_DIR, f)));
    if (missing.length || !fs.existsSync(path.join(SCREENS_DIR, "app.png")) || !fs.existsSync(path.join(SCREENS_DIR, "app-dark.png"))) {
      throw new Error(`Incomplete capture, leaving public/ untouched. Missing: ${missing.join(", ") || "screenshots"}`);
    }
    fs.rmSync(FINAL_MOCK_DIR, { recursive: true, force: true });
    fs.cpSync(MOCK_DIR, FINAL_MOCK_DIR, { recursive: true });
    fs.mkdirSync(FINAL_SCREENS_DIR, { recursive: true });
    for (const f of ["app.png", "app-dark.png"]) {
      await sharp(path.join(SCREENS_DIR, f)).png({ palette: true, quality: 95, effort: 10 }).toFile(path.join(FINAL_SCREENS_DIR, f));
    }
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
