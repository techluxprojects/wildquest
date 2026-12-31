"""Build the web mix from the six original Sound recordings.

Run with Python 3, NumPy and FFmpeg. Set FFMPEG to a binary path if needed.
"""
from pathlib import Path
import os
import subprocess
import wave

import numpy as np


SOURCE = Path(__file__).resolve().parent
DEST = SOURCE.parent / 'public' / 'audio'
FFMPEG = os.getenv('FFMPEG', 'ffmpeg')
RATE = 48000
DEST.mkdir(exist_ok=True)


def read(name):
    with wave.open(str(SOURCE / (name + '.wav')), 'rb') as wav:
        assert (wav.getnchannels(), wav.getframerate(), wav.getsampwidth()) == (2, RATE, 2)
        raw = wav.readframes(wav.getnframes())
        return np.frombuffer(raw, '<i2').astype(np.float32).reshape(-1, 2) / 32768


def render(name, source, start, end, level, attack=.01, release=.04, overlap=0):
    clip = source[round(start * RATE):round(end * RATE)].copy()
    if overlap:
        # Fold the tail back onto the start to match the two sides of a loop.
        count = round(RATE * overlap)
        theta = np.linspace(0, np.pi / 2, count)[:, None]
        clip[:count] = np.cos(theta) * clip[-count:] + np.sin(theta) * clip[:count]
        clip = clip[:-count]
    else:
        for side, duration in ((clip, attack), (clip[::-1], release)):
            count = round(RATE * duration)
            side[:count] *= np.linspace(0, 1, count)[:, None]

    # Match the active RMS of each short dialogue line. Apply a soft peak limiter.
    rms = np.mean(clip ** 2) ** .5
    assert rms > .00001
    clip *= 10 ** (level / 20) / rms
    clip = .91 * np.tanh(clip / .91)
    encoded = (clip * 32767).astype('<i2').tobytes()
    output = DEST / (name + '.mp3')
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE),
                    '-ac', '2', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-q:a', '2',
                    str(output)], input=encoded, check=True)
    result = subprocess.check_output([FFMPEG, '-v', 'error', '-i', str(output),
                                      '-f', 's16le', '-ac', '2', '-ar', str(RATE), 'pipe:1'])
    assert abs(len(encoded) - len(result)) < RATE * 4 * .05
    print('%s %.2fs %.1f dB RMS' % (name, len(clip) / RATE,
                                     20 * np.log10(np.mean(clip ** 2) ** .5)))


def main():
    score = read('score')
    for i in range(8):
        # The river chase resolves over the opening chord of the cave cue.
        end = (i + 1) * 18 + (1.35 if i == 3 else 0)
        render('music-' + str(i + 1), score, i * 18, end, -22,
               attack=.45 if i == 4 else .012, release=1.2 if i == 3 else .55)
    render('combat', read('combat'), 0, 32, -21, attack=.004, release=.02)
    leena, maya, rourke = read('leena'), read('maya'), read('rourke')
    lines = [
        (leena, .04, 6.86),
        (leena, 8.07, 14.84),
        (maya, .02, 6.02),
        (rourke, .08, 6.8),
        (maya, 7.39, 13.02),
        (leena, 16.29, 22.13),
        (leena, 23.89, 29.89),
        (maya, 15.09, 21.52),
    ]
    for i, (source, start, end) in enumerate(lines, 1):
        render('voice-' + str(i), source, start, end, -18)
    effects = read('effects')
    render('wolf', effects, 0, 2.4, -20)
    render('jaguar', effects, 4.01, 6.13, -20)
    render('knife', effects, 12.55, 12.93, -21)
    render('splash', effects, 14.95, 16.45, -22)
    render('step', effects, 8.0, 8.39, -23)
    render('jungle', effects, 19.41, 31.88, -25, overlap=1.4)


if __name__ == '__main__':
    main()
