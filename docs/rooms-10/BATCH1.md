# Tien nieuwe rooms — batch 1 (Pearl Lagoon, Lantern Festival, Arctic Aurora)

Branch: `rooms-10` (afgesplitst van `ui-rebuild`). Productie en `main` zijn niet aangeraakt.

## Wat er staat

- **Artwork verwerkt.** Elke 4×3-sheet is per object uitgesneden: per sprite een eigen bounding box (via alpha), gecentreerd op een vierkant en verkleind naar 256 px webp. De bestanden zijn `assets/{pl,lf,aa}-s0..s11.webp`. Achtergronden staan als `{key}-bg.webp` (1024×1536) en lobbycovers als `{key}-cover.webp` (512×768).
  - De volgende sprites liepen over de rastergrens maar overlapten geen buur, en zijn heel uitgesneden: Pearl Lagoon 9/10/11 en Arctic Aurora 10.
- **Roomdefinities** (`M`): 9 gewone symbolen, WILD (index 9) en SCATTER (index 10). Het featuresymbool (sheetpositie 12) staat klaar als `m.feat`, maar valt nog niet op de rollen tot de regels zijn goedgekeurd.
- **Layout:** de gedeelde SlotRoomLayout met thema's `pl`, `lf` en `aa`: 5 uitnodigingsplaatsen in een boog, eigen profiel links onder, volledig saldo boven Total Bet, Spin in een eigen kolom en geen paylines. Inzetniveaus en roomkeuze (Normal/VIP/Ultra VIP) zijn ongewijzigd.
- **Lobbykaarten:** cover, titel (automatisch passend gemaakt) en "Shared Scatter · test mode".
- **Ambient-animaties** als losse lagen: bubbels en lichtstralen (Pearl Lagoon), gloeiende lampionnen en vallende bloesemblaadjes (Lantern Festival), noorderlichtglans en sneeuw (Arctic Aurora). Ze volgen de schakelaar "Animations" en `prefers-reduced-motion`.
- **Gedeelde-Scatter-effect** `flyShare(src, from, targets)`: het scatter-icoon vliegt van de speler naar elke bezette plaats en die plaats licht kort op. Het effect is alleen visueel; de beloningslogica blijft ongewijzigd. Lokaal zijn er geen bezette plaatsen, dus het effect is getest met een QA-demo (`shared-scatter-flight.mp4`).

## TESTMODUS — nog niet goedgekeurd

Uitbetalingen en kansen zijn **plaatsvervangers**. Het is de bestaande Tulip Fields-tabel, ingekort tot 9+WILD+SCATTER. Dit wordt gemeld in de roomchat en bovenaan de paytable. De rooms draaien lokaal (zoals Candy/Tulip); de inzet wordt wel via de bestaande server-tracking bijgehouden.

## Spelregelvoorstel ter goedkeuring (Alejandro/Jennifer)

Voor elke room in batch 1 moet worden besloten:

1. **Basispaytable.** Houden we de Tulip Fields-verhoudingen aan (getest, ~zelfde rendement), of komt er een eigen tabel per room?
2. **Scatter-trigger.** Gelijk aan de rest (3/4/5 scatters → 10/15/20 free spins en 2×/10×/50× inzet)?
3. **Delen** — dit vereist een keuze:
   - a) Wie ontvangt? Alleen spelers die op dat moment in de room zitten, of ook wie in de laatste X minuten gespeeld heeft?
   - b) Wat ontvangen ze? Een vast aantal free spins op hun eigen laatste inzet, of een deel van de scatterwinst van de trigger-speler?
   - c) Kost delen iets van de trigger-speler (nee aanbevolen: de speler houdt de volledige eigen winst)?
   - d) Een limiet per speler per uur, tegen misbruik?
4. **Featuresymbool** (schatkist / gouden bel / bevroren kist): alleen decoratief, of een eigen mini-bonus? Dit hoort eigenlijk bij batch 2/3; voorstel: in batch 1 niet gebruiken.

## Nodig voor echte multiplayer (na akkoord op de regels)

Nu draait alleen Summer Paradise op de server. Voorstel, alleen toevoegend, zonder bestaande tabellen te wijzigen:

- `lumora_spin` krijgt een `slot`-parameter met per slot een eigen server-paytable (een nieuwe tabel `lumora_slot_def`).
- Rooms en zitplaatsen gebruiken de bestaande room- en seatlogica met `slot`-kolom, plus een nieuwe tabel `lumora_share_grant(id, room, spin_id, from_player, to_player, amount, created_at)` met **`UNIQUE(spin_id, to_player)`** (gecorrigeerd op 21 dec n.a.v. ChatGPT: alleen `spin_id UNIQUE` zou een tweede ontvanger blokkeren). Toekennen gebeurt in één transactie met `INSERT … ON CONFLICT (spin_id, to_player) DO NOTHING`, zodat een reconnect of herhaald verzoek nooit dubbel uitkeert en elke ontvanger precies één keer krijgt.
- Voor invoering: tests voor (a) 1 trigger → 4 ontvangers, (b) dezelfde spin twee keer verwerken → geen extra grants, (c) ontvanger reconnect tijdens toekenning, (d) ontvanger verlaat de room vóór commit.
- Het saldo komt alleen uit de server; er is geen lokale bron van waarheid.

## QA

- Automatische controle: 3 rooms × 9 schermmaten (320–1440) op overlap, afgesneden tekst, buiten beeld en horizontale scroll. Alles OK, geen console-fouten.
- Elke room is gespeeld met 4 echte spins; saldo, winst en verlies werken.
- Paytable toont de echte symbolen en de testmodus-melding.
- Screenshots: `batch1-390.png` (lobby + 3 rooms) en `batch1-320.png`.

## Assets die nog nodig zijn

- Geen voor batch 1. Optioneel: losse transparante lagen (vissen, lampion, noorderlicht) voor rijkere animatie.
