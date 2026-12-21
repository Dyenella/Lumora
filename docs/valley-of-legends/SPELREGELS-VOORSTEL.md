# Valley of Legends — functioneel testprototype + spelregelvoorstel

Branch: `valley-of-legends` (afgesplitst van `rooms-20`). Productie, `main`, de echte saldi en de database zijn niet aangeraakt.

> **Alle getallen hieronder zijn TESTWAARDEN en wachten op goedkeuring van Jennifer/Alejandro.** Het is een origineel Lumora-ontwerp: eigen naam, eigen personages, eigen bonus (Expedition Crew), geen bonuswiel, en niets overgenomen van een andere game.

## Testisolatie (geldt voor alle testrooms)

- Testrooms spelen met een **aparte lokale testportemonnee** van 10.000.000 testchips (`lumora-testchips` in de browser). Boven het saldo staat het label "TEST CHIPS".
- Bij binnenkomst wordt het echte saldo apart gezet, bij vertrek wordt het onveranderd teruggezet. Getest: het echte saldo bleef exact gelijk.
- Testrooms doen **geen enkele serveraanroep**: geen inzet-tracking, geen deal-spins en geen XP, Lumens, missies, club- of statistiekupdates. Getest: tijdens 5 spins 0 RPC's.
- Shop en gratis chips zijn in testrooms geblokkeerd. Raken de testchips op, dan worden ze bijgevuld.

## Wat speelbaar is

- **Speelveld:** 5×3 reels met 20 vaste lijnen (intern; lijnen worden nooit getekend). De bestaande inzetniveaus per room blijven gelijk.
- **Symbolen:**
  - hoog: de drie reizigers (Fotograaf, Archeologe, Gids);
  - midden: Kompas, Jade sneeuwluipaard;
  - laag: Lantaarn, Alpenbloem, Kaart, Turquoise relikwie;
  - **Adelaar-WILD** en **Poort-SCATTER**.
- **Gestapelde Wilds:** de Wild verschijnt alleen op reel 2, 3 en 4. Op elke reel is de kans 14% dat er een Wild verschijnt. Daarvan is 45% gestapeld (de hele reel Wild) en 55% een enkele Wild.
- **Multipliers ×1–×10:** elke Wild-reel krijgt een multiplier, die als **live label** op de Wild staat (niet in het plaatje gebakken). Vanaf ×5 is het label oranje.
  - Kans per waarde: ×1 30, ×2 25, ×3 15, ×4 10, ×5 8, ×6 5, ×7 3, ×8 2, ×9 1, ×10 1 (relatieve gewichten).
  - **Stapelregel (test):** op een winnende lijn geldt de **hoogste** Wild-multiplier van die lijn. Multipliers worden niet vermenigvuldigd of opgeteld.
- **Scatter:** bij 3/4/5 Poorten waar dan ook is de directe prijs 2×/10×/50× de totale inzet, en start de bonus.
- **Expedition Crew-bonus:** drie gesloten kaarten met het medaillon. De speler kiest er één, en alle drie draaien open. De gekozen reiziger leidt de free spins:

  | Reiziger | Free spins | Voordeel |
  |---|---|---|
  | De Fotograaf | 10 | elke Wild is minstens ×2 |
  | De Archeologe | 8 | Wilds verschijnen 2× zo vaak |
  | De Berggids | 12 | langste expeditie |

  - In free spins is er geen extra ×2. Een retrigger (3+ Scatters) geeft **+5 free spins**.
- **Featuredemo** (menu → "Feature demo (no payout)"): laat alle labels ×1 t/m ×10 los zien op de eigen Wild. De demo verandert niets aan saldo of uitkomst.

## Simulatie van de testwaarden (4.000.000 spins, `simulate.js`)

| Meting | Waarde |
|---|---|
| Rendement (RTP) | **94,7%** |
| Aandeel free spins in winst | 8,8% |
| Bonus-trigger | ~1 op 159 spins |
| Winkans per spin | 35,5% |
| Hoogste waargenomen winst | ~607× inzet |

Ter vergelijking: de bestaande rooms zitten rond 94,6–95,5%. De maximale winst is niet begrensd; daar is een besluit voor nodig.

## Ter goedkeuring (niets is definitief)

