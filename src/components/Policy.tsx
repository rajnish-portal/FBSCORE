import Link from "next/link";
import { InfoPage } from "./InfoPage";

const titles = {
  terms: "Terms of use", privacy: "Privacy policy", cookies: "Cookies and local storage",
  advertising: "Advertising disclosure", sources: "Data sources and artwork",
};

const policies = {
  terms: [
    ["Who runs FBScore", "Rajnish maintains this independent football dashboard as a learning project. Anyone can browse without an account. No league, club, player or governing body endorses FBScore."],
    ["Using the service", "Use FBScore lawfully. Do not disrupt the site, try to alter official records, bypass access restrictions or use the dashboard to redistribute a bulk data feed."],
    ["Scores and decisions", "Match times use your device settings. Scores, lineups and standings may be delayed, incomplete or corrected. Check official organisers for results and schedule changes before making travel or financial decisions. FBScore does not provide betting advice."],
    ["Rights and reuse", "Competition and club names identify the subjects of reporting. Names, marks, artwork, software and data may have different rights holders. Access does not grant permission to reuse protected material. Separate open-source licences and rights provided by law still apply."],
    ["Links and availability", "Linked websites have their own terms. FBScore does not control them. We may change or suspend features when coverage, rights or availability change. Nothing in these terms limits rights or remedies that cannot lawfully be excluded."],
    ["Changes", "Material changes will be published here with a revised date. You can report mistakes, privacy concerns and disputed material through the links below."],
  ],
  privacy: [
    ["Who handles information", "Rajnish maintains FBScore. Browsing does not require a name, email, payment information or precise location. Dates and times are formatted on your device."],
    ["Site delivery", "The public site uses GitHub Pages for hosting and Supabase for football data. Requests can include an IP address, browser information, time, requested URL and referring page. These services process requests to deliver pages, serve updates, troubleshoot failures and protect the service. GitHub Pages logs IP addresses for security."],
    ["Preferences and searches", "The dashboard can save widget choices on your device. Search filters run in the browser. Page addresses and identifiers for teams, matches or players you open may be visible to hosting or data services. FBScore does not run third-party advertising or audience analytics scripts."],
    ["Player information", "Profiles can include names, clubs, nationality, position and performance records from football providers. These describe sporting activity. Illustrations do not establish anyone’s identity or appearance. Please flag inaccurate records using the page URL."],
    ["Sharing and retention", "FBScore does not sell visitor information. Providers may process requests outside your country and manage their own log retention. Stored preferences last until replaced or cleared. External sites receive requests if you follow their links. GitHub issues can remain public after closure."],
    ["Your choices", "You can clear site data or block local storage. Depending on where you live, you may have rights to request access, correction, deletion or restriction, object to processing or contact your local privacy authority. For a public record correction, provide only the page and issue. Do not post identity documents, private contact details or sensitive requests publicly."],
  ],
  cookies: [
    ["What this site uses", "FBScore does not currently set advertising or analytics cookies. The dashboard can store its layout under footscore.dashboard.layout.v1 in browser local storage. This stores widget preferences on that device and has no automatic expiry."],
    ["Control your preferences", "To reset the layout, open your browser’s site settings for this site and clear stored data. This may also clear preferences for other pages on the same origin. Blocking storage may stop your layout from being remembered."],
    ["Other services", "Hosting services may handle technical requests for delivery and security. External sites, including GitHub, may use cookies under their own policies when you visit them."],
  ],
  advertising: [
    ["Current funding", "FBScore currently displays no paid ads and uses no Google AdSense code. There are no paid placements or affiliate commissions on the links offered here."],
    ["Credits and links", "The SportScore credit identifies our data provider. It is not a paid recommendation."],
    ["Future changes", "Before introducing ads, we will update the privacy and cookie information, identify advertising partners and provide consent choices where required. Paid placements will be labelled separately from football results."],
  ],
  sources: [
    ["Football records", "SportScore supplies match results, fixtures, standings and available player and lineup data. Supabase stores updates. Saved snapshots supplement coverage. A snapshot date describes when the data was captured. It does not guarantee a live result."],
    ["Illustrations and names", "Player avatars are fictional illustrations. Team badges are unofficial designs. A plain silhouette means an avatar is unavailable. Competition icons are generic or independently designed. Names identify the teams and competitions being discussed. No official association is implied."],
    ["Reuse and corrections", "Provider terms and third-party rights apply separately from the software licences. Please identify the affected page and the specific record or artwork when requesting a review."],
  ],
};

export function Policy({ kind }: { kind: keyof typeof policies }) {
  return (
    <InfoPage title={titles[kind]}>
      <p>Updated 15 December 2026</p>
      {policies[kind].map(([heading, body]) => (
        <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
      ))}
      {kind === "privacy" && <p>Provider policies · <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> · <a href="https://supabase.com/privacy">Supabase</a></p>}
      {kind === "sources" && <p><a href="https://sportscore.com/developers/terms/">SportScore API terms</a> · <Link href="/licenses">Software and font licences</Link></p>}
      {kind === "sources" && process.env.NODE_ENV === "development" && <p>The local Premier League history preview uses FootyStats test data. The public export excludes this archive.</p>}
      <h2>Questions and requests</h2>
      <p><Link href="/contact">Contact Rajnish</Link> or <Link href="/copyright-removal">request a content review</Link>. GitHub reports are public. FBScore has no private inbox. Leave personal information out of public reports.</p>
    </InfoPage>
  );
}
