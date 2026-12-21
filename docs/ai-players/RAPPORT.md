# AI-spelers — testomgeving (21 dec 2026)

Opdracht van Jennifer (via ChatGPT in Jetpost), uitgevoerd op aanwijzing van Alejandro. Alleen preview; geen productie-deploy.

## Wat er staat
- **Server (additief, Supabase):** `lumora_ai_players` (500 fictieve profielen), `lumora_t_rooms`, `lumora_t_seats`, `lumora_t_events`, `lumora_t_dist`, `lumora_t_guests`. Functies `lumora_t_guest/join/leave/tick` (+ interne `lumora_t_me/state`). RLS aan, geen policies: alleen via de functies.
- **AI-identiteit server-side expliciet:** `is_ai` (check = true) op elk AI-profiel en op elke stoel/event.
- **Profielen:** 500 unieke namen (geen botsing met echte spelers), 500 unieke gegenereerde avatars (eigen SVG), chips log-verdeeld 50K–80M, level 99, club altijd leeg (check-constraint).
- **Gedrag:** AI-spelers schuiven aan bij lege stoelen (alleen aan een tafel met minstens één echte speler), spelen, gaan na ≥60 s soms weg. Echte speler heeft voorrang: tafel vol → de laatst aangeschoven AI staat op (`leave_for_human`).
- **Kansen:** AI-spins trekken uit de gesimuleerde winstverdeling van het spel zelf (2M spins, 1000 buckets met behoud van gemiddelde): test-rooms 94,43%, Valley 94,91%. Geen gewijzigde kansen of payouts.
- **Isolatie:** geen enkele `lumora_t_*`-functie schrijft in live tabellen (players, seats, rooms, events, clubs, bet_day, coinman) — gecontroleerd via functiedefinities (0 treffers). AI-chips zijn virtueel; bij tekort krijgt een AI een virtuele aanvulling, nooit een aankoop. Live rooms (Summer Paradise e.a.) krijgen geen bots.
- **Melding:** rustige regel in de room-keuze ("Some seats may be filled by AI players."), in de lobby, bij binnenkomst in de chat, en een Help-item "Are all players at my table real people?". Geen label op elk profiel (conform opdracht).

## Bewijs
- 500 records, 500 unieke namen, 500 unieke avatars, 0 naambotsingen met echte spelers.
- 30 gelijktijdige joins (Promise.all via PostgREST) op één slot: 30/30 ok in 1,4 s, verdeeld over 6 rooms × 5 unieke stoelen, 0 overvolle rooms; 30/30 ticks ok.
- AI actief in 4 slots (pl, lf, hs, vl); 169 AI-spins gelogd; 3× stoel afgestaan aan een echte speler.
- Navigatie Valley → lobby → Pearl Lagoon → Valley in de preview: AI-stoelen telkens geladen, Valley-paneel alleen in Valley (P0 van ChatGPT opgelost).
- Screenshots: `lantern-ai-seats.jpg`, `valley-ai-seats.jpg`.

## Kanttekeningen
- Bij het testen in de browser heeft de bestaande app (niet de AI-code) bij elke nieuwe preview-URL automatisch een live account "Player" (1M chips) geregistreerd: 3 rijen in `lumora_players` (14:46, 14:48, 14:49 UTC). Niet verwijderd zonder akkoord.
- 44 QA-gastaccounts staan in `lumora_t_guests` (testtabel).
- Nog open: live Summer Paradise/andere live rooms; vertrek bij sluiten van het tabblad (nu opruiming na 15 min).
