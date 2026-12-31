# Jungle Quest asset register

## In the game

| Files | Creator / source | Rights and use |
| --- | --- | --- |
| public/island.png | Original title illustration from the built-in OpenAI image generation tool, generated for this project | Generated output, subject to the applicable OpenAI terms |
| src/Actors.tsx, src/sculpt.ts, src/explorer.ts, src/fauna.ts | Original geometry, skeletons, tools and motion authored for this game | Project source |
| src/World.tsx, src/terrain.ts, src/levels, src/Props.tsx, src/Moments.tsx | Original terrain, plants, landmarks, interactive props, particles and animated materials | Project source |
| public/audio/music-1.mp3 through music-8.mp3 and combat.mp3 | Original instrumental music generated with OpenAI Sound (reused across stages 03, 06, 09, and 10 via `audioTrack` in `src/campaign.ts`) | Generated output, subject to the applicable OpenAI terms |
| public/audio/voice-1.mp3 through voice-8.mp3 | Three VoiceCaster performances directed through OpenAI Sound (mapped via `voiceTrack` in `src/campaign.ts`; subtitles always reflect the 12-stage script) | Generated output, subject to the applicable OpenAI terms |
| public/audio/jaguar.mp3, wolf.mp3, jungle.mp3, splash.mp3, step.mp3, knife.mp3 | OpenAI Sound effects and ambience | Generated output, subject to the applicable OpenAI terms |
| public/trailer.mp4 | Offline render of the original models and stage art using tools/trailer.tsx and tools/trailer.mjs with the project recordings | Same sources as above |
| Compass emblem, map and HUD | Custom SVG, CSS and canvas drawing, plus lucide-react icons | Project source and Lucide ISC / MIT notices |
| Cinzel, Barlow, Barlow Condensed | Local Fontsource packages | SIL Open Font License 1.1 |

See public/third-party-notices.txt for package notices. Source recordings and reproducible mixes are described in audio-sources/README.md. The inherited Soldier.glb has been preserved in original-assets outside the game distribution and is unused. No third-party character model or commercial game assets are required.

## Final title illustration prompt

Wide landscape 16:9 key art background for a premium original adventure videogame title screen. No writing whatsoever. Full bleed, richly layered painterly digital matte painting in the tradition of detailed painted adventure book covers with tactile brushwork, atmospheric, cinematic and alive. Composition vitally important: left 43 percent in deep midnight petrol green shadow framed by dense dark silhouetted tropical fronds and falling vines to hold future menu text, very quiet on left. On the RIGHT at x=73%, a striking, heroic adult South Asian female cartographer seen from behind, entire figure, she stands on a crumbled mossy carved stone cliff edge, surveying an immense lost jungle valley. Her head at 36 percent height and boots near bottom 87 percent. Dark windblown ponytail, warm brown skin, rolled-up ivory field shirt, billowing vermilion red scarf blown toward left, russet leather explorer backpack, moss green cargo trousers and tall brown boots, a coiled rope, old folded map in her hand. A small brown capuchin monkey sits on the ledge near her feet. Deep perspective. In the mid distance centered at x=58% a monumental vine-clad ancient stepped stone sanctuary crowned by a thin enormous standing gold ring, carved terraces, shining waterfalls cascading impossibly from the ruins into a turquoise river, flock of tiny birds. Beyond it misty teal jungle mountains catching warm light; brilliant pale apricot sun breaking through hazy clouds above the ruins. Contrasting emerald and deep cyan shadow, luminous warm golden jungle mist and delicate sunshafts, golden rim light on silhouette. Dramatic layers of framing foliage and red tropical flowers on right and upper edges, evocative of a grand perilous expedition. Handcrafted lush realistic painterly art, richly textured and clear focal point. NO letters, text, banners, borders, overlays, UI, logos, watermark, typography.
