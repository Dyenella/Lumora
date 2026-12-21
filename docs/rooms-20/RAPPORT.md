# Tweede uitbreiding — rooms 11–20 (testmodus + visuele featuredemo's)

Branch: `rooms-20` (afgesplitst van `rooms-10`). Productie, `main`, spelregels, saldo-afhandeling en database zijn niet aangeraakt.

## Inventarisatie vooraf

- In de bestaande app stonden 15 rooms: de 5 originele en de 10 van `rooms-10`. Cosmic Voyage bestaat al en is ongewijzigd gebleven. In deze uitbreiding is **Dinosaur Dynasty** de vervanger van het concept Cosmic Voyage.
- Alle rooms gebruiken dezelfde `SlotRoomLayout`, inzetniveaus (`ROOMS`/`BETS`) en roomkeuze (Normal/VIP/Ultra VIP). Er is geen nieuw inzetniveau bijgekomen.
- Alleen Summer Paradise draait op de server. Alle nieuwe rooms draaien lokaal in testmodus.

## Wat er staat

| # | Room | Thema-key | Featureconcept | Demo |
|---|---|---|---|---|
| 11 | Hollywood Stars | `hs` | Double Symbols | 3 cellen tonen een gesplitst dubbel symbool |
| 12 | Wild West Express | `ww` | Lock & Respin | 3 symbolen worden vergrendeld ("LOCK"), de rest draait één keer opnieuw |
| 13 | Dinosaur Dynasty | `dd` | Expanding Reels | het speelveld groeit tijdelijk van 3 naar 4 rijen |
| 14 | Haunted Manor | `hm` | Mystery Symbols | 4 spiegels draaien om en worden allemaal hetzelfde symbool |
| 15 | Grand Prix | `gp` | Second Chance | één reel draait opnieuw, zonder extra inzet |
| 16 | Masterpiece | `mp` | Symbol Transformation | 4 verschillende symbolen veranderen in één soort |
| 17 | Sky Kingdom | `sk` | Cascading Reels | gemarkeerde symbolen verdwijnen en er vallen nieuwe in |
| 18 | Royal Orchestra | `ro` | Symbol Clusters | een aangrenzende groep gelijke symbolen licht als cluster op, zonder lijnen |
| 19 | Olympus Rising | `or` | Expanding Wild | één wild breidt zich uit over de hele reel |
| 20 | Carnival of Wonders | `cf` | Community Puzzle | een gedeelde puzzel van 4 stukjes vult zich |

- **Artwork:** alle 30 bestanden zijn verwerkt. Uit de sheets zijn 120 sprites uitgesneden op objectgrenzen (alpha). Achtergronden en covers zijn omgezet naar webp.
  - De zachte halo's in **Sky Kingdom** en **Royal Orchestra** zijn verwijderd met een alpha-remap: <60 → transparant, 60–230 → lineair, ≥230 → vol.
  - Bij Carnival of Wonders is de key `cf`, omdat `cw` al door Candy Works wordt gebruikt.
- **Featuredemo's:** ze staan in het room-menu als "Feature demo (no payout)" en zijn alleen visueel.
  - Tijdens de demo staat in het statuslabel "DEMO · … · no payout".
  - Na afloop wordt het oorspronkelijke speelveld exact teruggezet.
  - Saldo, inzet, uitkomsten en beloningen worden niet aangeraakt. Dit is getest voor alle 10 rooms: het saldo blijft gelijk en het grid wordt hersteld.
  - "Minder animatie" verkort alle demostappen.
- **Testmodus:** elke room toont "TEST MODE · placeholder payouts" en heeft de TEST MODE-tag op de lobbykaart. De uitbetalingen zijn tijdelijk die van Tulip Fields, en het featuresymbool valt niet op de rollen.

## QA

- De automatische controle is uitgevoerd op 10 rooms × 9 schermmaten (320, 360, 375, 390, 414, 430, 768, 1024 en 1440): geen overlap, afkapping, buiten beeld of horizontale scroll.
- De featuredemo's zijn op 390 px uitgevoerd in alle 10 rooms, zonder console-fouten.
- Beelden in deze map:
  - `contact-sheets-rooms11-20.png`: per room alle 12 symbolen uit de echte DOM, op 390 én 320.
  - `rooms11-20-390.png`: de rooms in rust.
  - `rooms11-20-feature-demos.png`: de rooms midden in de demo.

## Open keuzes (ter goedkeuring door Jennifer/Alejandro, niets ingevoerd)

Per feature moeten nog worden vastgesteld: de trigger, de kans en de beloning.

1. **Double Symbols:** hoe vaak het voorkomt en of het dubbel telt voor lijnen of clusters.
2. **Lock & Respin:** welke symbolen vergrendelen, hoeveel respins er komen en wat de inzet daarbij is (voorstel: geen extra inzet).
3. **Expanding Reels:** het maximum aantal rijen of kolommen en de duur.
4. **Mystery Symbols:** de verdeling van de onthulde symbolen.
5. **Second Chance:** wanneer het wordt aangeboden en wie de reel kiest.
6. **Transformation:** hoeveel cellen en welke doelsymbolen.
7. **Cascading:** het maximum aantal cascades en of er een multiplier per cascade komt.
8. **Clusters:** de minimale clustergrootte en of clusters de paylines vervangen.
9. **Expanding Wild:** de trigger en of dit alleen in free spins gebeurt.
10. **Community Puzzle:** stukjes per speler of per room, de reset en de beloning per deelnemer.
    - Daarvoor is server-autoriteit nodig, met `UNIQUE(event_id, player_id)` zoals in het grant-schema van rooms 1–10.

Echte multiplayer en serverbeloningen volgen pas na goedkeuring van deze regels.
