import Link from "next/link";

const policies = {
  terms: [
    ["About FBScore", "FBScore is an independent football dashboard built for learning and portfolio use. It has no official affiliation with clubs, players, leagues or governing bodies. You can browse without an account."],
    ["Using this site", "Use the site lawfully. Do not interfere with the service, attempt unauthorised changes or use it to redistribute a bulk sports feed. These terms do not give you a licence to reuse third-party content."],
    ["Scores and availability", "SportScore supplies football data. Some competitions use saved snapshots. Scores, statistics and schedules can be delayed, incomplete or incorrect. Check official sources before making decisions. Features and coverage may change or be unavailable."],
    ["Images, news and links", "Third-party marks, photos and articles belong to their respective owners. News links open external publishers, including ESPN, whose own terms apply. A listing does not imply endorsement."],
    ["Changes and concerns", "We will update this page when the terms change. Nothing here limits rights that cannot legally be excluded. For corrections or content removal, identify the page and material concerned."],
  ],
  privacy: [
    ["Browsing", "FBScore is an independent learning project. You can browse without registering, entering payment information or sharing a precise location. Times are displayed using your device settings."],
    ["On your device", "Dashboard widget preferences are saved in local storage until you change them or clear site data. Clearing site data may reset other preferences on this browser. FBScore does not currently add advertising trackers."],
    ["Network requests", "GitHub Pages serves the website. Supabase provides football data and updates. External image hosts, including TheSports and ESPN image services, may receive requests when you view a page. These services may receive your IP address, browser information, request time and requested URL for delivery, reliability and security."],
    ["Retention and links", "Hosting and image providers manage their own logs and retention periods. Opening external links takes you to services with their own privacy policies. GitHub also processes information you choose to provide when contacting the developer."],
    ["Your choices", "You can clear local storage in your browser. For privacy questions, corrections or removal requests, identify the relevant page without sharing sensitive details publicly. We will revise this notice if our practices change."],
  ],
};

export function Policy({ kind }: { kind: keyof typeof policies }) {
  return (
    <article className="policy-copy">
      <Link href="/">← FBScore home</Link>
      <h1>{kind === "terms" ? "Terms of use" : "Privacy policy"}</h1>
      <p>Updated 15 December 2026</p>
      {policies[kind].map(([heading, body]) => (
        <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
      ))}
      <h2>Contact</h2>
      <p>Find the developer on <a href="https://github.com/rajnish-portal">GitHub</a>. Public issues are visible to everyone. Please keep personal information out of them.</p>
    </article>
  );
}
