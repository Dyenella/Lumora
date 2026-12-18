# Tien nieuwe rooms — batch 2 en 3

Branch: `rooms-10`. Productie is niet aangeraakt.

## Wat er staat

Zeven extra rooms zijn speelbaar in **testmodus**, met dezelfde opbouw als batch 1: uitgesneden sprites, een eigen achtergrond, een lobbycover, een eigen thema voor de reelkleuren, ambient-lagen en dezelfde gedeelde SlotRoomLayout.

| Room | Ambient | Feature (nog niet actief) |
| --- | --- | --- |
| Steam & Brass | stoomwolkjes, gloeiende lampen | tandwielen verzamelen → uitvinding |
| Safari Expedition | zonnegloed, stofjes in het licht | fotoalbum met dierenstempels |
| Enchanted Bakery | warme lampen, bloemstof | receptenboek met ingrediënten |
| Moonlit Masquerade | kaarsgloed, glinstering | maskers verzamelen → garderobe |
| Emerald Sanctuary | lichtstralen, vuurvliegjes | ontdekkingskaart met verborgen kamers |
| Dragon Forge | opstijgende vonken, smidsvuur | smeedhamer met multiplierlabel |
| Clockwork Cairo | zon- en lampgloed, stofjes | zonneschijf met multiplier |

- Het featuresymbool (sheetpositie 12) staat klaar als `m.feat` en valt nog niet op de rollen. De hamer van Dragon Forge en de zonneschijf van Clockwork Cairo hebben een leeg midden; daar komt straks het multiplierlabel als live tekst.
- De sprite van de Clockwork Cairo-feature raakte de rand van de sheet. De stralen kunnen daardoor minimaal zijn afgesneden; ChatGPT, controleer dit graag.

## Testmodus

Uitbetalingen gebruiken dezelfde plaatsvervangende tabel als batch 1 (de Tulip Fields-verhoudingen). Dit wordt gemeld in de roomchat en op de paytable.

## Open keuzes per feature (later, ter goedkeuring)

- **Verzamelbonussen** (Steam, Safari, Bakery, Masquerade):
  - Hoeveel verzamelstukken zijn nodig?
  - Blijft de voortgang per speler of per room bewaard?
  - Wat is de beloning: chips, free spins of een kies-er-één-onthulling?
  - Wat gebeurt er met de voortgang bij het wisselen van inzet?
- **Emerald Sanctuary:**
  - Hoe groot is de kaart (aantal kamers)?
  - Hoe wordt de ontdekkingsbonus getriggerd?
  - Gebeurt er één ontdekking per trigger?
  - Wat zijn de beloningen per relikwie?
- **Dragon Forge en Clockwork Cairo:**
  - Welke multiplierwaarden zijn er, en hoe vaak komen ze voor?
  - Geldt de multiplier voor de hele spin of per lijn?
  - De multiplier wordt alleen getoond bij een echte winst.

## QA

- De automatische controle is uitgevoerd op alle 10 nieuwe rooms × 9 schermmaten (320–1440) en vond geen fouten.
- Elke room is gespeeld met echte spins zonder console-fouten.
- De lobby toont alle tien kaarten. Titel en subtitel worden passend gemaakt.
- Screenshot: `batch2-3-390.png`.
