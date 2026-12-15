import Link from "next/link";
import { SportScoreAttribution } from "./SportScoreAttribution";

export function SiteFooter() {
  return (
    <footer className="app-footer">
      <span>FBScore · All times local</span>
      <Link href="/terms">Terms</Link>
      <Link href="/privacy-policy">Privacy</Link>
      <SportScoreAttribution />
    </footer>
  );
}
