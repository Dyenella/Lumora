# Lumora – UI-rebuild rapport (branch `ui-rebuild`)

Herstelpunt: tag `restore-before-ui-rebuild` (= laatste productieversie op `main`).
Productie is NIET aangepast. Alles staat op branch `ui-rebuild`.

## Aangepaste bestanden
- `index.html` – nieuwe layout, componenten, design tokens (CSS + JS)
- `assets/cw-pot.webp`, `assets/cw-vault.webp` – Factory Pot- en Vault-bord als losse grafische assets (uitgesneden uit de goedgekeurde Candy-plaat, zonder tekst)
- `docs/ui-rebuild/*-voor-na.png` – voor/na-screenshots

## Nieuwe herbruikbare onderdelen
1. **Design tokens** (`:root`): kleuren (champagnegoud, antraciet, nachtblauw), lettertypes, lettergroottes met `clamp()`, marges, randen, schaduwen, afrondingen. Basisstijlen `lm-pill`, `lm-goldbtn`, `lm-round`.
2. **SlotRoomLayout** (`.sr`): één layout voor alle slots, met 7 vlakken in een CSS-grid met vaste namen (`menu / seats / feat / play / ctrl`):
   - Vlak 1 menu en shop
   - Vlak 2 vijf profielen in een symmetrische boog (midden hoogst)
   - Vlak 3 room-functies (jackpotbord, Factory Pot, Vault); valt weg als een slot er geen heeft
   - Vlak 4 reels (CSS Grid 5×3, gelijke cellen, symbolen met `object-fit: contain`)
   - Vlak 5 winstmelding
   - Vlak 6 chat
   - Vlak 7 bedieningspaneel met 3 kolommen: profiel / saldo met daaronder Total Bet / Spin
   
   Een nieuwe slot kost alleen een thema (`data-theme`: achtergrond en reelkleuren) en optioneel een feature-bord. Summer Paradise (live) en Candy Works, Tulip Fields, Cosmic Voyage en Neon Fruit gebruiken nu allemaal dezelfde layout.
3. **Tekst-fitting** (`fitOne` en `srFitWatch`): bedragen en teksten passen zich automatisch aan in breedte, en bij vaste vakken ook in hoogte.
4. **TrailMap** (Candy Trail): een losse kaartcomponent. De velden staan op genormaliseerde coördinaten van een gesloten route, en de pion beweegt geanimeerd. De achtergrond is een vervangbare afbeelding (`TRAIL_MAP_IMG`). Zolang er geen kaartafbeelding is, gebruikt hij een CSS-achtergrond.
5. **LobbyCard**: één stijl voor de afbeeldingskaarten en de gegenereerde kaarten (Cosmic Voyage, Neon Fruit): zelfde verhouding, gouden rand en titelband.
6. **Typografiesysteem**: koppen in serif-goud, alle UI-tekst in Nunito via `--lm-font`, ook in de pop-ups (Shop, Rewards, Clubs, Daily Login, Wheel, modals).

## Uitgevoerde tests
- **Slotrooms** (5 rooms) op 320×568, 360×740, 375×667, 390×844, 414×896, 430×932, 768×1024, 1024×768 en 1440×900 = 45 combinaties. Gecontroleerd op:
  - overlappende vlakken
  - afgesneden tekst
  - elementen buiten de room
  - horizontale scroll
  - console-fouten
  
  Resultaat: allemaal OK.
- **Pagina's en pop-ups** op dezelfde 9 breedtes: Profiel, Shop (Offers, Coins, Cheques, VIP), Clubs, Collections, Rewards, Help, Roomselectie, Daily Login, Lucky Wheel en algemene pop-up. Resultaat: allemaal OK. In de lobby staan alleen elementen buiten beeld die bewust in een horizontale scroller zitten (kaarten en banners).
- **Functioneel**:
  - lokale spins: saldo, inzet en winst kloppen
  - Candy Trail: dobbelen, pion beweegt, winst wordt bijgeschreven
  - chat typen
  - live room met nagebootste server: spin, winst, saldo, jackpot, menu en chatpopup
  - geen paginafouten

## Wat bewust níet is veranderd
- Spelmechanismen, kansen, bonuslogica, database, accounts, saldi, betalingen en API's.
- Het Candy Trail-bord heeft in de huidige logica 24 velden met ★×3-vakken. De opdracht noemt 16 normale en 4 gouden ×5-vakken. Dat is een wijziging van de bonuslogica en vraagt eerst jouw akkoord.
- De goedgekeurde afbeeldingen zelf. Ze worden alleen anders ingedeeld, als losse assets.

## Resterende punten
- De rooms gebruiken nu de losse scène-achtergronden (`sp-bg`, `candy-bg`, `tl-bg`) in plaats van de volledige mockup-platen. De sfeer en identiteit blijven gelijk, maar het ziet er iets anders uit dan de platen. Graag visueel beoordelen.
- Een echte kaartafbeelding voor de Candy Trail ontbreekt nog (component is er klaar voor).
- Op hoge schermen (bijv. 390×844) blijft er wat ruimte boven en onder de reels. De cellen worden niet hoger dan 1 : 1,5 om vervorming te voorkomen.
- Inbox en Friends zijn nog placeholders (Inbox: melding; Friends werkt alleen in live rooms).
EOF