1. De volledige paytable (zie `vl_engine.js`: `VLT.pay`) en de symboolgewichten.
2. Wild-reels (2–4), de kans per reel (14%) en het stapelpercentage (45%).
3. De verdeling van de multipliers ×1–×10 en de **stapelregel**: hoogste per lijn, vermenigvuldigen, of optellen. Vermenigvuldigen kan zeer hoge winsten geven.
4. De Scatter-trigger, de directe prijs en het retrigger-aantal.
5. De drie Crew-voordelen en het aantal free spins per reiziger.
6. Een **maximale winst** per spin of per bonus (voorstel: bijvoorbeeld 5.000× inzet).
7. Server-implementatie (na akkoord): de uitkomst wordt server-autoritatief bepaald in `lumora_spin` met een slot-parameter, de bonuskeuze wordt opgeslagen per `spin_id` en de free-spinstatus overleeft een reconnect.

## QA

- De automatische layoutcontrole is uitgevoerd op 9 schermmaten (320–1440) en is OK.
- **Gescripte speeltest** (testharnas `__lmQA.next`, alleen in testrooms):
  - een gestapelde Wild ×7 op reel 2 gaf +19.950 bij inzet 1.000;
  - een scatter-trigger opende de Crew-keuze, daarna volgde de Berggids met 12 free spins;
  - aan het einde stond "Free spins over +11.550";
  - het saldo klopte daarna;
  - er waren geen console-fouten.
- Beelden in deze map:
  - `playtest-390.png`: rust, ×7-winst, Crew-onthulling en multiplierdemo.
  - `contact-sheet-390-320.png`
  - `lobby-and-room-390.png`


---

## Update 21 december — multiplier-bereikpaneel + correcties

### Bereikpaneel (links naast de reels)
- Er zijn vier keuzes: **×1–2, ×2–4, ×3–6, ×4–10**, in een eigen zwart-goud/donkergroen paneel. De actieve keuze heeft een gouden rand, met het label "test" eronder.
- De knoppen zijn minstens 44 px hoog. Gemeten op 320, 390 en 430 px: geen overlap met het reelframe, geen afgekapte tekst en geen horizontale scroll.
- Het paneel toont het gekozen **bereik**. De badge op de adelaar-Wild toont de **echt toegewezen** waarde. Getest met ×4–10: alleen badges ×4 t/m ×9 gezien.
- **Vergrendeld** tijdens een spin, autoplay en free spins (de bonus): een klik geeft "Range is locked…". Getest.
- Kiezen kost niets. Er is geen extra debitering; de bestaande inzetniveaus zijn onveranderd.

### Verdeling per bereik (testwaarden)
| Bereik | Gewichten |
|---|---|
| ×1–2 | ×1 60, ×2 40 |
| ×2–4 | ×2 50, ×3 30, ×4 20 |
| ×3–6 | ×3 40, ×4 28, ×5 20, ×6 12 |
| ×4–10 | ×4 30, ×5 22, ×6 16, ×7 12, ×8 9, ×9 6, ×10 5 |

De basispaytable is ×2 opgeschaald, zodat het laagste bereik rond 95% uitkomt.

### Simulatie per bereik (2.000.000 spins per bereik, `simulate-ranges.js`)
| Bereik | RTP zonder meerkosten | Max waargenomen | Inzetfactor nodig voor ~95% |
|---|---|---|---|
| ×1–2 | 92,4% | ~449× | 1,0× |
| ×2–4 | 161,3% | ~1.016× | ~1,7× |
| ×3–6 | 230,2% | ~1.218× | ~2,4× |
| ×4–10 | 329,5% | ~1.777× | ~3,5× |

**Conclusie ter besluit:** zonder meerkosten zijn de hogere bereiken extreem gunstig. Dat is acceptabel met testchips, maar niet voor de echte economie. De opties zijn:
- a) een hoger bereik kost extra, bijvoorbeeld 1× / 1,75× / 2,5× / 3,5× de gekozen inzet;
- b) een vast bereik zonder keuze;
- c) het bereik als beloning van de Crew-bonus.

Er wordt niets gekoppeld aan echte uitbetalingen voordat Jennifer/Alejandro hebben gekozen.

### Correcties (QA ChatGPT)
- **P0:**
  - De free-spinsbalk toont in Valley geen "wins x2" meer.
  - De winlabels gebruiken in Valley geen ×2 meer; ze tonen de toegepaste Wild-multiplier ("· Wild ×7"). Alle getoonde bedragen = het werkelijk gecrediteerde testbedrag.
  - Er is een eigen Valley-paytable met testwaarden, Wild-bereiken, Scatter, Crew en retrigger, zonder paylines-tekst (`paytable-390.png`).
  - Max Bet, de multiplierdemo en de featuredemo zijn geblokkeerd tijdens spin/autoplay/free spins. Getest: er komt een melding en er gebeurt niets.
