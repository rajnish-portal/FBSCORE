import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "About FBScore" };

export default function Page() {
  return (
    <InfoPage title="About FBScore">
      <p>FBScore is an independent football dashboard created by Rajnish as a learning project. You can follow matches, explore competitions and compare player statistics without an account.</p>
      <h2>How it was built</h2>
      <p>Rajnish used AI tools including ChatGPT and Codex for much of the design and development while learning how Next.js, Supabase and GitHub Pages work together.</p>
      <h2>Sources and illustrations</h2>
      <p><a href="https://sportscore.com/">SportScore</a> supplies football data. Some pages use saved snapshots and scores may be delayed. See <Link href="/data-sources">data sources and artwork</Link>. Illustrated avatars and team badges are unofficial interpretations.</p>
      <p>FBScore has no official affiliation with any player, team or league.</p>
      <h2>Explore the project</h2>
      <p><a href="https://github.com/rajnish-portal/FBSCORE">View the code on GitHub</a> or <Link href="/contact">send feedback</Link>.</p>
    </InfoPage>
  );
}
