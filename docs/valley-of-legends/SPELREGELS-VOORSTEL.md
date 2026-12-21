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
