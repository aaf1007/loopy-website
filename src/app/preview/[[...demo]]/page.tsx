import { ArrowUpRight, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { site } from "@/lib/site";
import { CopyPrompt, DemoPlayer } from "../demo-controls";
import { demos } from "../demos";

type Props = PageProps<"/preview/[[...demo]]">;

export function generateStaticParams() {
  return [{ demo: [] }, ...demos.map(({ id }) => ({ demo: [id] }))];
}

async function selectedDemo(params: Props["params"]) {
  const { demo } = await params;
  if (!demo) return demos[0];
  return demos.find(({ id }) => id === demo.join("/")) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const demo = await selectedDemo(params);
  return {
    title: `Loopy Preview · ${demo.title}`,
    description: `${demo.outcome}. Watch the sample project, follow the steps and check Mac build availability.`,
  };
}

const linkStyle =
  "inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-navy hover:underline underline-offset-4";

export default function PreviewPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="px-4 pt-4 pb-7 sm:px-10 sm:pt-6 sm:pb-10" role="status">
          <p className="mb-3 flex min-h-10 items-center text-sm text-navy-soft">Loading demo…</p>
          <div className="aspect-[1160/670] rounded-md bg-surface" />
        </div>
      }
    >
      <SelectedDemo params={params} />
    </Suspense>
  );
}

async function SelectedDemo({ params }: Pick<Props, "params">) {
  const demo = await selectedDemo(params);
  const { id, title, caption, duration, aspectRatio } = demo;
  return (
    <section aria-label={title} className="page-enter px-4 pt-4 pb-7 sm:px-10 sm:pt-6 sm:pb-10">
      <DemoPlayer key={id} demo={{ id, title, caption, duration, aspectRatio }} />
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-2xl font-semibold tracking-tight text-balance">{demo.outcome}</h2>
        <a className={linkStyle} href={`${site.github}/blob/main/${demo.docs}`}>
          {id === "vscode" ? "Extension setup" : "Read the docs"} <ArrowUpRight className="size-4" />
        </a>
      </div>
      <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-navy-soft">
        {demo.steps.map((step) => (
          <li className="pl-1" key={step}>
            {step}
          </li>
        ))}
      </ol>
      {demo.prompt && <CopyPrompt prompt={demo.prompt} />}
      {demo.related && (
        <Link className={`${linkStyle} mt-3`} href={`${site.preview}/${demo.related.id}`}>
          <Play className="size-4" /> {demo.related.label}
        </Link>
      )}
    </section>
  );
}
