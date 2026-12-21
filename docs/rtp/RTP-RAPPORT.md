# RTP-rapport — alle Lumora-spellen (21 december 2026)

**Doel (akkoord Alejandro):** elke room geeft gemiddeld **±95%** van de inzet terug, ±0,5%. Dan winnen spelers vaak genoeg om te blijven spelen, en daalt het saldo langzaam genoeg dat bijkopen aantrekkelijk blijft. Geen enkele room is "goedkoper" of "duurder" dan een andere.

Methode: Monte-Carlo-simulatie (3–4 miljoen spins per spel) met de **echte tabellen uit `index.html`** (`sim.js`) en een read-only port van de serverfunctie `lumora_spin_core` (`sp.js`). Free spins, retriggers en bonussen tellen mee.

## Resultaat

| Spel | Status | RTP vóór | RTP na | Wat is gedaan |
|---|---|---|---|---|
| Cosmic Voyage / Neon Fruit | live | 94,9% | 94,9% | in doel, niets aangepast |
| Tulip Fields | live | 94,8% | 94,8% | in doel, niets aangepast |
| Candy Works | test (live na akkoord) | **92,1%*** | **95,1%** | basisuitbetaling ×1,04 (akkoord Alejandro 21-12); 2× 10M spins: 95,2% / 94,9% |
| Summer Paradise (server) | live | **79,2% solo / ±94,6% bij volle tafel** | ongewijzigd | **voorstel**, zie onder |
| Testrooms 1–20 (gedeelde engine) | test | 101,3% | **94,8%** | uitbetalingstabel ×0,938 (`TEST_PAY_SCALE`) |
| Valley of Legends ×1–2 | test | 92,4% | **95,3%** | tabel ×1,028 |
| Valley ×2–4 / ×3–6 / ×4–10 | test | 161% / 230% / 330% | **95,0% / 94,9% / 95,0%** | bereik kost nu 1,74× / 2,5× / 3,58× de inzet |

\* Candy: de Vault is gesimuleerd met de strategie "altijd je eigen kluis houden". Bankaanbiedingen zijn ≤ het gemiddelde (behalve een zeldzame bank-boost), dus de echte waarde ligt ongeveer hier. De pot telt mee als 3% (opgebouwd uit inzetten); het startbedrag van de pot telt niet mee.

## Voorstellen voor live rooms (NIET doorgevoerd, akkoord nodig)

1. **Candy Works:** goedgekeurd en op de testversies doorgevoerd (`CPAY` ×1,04). Trail, Vault en pot zijn gelijk gebleven. Naar productie pas bij de release-akkoord.
2. **Summer Paradise:**
   - Solo krijgt de draaier 79% terug. De rest komt van de andere spelers (20% van hun scattergeld, ±3,6% per medespeler), de jackpot (1%) en de roommodi.
   - Aan een volle tafel van 5 is dat ±94,6%, solo veel lager. Het spel is bewust gemaakt voor samen spelen.
   - Mijn voorstel is om dat zo te houden, maar een solo-speler een kleine compensatie te geven, zodat hij ook rond 90–95% zit. Bijvoorbeeld: de scatterprijs gaat naar de draaier zelf als er niemand anders aan tafel zit.
   - Dit is een serverwijziging en gebeurt pas na akkoord.

## Vaste afspraken (eerlijkheid)

- De kansen hangen nooit af van het saldo, aankopen of speelgedrag.
- Geen bewuste bijna-winsten, geen verlies dat als winst wordt gevierd, geen kunstmatige tijdsdruk.
- Het Valley-bereik is niet voordeliger, alleen grilliger: zeldzamer, maar grotere winsten voor een hogere inzet.
- De hoogste waargenomen winst in alle simulaties blijft onder 2.000× de inzet. Een harde limiet van 5.000× staat nog als voorstel open.

## Bestanden

- `sim.js`: `node sim.js ../../index.html 3000000 [std|tulip|test|candy]`
- `sp.js`: Summer Paradise (port van de serverformule, alleen lezen)
- Valley per bereik: `../valley-of-legends/simulate-ranges.js`
