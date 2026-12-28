# Camera studies, 28 December 2026

The CEO requested independent tests of immersive 3D travel, scale and continuous shots. Only findings surviving a comparison are offered to the lead of [direction, part 1](../../jobs/20261228-cekim-tarzlari/PLAN.md). The lead's trial, guide, approval sequence and budget are unchanged. These are silent, fictional shot studies.

## Personal advertising shot repertoire

The CEO also requested a separate Turkish reference for choosing how to film an advert. The [local preview](http://127.0.0.1:18745/) and personal file `~/Desktop/Çekim Repertuvarı.html` present a selection of 175 suggestions in 11 groups. Each describes what the viewer sees, when to use the shot, how to stage it, where it can fail and an advertising example. A glossary maps 64 techniques to specific suggestions. The 17 linked DxB player tests are the earlier train and watch studies below.

The study distinguishes 132 methods drawn from 53 pages by Sergei Kotov from 38 methods attributed to the TRY CGI team. The scan covered 407 public channel entries, of which 36 are cited in the team section. The advertising applications are original examples. The [source review](file:///home/dxb/.local/share/dxb/studies/repertoire-1228/evidence/audit.md) documents corrections and limits. It checks written accounts and leaves generator performance and audience response untested.

A local Python check of `~/.local/share/dxb/studies/repertoire-1228/material.json` found 175 unique titles and IDs. All 64 mappings resolved, all 53 pages were referenced and every team citation matched `evidence/posts.json`. All 17 links matched the earlier player inventory in `../hat-cinema-1228/checks/links.json`. The built `public/index.html` contained the checked data. The recorded [interaction checks](file:///home/dxb/.local/share/dxb/studies/repertoire-1228/check/data.log) passed for search, saved selections, source filters, glossary navigation and film links. The CEO’s review is pending. The separate direction trial and advertising guide are unchanged by this study.

## What held up

**A place the viewer can occupy.** In two separate rail comparisons, three fresh model readers each preferred the opening from the passenger's seat over an exterior opening. Each pair kept the same last 156 of 240 source frames. A shot through a bridge arch was striking, but it reversed apparent direction. Hiding the train until the turn restored orientation without winning preference.

**What the viewer learns at the transition.** Cutting from breakfast by the window to the same table seen from outside won a fresh comparison against the earlier cut and two exterior controls, three readers out of three. A continuous retreat facing a closed door connected spaces but gave the passenger less to look at. The table alone could sell a dining car. With a bed, mask, breakfast and skyline visible together around 2 seconds, three new readers independently recognised a sleeper and most wanted that trip. An exterior shot identified rail sooner for one reader. A city-centre stop still needs another beat.

**A detail that identifies its owner.** A blue crown against brushed rose gold led into the dial, name and moving gears. Three readers chose it over a ruby and gear opening and an immediate view of the entire watch. Three fresh readers chose it again at double the sampling rate. The final 72 of 192 frames were identical in the three source sequences. This supports a recognisable detail for this product. It gives no reason for every ad to begin in macro.

**Final independent check.** All three readers of the final 4 fps strips chose the sleeper and read HAT at 5.5 seconds. All three preferred the raised ORIEL lettering for its balance of integration and legibility. The plaque was easier to read in isolation.

[Passenger view](http://127.0.0.1:8199/?play=film/%4007%20-%20Gece%20treni%20%C2%B7%20Kamera%20denemeleri/01%20-%20Yast%C4%B1ktan%20%C5%9Fehre%20%C2%B7%20Astra.mp4) · [Continuous flight](http://127.0.0.1:8199/?play=film/%4007%20-%20Gece%20treni%20%C2%B7%20Kamera%20denemeleri/05%20-%20Pencereden%20%C5%9Fehre%20%C2%B7%20Astra.mp4) · [Crown](http://127.0.0.1:8199/?play=film/%4008%20-%20Saat%20%C2%B7%20Kamera%20denemeleri/00%20-%20Kurma%20kolu%20%C2%B7%20Kabartma%20harfler%20%C2%B7%20Astra.mp4) · [Movement](http://127.0.0.1:8199/?play=film/%4008%20-%20Saat%20%C2%B7%20Kamera%20denemeleri/02%20-%20Yakuttan%20kadrana%20%C2%B7%20Astra.mp4). Local DxB player links.

## Evidence and limits

The comparison used shuffled, independently read frame sequences at 2 or 4 fps, not a human audience or a real-time viewing test. All readers were from the same model family. The six preference judgements across the two rail endings are paired. A batch with a shortened strip was discarded and repeated with complete, equal samples and fresh readers. Neither the films nor any addition to the guide has CEO sign-off.

Local production directory `~/.local/share/dxb/studies/hat-cinema-1228/`. Scope, sample orders and judgements are in `scope.md`, `watch_scope.md`, `scoring.md` and `view/`. Source integrity and motion measurements are in `checks/`. The geometry, render scripts, frames and encodes stay local. The train and watch are original Blender scenes. The decorative mechanism is not a functional calibre.

- `python3 artifacts.py` reported 17 distinct silent 1280×720 H.264 encodes, 3,840 frames, 160 seconds. Twelve rail studies and five watches. Full decodes and consecutive-frame comparisons in `verify.py` and `temporal.py` flagged only the intended cuts. `python3 gate.py` confirmed both 156-frame controls. `bash finishwatch.sh` confirmed the shared 72-frame close.
- `bash finalchecks.sh` returned 17/17 player files byte-identical, including working range, thumbnail and link responses. Inventory rose from 259 to 276 with every earlier key retained. See `checks/all.txt`, `checks/links.json`, `checks/inventory.json` and the per-frame CSVs. Playback on the CEO's display and his judgement remain unverified.

## For the direction lead

The two useful comparisons are a recognisable part against an impressive but ambiguous detail, and the passenger's view against a camera tour. In this example, keeping sight of the same table over a cut did more for the offer than extending the camera flight. The bed supplied missing information that no camera trick could add. These are findings to consult after the main blind comparison, with no request to alter its inputs or scoring.
