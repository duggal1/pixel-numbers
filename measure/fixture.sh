#!/bin/bash
# Draws the test recording: a 24 s, 2880x1800, 60 fps screen where a panel opens at 4, 11 and 18 s.
# Two coloured squares sit 400 px apart around each click, so the camera can be measured from the finished film.
set -euo pipefail
out=$1; mkdir -p "$out"; cd "$out"
bars="drawbox=0:0:2880:96:0xf1f1f4:fill,drawbox=0:96:420:1704:0xf7f7f9:fill"
for i in 0 1 2 3 4 5 6 7 8; do bars+=",drawbox=60:$((180+i*90)):260:28:0xdcdce3:fill,drawbox=520:$((180+i*170)):2200:24:0xe8e8ee:fill,drawbox=520:$((230+i*170)):1500:24:0xeeeef3:fill"; done
# click centres: (900,560) (2000,1150) (1000,1250)
marks="drawbox=688:548:24:24:0xff00ff:fill,drawbox=1088:548:24:24:0x00ffff:fill,drawbox=1788:1138:24:24:0xff0000:fill,drawbox=2188:1138:24:24:0x00ff00:fill,drawbox=788:1238:24:24:0x0000ff:fill,drawbox=1188:1238:24:24:0xffff00:fill"
panel() { echo "drawbox=$(($1-420)):$(($2-270)):840:540:0xffffff:fill,drawbox=$(($1-420)):$(($2-270)):840:540:0x9aa0ff:6,drawbox=$(($1-360)):$(($2-200)):520:40:0x30303a:fill,drawbox=$(($1-360)):$(($2+130)):220:80:0x3b5bff:fill"; }
still() { ffmpeg -nostdin -v error -y -f lavfi -i "color=0xffffff:s=2880x1800" -vf "format=rgb24,$2" -frames:v 1 "$1.png"; }
still s0 "$bars,$marks"; still s1 "$bars,$(panel 900 560),$marks"; still s2 "$bars,$(panel 2000 1150),$marks"; still s3 "$bars,$(panel 1000 1250),$marks"
printf "file s0.png\nduration 4.05\nfile s1.png\nduration 7\nfile s2.png\nduration 7\nfile s3.png\nduration 5.95\nfile s3.png\n" > list.txt
say -v Samantha -r 178 -o talk.aiff "This is the order page. I click the first order, and a panel opens with everything in it. Now the second one, on the right. It shows the customer, the total and the delivery date. And here is the third. Nothing on this screen moved unless I clicked, so the camera should know exactly where to look, and it should already be there."
ffmpeg -nostdin -v error -y -f concat -i list.txt -i talk.aiff -f lavfi -i "anoisesrc=color=brown:amplitude=0.06:seed=7:r=48000" -filter_complex "[1:a]aresample=48000,volume=-10dB,adelay=400,apad[v];[2:a]lowpass=3000[n];[v][n]amix=2:normalize=0,atrim=0:24[a]" -map 0:v -map "[a]" -r 60 -t 24 -c:v hevc_videotoolbox -b:v 30M -tag:v hvc1 -c:a aac -b:a 256k screen.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 screen.mp4
