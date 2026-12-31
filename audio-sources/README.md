# Jungle Quest sound and trailer

OpenAI Sound generated these original stereo recordings for the game. Three English VoiceCaster performances play Maya Sen, Dr. Leena Varma and Rourke Vale. The expanded campaign continues the actors’ original recording sessions. No external songs, field recordings or film footage were used.

| Recording | Published mix |
| --- | --- |
| score.wav | Stage themes for regions 1, 2, 4, 5, 7, 8, 11 and 12 |
| score-extra.wav | Stage themes for The Prison of Beasts, The Devil’s Pass, The Sky Sanctuary and Rourke’s Stronghold |
| combat.wav | Shared combat percussion and strings |
| effects.wav | Wolf, jaguar, boot step, blade, water splash and rainforest loop |
| leena.wav | The trailer warning, stage 8 and original edition takes |
| leena-extra.wav | Stages 1, 9, 10, 11 and the opening epilogue line |
| leena-trails-extra.wav | Stage 2 |
| maya.wav | Stages 4, 7 and 12 |
| maya-extra.wav | Stages 3, 6 and the epilogue reply |
| rourke.wav | Stage 5 |

Run `python audio-sources/mix.py` and then `python audio-sources/mix_expansion.py` to recreate all 36 MP3s in `public/audio`. The scripts need Python 3 with NumPy and FFmpeg on PATH. The optional FFMPEG environment variable selects another FFmpeg executable. These steps trim individual cues, level each mix, blend the ambience loop and verify decoded duration against the edited audio. Keep the source directory out of the public build.

The first edition retains track IDs 1 through 8. In stage order, the expanded score uses 1, 2, 9, 3, 4, 10, 5, 6, 11, 12, 7 and 8. Dialogue uses 9, 10, 11, 3, 4, 12, 5, 6, 13, 14, 15 and 8. Epilogue clips 16 and 17 play back to back in 10.1 seconds. The teaser preserves its own opening line from clip 1.

The 35-second teaser in `public/trailer.mp4` uses ten shots directed in the game’s own renderer. Its soundtrack combines three voice lines, two stage themes, two animal calls, the combat theme and rainforest ambience. It uses the game’s models and landscapes with titles and subtitles in Cinzel and Barlow. To inspect the storyboard, run `node tools/trailer.mjs --proof` from the project root with the project dependencies installed and Chrome available. Run `node tools/trailer.mjs` to render the full H.264 and AAC movie at 1280 × 720 and 24 fps. This opens a temporary local Vite server and off-screen Chrome, independent of the game and player saves.
