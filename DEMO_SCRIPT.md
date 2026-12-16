# Demo video script (~2:00, screen recording + voiceover)

**0:00–0:20 — The problem.** Show a typical game age-gate form asking for
full date of birth. VO: "Every web game needs an age gate. Collecting
birthdays means COPPA and GDPR liability — and players lie anyway.
QuestPass deletes the birthday database."

**0:20–0:50 — Seal.** Open QuestPass page, enter birth year + country,
tap "Seal my pass". VO: "The player seals just a birth year and country
in a Terminal 3 TEE vault, under their own DID. One click, no account
form, no document upload."

**0:50–1:20 — What the game sees.** Show the three gate rows flipping to
YES/NO; cut to terminal `node agent/questpass-agent.mjs demo`. VO: "The
game agent asks yes/no questions and gets booleans. It cannot read the
birth year back — the contract has no function for that, and no HTTP
capability to send data anywhere."

**1:20–1:40 — Player control.** Tap "Forget my pass". VO: "Players can
delete their sealed record anytime. Delegation is scoped to one
function, revocable, and expires."

**1:40–2:00 — Traction + close.** Show activity log / dashboard with
unique DIDs and credits consumed; share card. VO: "QuestPass is live,
free for indie devs, and already sealing passes. Built on Terminal 3's
Agent Developer Kit. Try it — link below."

Recording notes: 1080p, captions on, tag @terminal3io in the post,
pin the try-it link in the first reply.
