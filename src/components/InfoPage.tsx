import Link from "next/link";
import type { ReactNode } from "react";

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="policy-copy">
      <Link href="/">← FBScore home</Link>
      <h1>{title}</h1>
      {children}
    </article>
  );
}

export function PublicReport({ removal = false }: { removal?: boolean }) {
  const params = new URLSearchParams({
    title: removal ? "Content removal request" : "FBScore feedback",
    body: [
      "Public page URL (remove sensitive query parameters)",
      removal ? "Material to review and public source link" : "What happened",
      removal ? "Reason for removal and requested action" : "Expected result",
      "Please keep all private information out of this public report.",
    ].join("\n\n"),
  });
  return (
    <section className="info-panel">
      <strong>GitHub issues are public</strong>
      <p>Your GitHub account name and report will be visible to anyone. Leave out contact details, confidential evidence, credentials and personal documents. You can review the draft before posting.</p>
      <a className="info-button" href={"https://github.com/rajnish-portal/FBSCORE/issues/new?" + params}>
        Draft a public {removal ? "removal request" : "report"} ↗
      </a>
    </section>
  );
}
