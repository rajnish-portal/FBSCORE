"""Build a local Premier League preview. Optional argument: cached API directory."""
import json
import os
import sys
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode


def fetch(endpoint, season, page=1):
    if len(sys.argv) > 1:
        suffix = '' if page == 1 else f'-page={page}'
        return json.loads((Path(sys.argv[1]) / f'{endpoint}_{season}{suffix}').read_text())
    query = urlencode(dict(key=os.getenv('FOOTYSTATS_KEY', 'example'), season_id=season, page=page))
    with urlopen(f'https://api.football-data-api.com/{endpoint}?{query}', timeout=40) as response:
        return json.load(response)


history = []
for season in [15050, 12325, 9660, 7704, 6135]:
    data = fetch('league-tables', season)['data']
    rows = data['league_table'] or data['all_matches_table_overall']
    if len(rows) != 20 or any(r['matchesPlayed'] != 38 for r in rows):
        raise ValueError('Incomplete Premier League table')
    clubs = {r['id']: r['cleanName'] for r in rows}
    table = [dict(name=r['cleanName'], position=r['position'], played=r['matchesPlayed'],
                  won=r['seasonWins_overall'], drawn=r['seasonDraws_overall'],
                  lost=r['seasonLosses_overall'], gd=r['seasonGoalDifference'], points=r['points'])
             for r in sorted(rows, key=lambda r: r['position'])]
    first = fetch('league-players', season)
    players = []
    for page in range(1, first['pager']['max_page']+1):
        for p in (first if page == 1 else fetch('league-players', season, page))['data']:
            teams = [clubs[i] for i in (p['club_team_id'], p.get('club_team_2_id')) if i in clubs]
            if not teams:
                continue
            stats = {label: p.get(key+'_overall') for label, key in
                     zip(['Goals','Assists','Appearances','Minutes','Yellow cards','Red cards'],
                         ['goals','assists','appearances','minutes_played','yellow_cards','red_cards'])}
            players.append(dict(id=p['id'], aliases=[p['full_name'], p['known_as'], p['shorthand']],
                                club=' / '.join(dict.fromkeys(teams)), stats=stats))
    history.append(dict(year=first['data'][0]['season'], table=table, players=players))
    print(history[-1]['year'], len(players), [p['club'] for p in players if p['id']==1305])
Path('.local-history.json').write_text(json.dumps(history))
