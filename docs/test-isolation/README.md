# Preview losgekoppeld van productie

- `LIVE_HOSTS` in index.html: alleen lumora-tan-eight.vercel.app, lumora-dyen1.vercel.app en lumora-git-main-dyen1.vercel.app praten met het live Supabase-project.
- Alle andere hosts (branch-previews, unieke deployment-URL's, localhost, file://) gebruiken het aparte TEST-project, met een eigen token-sleutel (`lumora.test.token`).
- Is er geen testproject ingesteld (SB_CFG leeg), dan worden alle online calls geweigerd (`backend_off`). Er is geen terugval naar live.
- AI-rooms draaien alleen buiten live (`ai_test_only`).
- Komt er een eigen productiedomein bij? Voeg het dan toe aan `LIVE_HOSTS`, anders draait productie zonder backend.
- Gecontroleerd op localhost (320/390/430/1440): 0 verzoeken naar supabase.co of jsdelivr, 0 console-fouten.

Nog open: het Supabase-project `lumora-test` aanmaken (de kostenbevestiging is nog niet gegeven), daarin het schema plaatsen en de URL en sleutel invullen in `SB_CFG`.
