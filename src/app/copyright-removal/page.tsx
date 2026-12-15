import { InfoPage, PublicReport } from "@/components/InfoPage";

export const metadata = { title: "Copyright and content removal · FBScore" };

export default function Page() {
  return (
    <InfoPage title="Copyright and content removal">
      <p>If you own rights to something shown on FBScore or represent a rights holder, you can request a review of a photo, illustration, logo, article or other content.</p>
      <h2>Request a review</h2>
      <p>Identify the FBScore page, the specific material and the change you want. Include a link to the original work if it is already public. FBScore has no private inbox at present.</p>
      <h2>Trademark and identity concerns</h2>
      <p>Tell us which mark, team or person is affected and what could suggest an official connection. A public link to the relevant organisation or work is helpful. Do not upload protected files, legal documents or private evidence to an issue.</p>
      <PublicReport removal />
      <h2>Formal copyright notices</h2>
      <p>For a formal complaint about material hosted on GitHub, follow <a href="https://docs.github.com/en/site-policy/content-removal-policies/guide-to-submitting-a-dmca-takedown-notice">GitHub’s copyright notice guide</a>. Read its disclosure terms before submitting. Opening a project issue is optional and separate from that process.</p>
      <h2>What happens next</h2>
      <p>The maintainer reviews the reported page and the source of the material. Content may be disabled during review, corrected or removed. Follow the public issue for updates. External publishers control material on their own sites.</p>
      <h2>Template for your records</h2>
      <p>Keep any private details offline until you have an appropriate way to share them.</p>
      <a href={(process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + "/removal-request.txt"} download>Download a blank request template</a>
    </InfoPage>
  );
}
