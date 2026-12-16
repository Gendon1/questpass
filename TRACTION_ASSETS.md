# QuestPass traction launch assets (draft — nothing posted yet)

## Demo publish plan (GitHub Pages)
1. Repo publik `questpass` (Arsa buat/approve): isi `index.html` demo,
   `agent/`, `contract/` (logic.rs + register.mjs), README, TRACTION.md.
   JANGAN commit questpass-state.txt / key apa pun.
2. Settings → Pages → deploy dari branch main, folder root.
   URL jadi `https://gendon1.github.io/questpass/`.
3. Demo page saat ini mock vault di browser; label jujur "demo UI —
   live TEE check via agent" sampai backend invoke publik siap.
   Traction asli dihitung dari invoke agent (kredit lintas DID unik),
   bukan klik demo — jangan klaim sebaliknya di submission.
4. Setiap tester nyata: klaim key sendiri di terminal3.io/claim-page,
   seal record, agent check → DID unik + kredit terpakai tercatat.

## X drafts (@bramaqumbara, tag @terminal3io) — Arsa approve sebelum post
1. "Building QuestPass: an age gate for web games that never sees your
   birthday. Birth year + country sealed in a TEE vault, the game only
   gets yes/no. Built on @terminal3io Agent Developer Kit. Day 1:
   org + agent live, contract registering. 🧵👇"
2. "Indie devs: your age gate is a birthday database waiting to leak.
   QuestPass seals 2 fields in an enclave and answers booleans only.
   No PII in your backend. Testing with @terminal3io testnet credits —
   want to try it?"
3. Milestone template: "QuestPass update: [N] unique players sealed,
   [N] gate checks, agent paid [N] credits for its own calls.
   The game learned nothing but true/false. @terminal3io"

## Telegram intro draft (@terminal3developer) — Arsa approve sebelum kirim
"Halo semua, saya Arsa, indie HTML5 game dev dari Indonesia. Lagi bangun
QuestPass untuk micro grant: gerbang umur privat buat game web — tahun
lahir + negara disegel di vault TEE, agent game cuma terima boolean
13+/18+/negara. Org + agent sudah live dan terdanai, kontrak lagi
diregister. Ada yang mau jadi tester atau kasih masukan soal pola
delegation-nya? Terima kasih!"

## Bukti yang dikumpulkan tiap hari
- Screenshot dashboard: kredit terpakai, DID unik, tanggal.
- Activity log `vault_op=check`: actor agent, on_behalf_of unik.
- Screenshot X/Telegram engagement.
