# The numbers behind Pixel

[Pixel](https://pixel.finrow.pro) is a Mac screen recorder that edits itself. On its [case study](https://duggal.darkfunnel.pro/casestudy/pixel) I make claims about it. If I read them on someone else's site, I would want to see the samples. So here they are, with the misses.

## Does it hide what is private?

**237 of 240.** The version before hid 173.

![What Pixel hid, and before and after for three jobs](media/numbers.svg)

The site used to say Pixel hides private things in every frame. I had never tested that. So I drew 240 made-up screens, light and dark, in eight layouts and several fonts and sizes, each with one email, phone number, card number or key in a known place. It only counts as hidden if every letter is covered the whole time it is on screen.

| | 0.4.1 | 0.4.2 |
|---|---:|---:|
| Emails | 29 of 60 | 59 of 60 |
| Phone numbers | 54 of 60 | 60 of 60 |
| Card numbers | 58 of 60 | 60 of 60 |
| Keys | 32 of 60 | 58 of 60 |
| **All** | **173 of 240** | **237 of 240** |
| Covered for nothing, 120 screens with only look-alikes | 4 | 1 |

What it missed: an email in a small table, a key in a receipt, and the last letters of a key in a code editor.

**How to read it.** I fixed Pixel on other screens (seeds 1, 7 and 2026) and ran this set (seed 4242) after I had stopped, once for each version. They are screens I drew, not your screens: every one stands still for 2.4 seconds, and there are no photos, handwriting or blurry text. So this is not a promise. Watch your video before you share it.

```sh
npm install playwright-core
node measure/screens.mjs /tmp/pixel-screens 4242 240
python3 measure/private.py /tmp/pixel-screens /Applications/Pixel.app
```

It takes about a minute, works in an empty temporary folder, and lists every miss by name. Try another seed.

## Does the camera follow the click?

100 clicks, one after another, across made-up screens ([`measure/clicks.mjs`](measure/clicks.mjs), seed 4242). The button was whole in the picture for **100 of 100**, and seen up close for **98**. For 67 the camera was at rest at the click. For the other 33 it was still gliding a little.

## How fast is it?

One square in the picture above is the time today's version takes. The grey ones are what it used to cost.

| What | Before | Now | Change | Samples |
|---|---:|---:|---:|---|
| Lower the music under a voice, one-hour edit | 294 ms | 1.93 ms | 152× | 10 and 10 |
| Search 32 long transcripts for a word nobody said | 43.8 ms | 0.86 ms | 51× | 90 and 90 |
| Plan the camera for a 24 second recording | 435.9 ms | 33.5 ms | 13× | 5 and 5 |
| Export that recording, fully edited | 25.8 s | 19.4 s | 1.3× | 3 and 3 |

Medians, on one M1 Mac with 8 GB of memory. Work them out again yourself:

```sh
python3 check.py
```

## Read this before you believe me

- **There used to be a 446× here.** It was for exporting a video you had not changed, where Pixel hands you the original instead of drawing it again. True, but the slow run was timed once on a busy Mac, and one zoom makes it 1.3×. It said more about the test than about Pixel, so I stopped using it. The samples are still in [`data/untouched-export.csv`](data/untouched-export.csv).
- **152× is one stage, not a whole export.** The edit is made up: 3,600 clips and 7,200 words. A short video gains less.
- **51× is every search after the first.** The first one reads the words from disk and is 1.4× faster.
- **The last two rows are the very first release against today's**, taking turns on the same recording. The first two rows are builds from before and after one change.
- **Two small things got slower.** Opening a project went from 25.9 to 30.8 ms and listing the library from 8.1 to 10.5 ms, because there is more in them now. You won't feel it, but it is in the data.

## The camera

Same recording, same Mac, same settings. On top is the first release, below is 0.4.1. There are three clicks. The first release gave two of them a shot. Today's gives all three.

[![The first release and today's, one above the other](media/first-and-now.jpg)](media/first-and-now.mp4)

## Try it on your Mac

You need [Pixel](https://github.com/duggal1/pixel-release/releases/latest), Python 3 and ffmpeg. It takes about a minute, and it works in a temporary folder, so your own recordings are never touched.

```sh
./measure/fixture.sh /tmp/pixel-test
python3 measure/run.py /tmp/pixel-test/screen.mp4 /Applications/Pixel.app
```

The first line draws the test recording: a screen where a panel opens at 4, 11 and 18 seconds. The second one times the app.

```
Pixel 0.4.1: 3 shots for 3 clicks
plan the camera   Pixel 0.4.1           29.9 ms   [33.5, 29.9, 30.2, 29.6, 29.1]
export the film   Pixel 0.4.1        19407.4 ms   [20254.9, 19407.4, 19322.3]
```

## What is here

| | |
|---|---|
| [`data/`](data) | Every sample behind the table |
| [`check.py`](check.py) | Works out the medians again |
| [`draw.py`](draw.py) | Draws the chart from the same data |
| [`measure/`](measure) | Makes the test recording and times the app |

Pixel itself is closed source, so its code is not here. What it does to your Mac's clock is.

Made by [Harshit Duggal](https://duggal.darkfunnel.pro).
