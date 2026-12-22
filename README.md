# The numbers behind Pixel

[Pixel](https://pixel.finrow.pro) is a Mac screen recorder that edits itself. On its [case study](https://duggal.darkfunnel.pro/casestudy/pixel) I say some of it got 446 times faster. If I read that on someone else's site, I would want to see the samples. So here they are.

![Before and after, for four jobs in Pixel. One square is the time today's version takes.](media/numbers.svg)

One square is the time today's version takes. The grey ones are what it used to cost.

| What | Before | Now | Change | Samples |
|---|---:|---:|---:|---|
| Export ten untouched minutes of 4K at 60 fps | 439.5 s | 0.985 s | 446× | 1 and 3 |
| Lower the music under a voice, one-hour edit | 294 ms | 1.93 ms | 152× | 10 and 10 |
| Search 32 long transcripts for a word nobody said | 43.8 ms | 0.86 ms | 51× | 90 and 90 |
| Plan the camera for a 24 second recording | 435.9 ms | 33.5 ms | 13× | 5 and 5 |
| Export that recording, fully edited | 25.8 s | 19.4 s | 1.3× | 3 and 3 |

Medians, on one M1 Mac with 8 GB of memory. Work them out again yourself:

```sh
python3 check.py
```

## Read this before you believe me

- **446× is for a recording you did not change.** If there is nothing to draw, Pixel hands you the original instead of drawing it all again. Add one zoom and it has to render, and then the honest number is the 1.3× on the last row. The old version took over seven minutes, so I timed it once, while the Mac was busy. Read it as “hundreds of times”, not as a stopwatch.
- **152× is one stage, not a whole export.** The edit is made up: 3,600 clips and 7,200 words. A short video gains less.
- **51× is every search after the first.** The first one reads the words from disk and is 1.4× faster.
- **The last two rows are the very first release against today's**, taking turns on the same recording. The first three rows are builds from before and after one change.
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
