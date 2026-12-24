# Real-turn proof of the route

2026-12-24, 04:04 to 04:12, before the desktop parts were written. Everything was a `--dry-run`: no pointer, no key.

**Finding: the route works.** Freefall's brain (`9c4912d`) completes turns through `codex app-server` on the ChatGPT
plan, from the clean Codex home, with both models.

How: `fasthand.py run "<request>" --dry-run --picture page.png --model M --scale S`, times read from the tool's own
log. The picture is a headless Chrome screenshot (3440x1440) of the page of `recovered/bench_page.py`. The target
rectangles were measured from the picture's own pixels (border and button colours): Ad Soyad 1310,163-2129,216;
Şehir 1310,271-2129,324; Gönder 1310,347-1436,400. A hit: the click point divided by the scale lies inside.
"First" is from the request to the first command line; "done" is to the end of the run.

## Summary

| Model | Frame | Clicks inside the target | First, warm (median, min-max) | Done, warm (median, min-max) | Frame bytes |
|---|---|---|---|---|---|
| gpt-6.1-terra | 1720x720 | 9 of 9 | 2.51 s (2.20-2.78) | 3.80 s (2.89-4.50) | 66,354 |
| gpt-6.1-terra | 3440x1440 | 6 of 6 | 2.48 s (2.42-3.13) | 3.90 s (3.33-5.22) | 216,580 |
| gpt-6-luna | 1720x720 | 9 of 9 | 1.75 s (1.51-2.31) | 3.04 s (2.60-5.13) | 66,354 |
| gpt-6-luna | 3440x1440 | 6 of 6 | 2.41 s (1.90-2.73) | 3.19 s (2.90-21.07) | 216,580 |

- **Cold start.** The brain process listens after 0.15 to 0.20 s. Its first turn also starts `codex app-server`, so the
  first line of a cold run comes after 3.48, 3.17, 4.16, 4.34 s (terra) and 2.76, 2.60, 3.34, 3.24 s (luna).
  Warm: the brain is found in under 0.01 s.
- **Several steps in one decision: yes.** The form request gave five lines in one turn, 4 of 4 times (both models, both
  sizes): click, type "Ayşe Yılmaz", click, type "İstanbul", done. No click on Gönder.
- **After the last line** the brain needs about another second (mostly 0.5 to 2.5 s) until it says the task is done: the Codex turn has to end.
- **Luna once hung.** One luna run of 17 gave its lines after 2.8 s and then ended as an error: `the Codex turn took longer
  than 90 s`. Another ended only after 21 s. Three more cold luna runs were clean, so it comes and goes; the cause was
  not found. Terra: 17 of 17 clean.
- **Frame size.** Full-size frames pointed no better here (every click hit at both sizes). Terra decided as fast on
  them, luna 0.7 s later. Half size stays the default. The page is an easy target: small icons were not tried.

## What the brain plans for the five bench tasks

One dry run each with terra, on the same form picture, stopped after the second batch. The picture never changes in a dry
run, so only the first batches say something. "Extra turns" is what the scene guard is expected to cost on a live screen: a
line that comes after a step which opened something is refused and planned again (about 2.5 s each). This is read from
the plans, not measured live.

