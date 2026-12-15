import type {Metadata} from "next";
import "../original-app/globals.css";
import "../original-app/dashboard.css";
import "../original-app/pages.css";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
export const metadata:Metadata={title:"FBScore · Live football scores and fixtures",description:"Football scores, standings, players and news."};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>{children}</body></html>;
}
