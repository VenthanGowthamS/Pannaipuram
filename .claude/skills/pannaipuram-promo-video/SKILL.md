---
name: pannaipuram-promo-video
description: Make, change or publish a Pannaipuram promo video (3D village, Tamil captions, music), including the YouTube Short, LinkedIn post and WhatsApp status. Use for any new promo, scene fix, thumbnail or post about it.
---

# Pannaipuram promo video

The project is in `marketing/promo-3d/` of github.com/VenthanGowthamS/Pannaipuram. Read its `README.md` first: files, rebuild command, frame checks. The finished film is `marketing/pannaipuram-3d-promo.mp4` (66 s, 1080x1920).

**The test for every video:** can a grandparent follow it with the sound off, and will a child enjoy it?

## 1. Before drawing anything

- Read `CLAUDE.md`, the PWA code in `pwa/` and the old promos. Show only features the app has today.
- Take positions from Google Maps, then ask Venthan what Maps misses. The Karuppasamy Kovil beside the bus stop is not marked there.
- List the features to show: bus timings, auto, acting driver, doctors, சங்கமம் village news, feedback, emergency numbers, local services.

## 2. What it must look like

These came from Venthan's corrections. Keep to them unless he says otherwise.

| Subject | Rule |
|---|---|
| Bus | A real Tamil Nadu government bus, blue and white, Tamil destination board. Show the whole bus at least once. It drives on the **left** |
| Auto | A real yellow and black Indian auto, not a toy shape |
| People | Realistic, warm Tamil village faces. Schoolgirl has small vibhuti and kungumam |
| Amma's bags | One kattai pai and one plastic cover, both hanging down at arm's length |
| Hospital | Name on screen: PTV பத்மாவதி மருத்துவமனை |
| School | On screen for about one second only |
| Feedback scene | At home, not at the tea shop |
| Mood | Light. **No ambulance scenes** |
| Voice | None for now: music and captions only |

- Captions: short spoken Tamil, large, one idea at a time. Never "வணக்கம்".
- Music: original, from `music.py`. Do not use film songs or other people's tracks.
- Mark AI photos "AI படம்" on screen.
- End on the QR code and `app.pannaipuram.com`. Decode the QR from a real frame to check it.
- **First frame is a bright cover, never black.** WhatsApp and other apps use it as the preview.

## 3. Build and check

1. Check single frames of every changed scene with `preview.py` before any full render.
2. Render only the changed scenes: `./build.sh 0 5`. A full build takes about 25 minutes.
3. Check the final file: length, 1080x1920, bright first frame, sound present, QR opens `https://app.pannaipuram.com/?install=1`.
4. Send **one** video file, not several versions.

## 4. Privacy

- The repo is public. Never commit `marketing/promo-3d/api/`: it holds real phone numbers.
- Use sample names and numbers for drivers and news posts.
- A real doctor's name or timing on screen needs Venthan's OK for each new video.

## 5. Publish

Get Venthan's OK on the final video and text before anything goes public.

### YouTube (@Consistency.Compounds)

- Easiest: Venthan uploads from his phone, then Claude fixes the details through the Zapier YouTube connection. In December 2026, uploads through Zapier failed three times with "429 Too Many Requests"; edits worked.
- Before retrying a failed upload, list the channel's videos, so there is no duplicate.
- Update with `PUT /youtube/v3/videos?part=snippet,status`. It replaces everything in those parts, so read the video first and send every field back, including `privacyStatus` and `categoryId`.
- Set: Tamil + English title, description with the install link and an AI note, language `ta`, not made for kids, `containsSyntheticMedia: true`.
- Read the settings back. The AI label and tags did not appear in the read-back last time, so confirm those in YouTube Studio.
- Thumbnail: YouTube picks its own frame. To use the cover, set the thumbnail to `https://i.ytimg.com/vi/<VIDEO_ID>/frame0.jpg` (the first frame, small), or upload a full-size cover in the YouTube Studio app. Old thumbnails can stay cached for hours.
- The Zapier connection does not show drafts. Venthan deletes those in the app.

### LinkedIn

- Attach the **video file**, not a YouTube link. The video on a live post can't be swapped.
- Post about how it was made and what was fixed, not the app again. The audience includes Singapore, so explain village terms.
- Hook in the first two lines, short lines, ❌ → ✅ list, one takeaway, one question. Every claim must be true.
- YouTube and GitHub links go in the first comment.
- No dot in a hashtag: `#Claude5.6` breaks. Hashtags may turn blue only after saving.
- Claude can't post to LinkedIn. Give the text ready to copy.

Opening that worked:

> AI built my village in 3D.
>
> It missed the temple. 🛕

### WhatsApp

- Status 1: the video, with a short Tamil caption and `https://app.pannaipuram.com/?install=1`. Status 2: the YouTube link. Statuses play oldest first.
- Check that the end with the QR code isn't cut off.
- Also send the video to the village groups, because a status disappears after 24 hours.

## 6. More cinematic shots with Blender

`marketing/promo-3d/blender/shot.py` is a first test: natural light and shadow, but the bus is still boxy and the hills are soft.

    pip install bpy                        # Blender as a Python package
    python3 shot.py q.png 16 35            # quick look, about 15 seconds
    python3 shot.py shot.png 24 100        # full size, about 3 minutes

- Those times are for 2 CPU cores and no graphics chip. At that speed 10 seconds of video (24 fps) takes about 11 hours, so use Blender for one or two hero shots only, or render on a machine with a graphics chip.
- Next improvements: better bus, tree and house models (check each licence), and sharper hills.
- HyperFrames (HTML to video, open source) works much like our current Three.js build. Not tested here yet.

## 7. After each video

Add what Venthan corrected to the table in section 2, so he never has to say it twice.