- **P1:** de bonusvensters (Crew-uitkomst, Big win, Free spins over) zijn in Valley zwart-goud/donkergroen, met gouden knoppen in plaats van rood/groen.
- **Nog open:** gelijktijdige spelers, refresh tijdens de bonus en reconnect. Die zijn pas te testen met de server-implementatie na goedkeuring.


## Update 21 december (2) — gelijke RTP voor alle spellen
Besluit van Alejandro: alle spellen rond 95%. Daarom:
- is de basistabel ×1,028 aangepast, zodat ×1–2 = 95,3%;
- kost elk bereik nu meer per spin: ×1–2 = 1×, ×2–4 = 1,74×, ×3–6 = 2,5×, ×4–10 = 3,58× de inzet. Het paneel en TOTAL BET tonen het echte bedrag. Getest: afgeschreven = getoond (1.000 / 1.740 / 2.500 / 3.580).
- Resultaat per bereik: 95,3% / 95,0% / 94,9% / 95,0%. Zie `docs/rtp/RTP-RAPPORT.md`.

## Update 21 dec — één multiplier ×1 t/m ×10 (vervangt de bereik-knoppen)
- Speler kiest zelf één multiplier (▲/▼ links naast de rollen). Elke Wild krijgt precies die waarde; geen toeval binnen een bereik meer.
- Prijs per spin (× inzet): ×1=1 · ×2=1.73 · ×3=2.46 · ×4=3.2 · ×5=3.93 · ×6=4.66 · ×7=5.4 · ×8=6.12 · ×9=6.85 · ×10=7.58 → elke stand ≈95% RTP (simulatie 1,5M spins per stand, `simulation-multiplier-1.5M.json`).
- Paytable ×1.368 zodat ×1 op ≈95% uitkomt.
- Crew-perk The Photographer: was "minimaal ×2", nu "+1 op je gekozen multiplier (max ×10)" — voorstel, nog niet goedgekeurd.
- Keuze zit vast tijdens spin en free spins. Nog steeds alleen testmodus.

## Update 21 dec (2) — nieuw speelveld en nieuwe bonus (op aanwijzing van Alejandro)
- Rollen 3-4-4-4-3 (18 posities), 40 vaste winlijnen (`VLINES`, rij-index binnen elke rol).
- Scatter alleen op rol 2, 3 en 4, max één per rol. 3 scatters = 2× totale inzet + bonus. Bonus ≈ 1 op 157 spins.
- Bonus: klok 1 bepaalt 7–11 free spins (30/25/20/15/10%), klok 2 bepaalt welk poppetje (Photographer, Archaeologist, Mountain Guide) wild is, of geen (elk 25%). Klokvakken zijn even groot als de echte kansen.
- Free spins: elke Wild (Eagle én wild-poppetje) gebruikt de gekozen multiplier ×1–×10. Coins (3% per positie, alleen free spins): bij 2 of 3 coins één omdraaien → +1 spin 45% / +2 spins 30% / extra poppetje wild 25%. Niet-gekozen coins worden niet onthuld (geen near-miss).
- Expedition Crew (kaartkeuze) verwijderd.
- Paytable ×1.083; prijs per stand ×1..×10 = 1 / 1.74 / 2.49 / 3.23 / 3.97 / 4.71 / 5.45 / 6.2 / 6.94 / 7.68 → elke stand ≈95% (1M spins per stand, `simulation-344-1M.json`).
- Alles testwaarden; niet goedgekeurd voor productie.

## Update 21 dec (3) — multiplier-rol per spin
- Speler kiest geen multiplier meer. Bij elke spin draait links een multiplier-rol mee (stopt vóór de symbolen): ×1 30% · ×2 22% · ×3 15% · ×4 10% · ×5 8% · ×6 5% · ×7 4% · ×8 3% · ×9 2% · ×10 1% (gemiddeld ×3,09).
- De multiplier geldt voor elke lijnwinst van die spin (niet voor de scatterprijs). Ook in free spins.
- Elke spin kost gewoon de inzet; prijzen per stand vervallen. Paytable ×0,3245 → RTP ≈95% (2M-runs: 94,6 / 94,7 / 95,4%).
- Klok: antieke messing klok (SVG), tikt per vak, loopt uit met kleine terugvering; vakken = echte kansen.
- Meer kleur rond de rollen (jade/turquoise/goud, gekleurde rand en scheidingslijnen, gloed achter Wild/Scatter/Coin). Symbolen ongewijzigd.
