# DoraHacks submission draft — Terminal 3 Build+Scale (submit ~23 Dec, Arsa approves)
Deadline 24 Dec 2026 22:59 WIB. Needs: repo link + demo video + traction proof.

## Title
QuestPass — the private age gate for web games (boolean-only, TEE-sealed)

## Description
Every web game with an age/region gate faces the same trap: collect birth
dates and own a COPPA/GDPR liability database, or ask nothing and carry
the risk. QuestPass removes the database. Players seal two fields —
birth year and country — once in a Terminal 3 TEE vault (contract 1313,
live on testnet). The game agent, granted check-only delegation, asks
`age>=13?`, `age>=18?`, `country allowed?` and receives booleans. It can
never read the record; delegated store/forget are refused by the contract
itself; unknown fields are rejected; the contract imports no HTTP
capability, so sealed data cannot leave by construction.

Built by an indie HTML5 developer with live portal games (CrazyGames /
GamePix / Playgama), where this gate is a recurring compliance headache —
QuestPass is designed to drop into those games and be offered to other
indie devs as a one-call `checkGate()` integration.

Live proof: org did:t3n:fbe1ddfe7e6284979029e4a17ed2ca9bf7b2014c ·
agent did:t3n:b9aacf6eff9d433be54de44f1ea9cdbb3fc1c7b4 (funded, pays own
credits) · contract 1313 · first check {"country_in":true,"min_age":true}.
Repo: https://github.com/Gendon1/questpass · Demo: https://gendon1.github.io/questpass/
Honest scope: demo page is in-browser mock UX; live TEE checks run via
agent/tester kit. Traction below counts only real unique-DID invocations.

## Traction proof (fill 23 Dec from TRACTION_LOG.md + dashboard screenshots)
- Unique tester DIDs sealed + checked: [N]
- Boolean checks served by agent: [M] · credits consumed: [C]
- Visibility: X day1 https://x.com/bramaqumbara/status/2133279937876648358 ·
  day2 https://x.com/bramaqumbara/status/2133435949967372573 · [more links]
- Telegram @terminal3developer: intro + updates [dates]
- Dashboard screenshots attached: [files]

## Demo video script (2 min, record ~23 Dec — update of DEMO_SCRIPT.md)
0:00 Problem: age gate = birthday database waiting to leak.
0:20 Demo page: seal pass, games see YES/NO only.
0:50 Real thing: tester.mjs with own DID seals into contract 1313, CHECK booleans.
1:20 Traction numbers [N] DIDs / [M] checks + dashboard evidence.
1:45 Ask: grant funds go-to-market to indie game devs; QuestPass in live portal games.