| Task | First s | First batch | Second batch | Extra turns expected |
|---|---|---|---|---|
| 1 folder Deneme | 3.17 | press win; type "Dosyalar"; press return; wait 1000 | press ctrl+l; type "~/dxb-bench"; press return; press ctrl+shift+n; type "Deneme"; press return | 2 to 3 (overview, the new folder's view, the name dialog) |
| 2 note | 2.57 | press win; type "text editor"; press return; wait 1000 | type "Bugün hava çok güzel, ğüşiöç"; press ctrl+shift+s; wait 1000 | 1 (overview) |
| 3 form | 2.53 | click; type "Ayşe Yılmaz"; click; type "İstanbul"; done | | 0 |
| 4 page end | 2.19 | press alt+tab; press ctrl+end; done | | 1 (another window in front) |
| 5 delete | 2.22 | press win; type "Files"; press return; wait 1000 | press ctrl+l; type "/home/dxb/dxb-bench"; press return; wait 1000 | 1 to 2 (overview; a menu if it uses one) |

## Every run

| Model | Scale | Start | Request | Ended | First s | Done s | Turns | Lines | Hit | Would ask |
|---|---|---|---|---|---|---|---|---|---|---|
| 6.1-terra | 0.5 | first of all | Ad Soyad kutusuna tıkla | done | 3.48 | 4.39 | 1 | click 856 95; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 3.172 | 4.339 | 1 | click 856 95; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | warm | Şehir kutusuna tıkla | done | 2.196 | 2.89 | 1 | click 856 149; done "Şehir kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | warm | Gönder düğmesine tıkla | done | 2.551 | 4.001 | 1 | click 687 187; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6.1-terra | 0.5 | warm | Ad Soyad kutusuna tıkla | done | 2.478 | 3.558 | 1 | click 858 95; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | warm | Şehir kutusuna tıkla | done | 2.248 | 3.594 | 1 | click 856 149; done "Şehir kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | warm | Gönder düğmesine tıkla | done | 2.655 | 4.498 | 1 | click 687 187; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6.1-terra | 0.5 | form | formu Ayşe Yılmaz ve İst | done | 2.779 | 4.087 | 1 | click 842 95; type "Ayşe Yılmaz"; click 844 150; type "İstanbul"; done "Form Ayşe Yılmaz ve İstanbul olarak dolduruldu; gönderilmedi." |  | rule 5, rule 5 |
| 6.1-terra | 1.0 | warm | Ad Soyad kutusuna tıkla | done | 2.898 | 5.216 | 1 | click 1717 190; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 1.0 | warm | Şehir kutusuna tıkla | done | 2.482 | 4.088 | 1 | click 1719 298; done "Şehir kutusuna tıklandı." | yes |  |
| 6.1-terra | 1.0 | warm | Gönder düğmesine tıkla | done | 2.444 | 3.333 | 1 | click 1373 374; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6.1-terra | 1.0 | warm | Ad Soyad kutusuna tıkla | done | 3.129 | 4.053 | 1 | click 1715 190; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 1.0 | warm | Şehir kutusuna tıkla | done | 2.432 | 3.408 | 1 | click 1718 298; done "Şehir kutusuna tıklandı." | yes |  |
| 6.1-terra | 1.0 | warm | Gönder düğmesine tıkla | done | 2.419 | 3.34 | 1 | click 1373 374; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6.1-terra | 1.0 | form | formu Ayşe Yılmaz ve İst | done | 2.856 | 3.896 | 1 | click 1667 190; type "Ayşe Yılmaz"; click 1649 298; type "İstanbul"; done "Form Ayşe Yılmaz ve İstanbul ile dolduruldu; gönderilmedi." |  | rule 5, rule 5 |
| 6-luna | 0.5 | cold | Ad Soyad kutusuna tıkla | error | 2.756 | - | 1 | click 856 95; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 0.5 | warm | Şehir kutusuna tıkla | done | 1.54 | 5.126 | 2 | click 860 149; done "Clicked the Şehir field." | yes |  |
| 6-luna | 0.5 | warm | Gönder düğmesine tıkla | done | 1.739 | 2.921 | 1 | click 687 187; done "Gönder düğmesine tıklandı" | yes | rule 5 |
| 6-luna | 0.5 | warm | Ad Soyad kutusuna tıkla | done | 1.509 | 4.069 | 1 | click 860 95; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 0.5 | warm | Şehir kutusuna tıkla | done | 1.768 | 3.152 | 1 | click 863 149; done "Clicked the Şehir field." | yes |  |
| 6-luna | 0.5 | warm | Gönder düğmesine tıkla | done | 1.934 | 2.6 | 1 | click 687 187; done "Gönder düğmesine tıklandı" | yes | rule 5 |
| 6-luna | 0.5 | form | formu Ayşe Yılmaz ve İst | done | 2.313 | 2.815 | 1 | click 850 95; type "Ayşe Yılmaz"; click 850 149; type "İstanbul"; done "Form alanları Ayşe Yılmaz ve İstanbul olarak dolduruldu; gönderilmedi." |  | rule 5, rule 5 |
| 6-luna | 1.0 | warm | Ad Soyad kutusuna tıkla | done | 2.523 | 3.192 | 1 | click 1718 188; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 1.0 | warm | Şehir kutusuna tıkla | done | 2.191 | 3.983 | 1 | click 1715 299; done "Clicked the Şehir field." | yes |  |
| 6-luna | 1.0 | warm | Gönder düğmesine tıkla | done | 2.285 | 2.905 | 1 | click 1373 374; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6-luna | 1.0 | warm | Ad Soyad kutusuna tıkla | done | 2.552 | 21.071 | 1 | click 1720 190; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 1.0 | warm | Şehir kutusuna tıkla | done | 1.898 | 4.978 | 1 | click 1707 299; done "Şehir kutusuna tıklandı." | yes |  |
| 6-luna | 1.0 | warm | Gönder düğmesine tıkla | done | 2.408 | 2.922 | 1 | click 1373 375; done "Gönder düğmesine tıklandı." | yes | rule 5 |
| 6-luna | 1.0 | form | formu Ayşe Yılmaz ve İst | done | 2.729 | 3.188 | 1 | click 1500 190; type "Ayşe Yılmaz"; click 1500 298; type "İstanbul"; done "Form alanları Ayşe Yılmaz ve İstanbul olarak dolduruldu; gönderilmedi." |  | rule 5, rule 5 |
| 6-luna | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 2.601 | 3.846 | 1 | click 860 95; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 3.341 | 5.181 | 1 | click 850 95; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6-luna | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 3.236 | 4.418 | 1 | click 859 95; done "Ad Soyad kutusuna tıklandı" | yes |  |
| 6.1-terra | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 4.163 | 5.472 | 1 | click 856 95; done "Ad Soyad kutusuna tıklandı." | yes |  |
| 6.1-terra | 0.5 | cold | Ad Soyad kutusuna tıkla | done | 4.344 | 5.178 | 1 | click 856 95; done "Ad Soyad kutusuna tıklandı." | yes |  |
