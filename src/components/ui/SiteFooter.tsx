import Link from "next/link";
import { SportScoreAttribution } from "./SportScoreAttribution";

export function SiteFooter() {
  return (
    <footer className="app-footer">
      <span>© 2026 FBScore · All times local</span>
      <div className="footer-links">
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/cookies">Cookies</Link>
        <Link href="/advertising">Advertising</Link>
        <Link href="/data-sources">Data sources</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/copyright-removal">Copyright removal</Link>
        <Link href="/licenses">Licences</Link>
      </div>
      <SportScoreAttribution />
    </footer>
  );
}
