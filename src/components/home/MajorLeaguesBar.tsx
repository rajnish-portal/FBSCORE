import Link from "@/components/ui/Link";
import {Photo} from "@/components/ui/Photo";
import type {Competition} from "@/lib/providers/types";
const featured=["english-premier-league","fifa-world-cup","uefa-champions-league","spanish-la-liga","bundesliga","italian-serie-a","french-ligue-1","uefa-europa-league"];
const labels:Record<string,string>={"english-premier-league":"Premier League","spanish-la-liga":"La Liga","italian-serie-a":"Serie A","french-ligue-1":"Ligue 1","uefa-champions-league":"Champions League","uefa-europa-league":"Europa League","fifa-world-cup":"World Cup"};
export function MajorLeaguesBar({competitions,discovery=false}:{competitions:Competition[];discovery?:boolean}){
 const items=featured.flatMap(slug=>{const c=competitions.find(x=>x.externalId===slug);return c?[c]:[]});
 return <section className="major-leagues" aria-label="Featured competitions">
  <div className="major-leagues-heading"><h2>Major competitions</h2>{!discovery&&<Link href="/leagues">All leagues →</Link>}</div>
  <div className="major-leagues-list">{items.map(c=><Link key={c.id} href={"/leagues/"+c.id} className="major-league-link"><Photo id={c.externalId} size={24}/><span>{labels[c.externalId]??c.name}</span></Link>)}</div>
 </section>;
}
