import { CodeXml, FileDiff, GitBranch, Workflow, type LucideIcon } from "lucide-react";

export type Demo = {
  id: string;
  title: string;
  icon: LucideIcon;
  status: "In development" | "In Preview" | "Separate extension" | "In Stable";
  duration: string;
  aspectRatio: string;
  caption: string;
  outcome: string;
  steps: string[];
  prompt?: string;
  related?: { id: string; label: string };
  docs: string;
};

// "In Stable" entries were checked against the v0.4.0 candidate, commit b1181451216.
export const demos: Demo[] = [
  {
    id: "worktree-threads",
    title: "Worktree threads",
    icon: GitBranch,
    status: "In Stable",
    duration: "0:16",
    aspectRatio: "1184 / 672",
    caption: "Sample project · Two branches, one coordinator",
    outcome: "Review each agent’s changes from the sidebar",
    steps: [
      "Expand the agent count under Free shipping. Each agent works in its own checkout on a separate branch.",
      "Open the Shipping rule child thread from the sidebar. Review the change on feat/shipping, then open Boundary tests to see what happens at $49.99, $50 and $50.01.",
      "Select Free shipping to return to the coordinator. You can reopen either finished thread without switching checkouts. In a project, open Changes in the child thread to inspect its diff.",
    ],
    prompt:
      "Use two agents in separate worktrees. Have one add free shipping on orders of $50 or more and the other write boundary tests. Keep this thread as coordinator. Don’t push or merge.",
    related: { id: "edit-diff", label: "Watch a separate diff review" },
    docs: "docs/user/thread-sidebar.md#group-threads-by-project",
  },
  {
    id: "studio",
    title: "Workflows",
    icon: Workflow,
    status: "In Stable",
    duration: "0:19",
    aspectRatio: "1160 / 672",
    caption: "Sample project · Running a workflow needs Labs",
    outcome: "Send revised plans back for approval",
    steps: [
      "Open Workflows from the sidebar, choose New workflow, pick a project, then choose Start from scratch. On the canvas, choose Add node → Agent and name it Draft plan. Add an Approval named Review plan and two more agents named Implement and Revise plan.",
      "Select Draft plan and set Next step to Review plan, or drag from the bottom of one step to the top of the next. Route Approve to Implement and Revise to Revise plan. Connect Revise plan back to Review plan.",
      "Choose Save and name the workflow. Later edits save automatically. Saving the design doesn’t start a run.",
      "Running a workflow is a Labs feature, off by default. Turn on Settings → Labs → Workflows, then choose Run workflow. Ask for a shipping plan, request a revision, then approve the revised plan.",
    ],
    docs: "docs/user/studio.md#sketch-a-review-loop",
  },
  {
    id: "edit-diff",
    title: "Editable diffs",
    icon: FileDiff,
    status: "In Stable",
    duration: "0:13",
    aspectRatio: "540 / 282",
    caption: "Sample project · A separate shipping rule edit",
    outcome: "Adjust the shipping rule before committing",
    steps: [
      "Open Changes beside the thread. Choose the pencil next to shipping.ts, then select File to see the full function.",
      "Try simplifying the condition so orders of $50 or more ship free. Loopy saves the working file automatically.",
      "Switch to Diff to check that smaller orders still cost $5 to ship. Choose Done to return to review.",
    ],
    docs: "docs/user/source-control.md#edit-a-change",
  },
  {
    id: "vscode",
    title: "VS Code",
    icon: CodeXml,
    status: "Separate extension",
    duration: "1:10",
    aspectRatio: "1440 / 1010",
    caption: "Sample project · Extension walkthrough",
    outcome: "Review a checkpoint in VS Code",
    steps: [
      "In VS Code, choose Extensions: Install from VSIX… to install the extension separately. The extension uses the regular Loopy profile by default and isn’t included in the Preview DMG. Open a trusted local project in VS Code.",
      "In Loopy, create a pairing code in Settings → Sharing & access with View environment and Operate tasks. Choose Enter pairing code in the extension.",
      "Select the shipping function, right-click and choose Send to Loopy. Ask for free shipping at $50, send the draft and review the approval request.",
      "After approving the edit, open the checkpoint under the reply. Select shipping.ts to compare the before and after snapshots in VS Code.",
    ],
    docs: "apps/vscode/README.md",
  },
];
