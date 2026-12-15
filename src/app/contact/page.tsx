import Link from "next/link";
import { InfoPage, PublicReport } from "@/components/InfoPage";

export const metadata = { title: "Contact FBScore" };

export default function Page() {
  return (
    <InfoPage title="Contact FBScore">
      <p>Spotted a wrong score, broken link or display issue? Include the page address and what you expected. For match corrections, include the teams and match date.</p>
      <PublicReport />
      <h2>Copyright and trademarks</h2>
      <p>For concerns about copyright, trademark use, player identity or misleading affiliation, see <Link href="/copyright-removal">copyright and content removal</Link>.</p>
      <h2>Privacy questions</h2>
      <p>Read the <Link href="/privacy-policy">privacy policy</Link>. FBScore currently has no private inbox. Please avoid posting sensitive requests on GitHub.</p>
    </InfoPage>
  );
}
