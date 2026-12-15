import { InfoPage } from "@/components/InfoPage";
import notices from "@/data/licenses.json";

export const metadata = { title: "Open-source licences · FBScore" };

export default function Page() {
  return (
    <InfoPage title="Open-source licences">
      <p>FBScore uses the following software and fonts. Expand a package to read its licence. The download also includes notices bundled with Next.js. These licences cover the listed components and do not grant rights to sports data, names or branding.</p>
      <a className="info-button" href={(process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + "/THIRD_PARTY_NOTICES.md"} download>Download third-party notices</a>
      {notices.map(({ name, version, license, text }) => (
        <details key={name + version}>
          <summary><strong>{name}</strong> · {version} · {license}</summary>
          <pre>{text}</pre>
        </details>
      ))}
    </InfoPage>
  );
}
