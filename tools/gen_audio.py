#!/usr/bin/env python3
"""
Gerador dos efeitos sonoros e da musica de fundo do Cyber Detective.

Tudo e sintetizado com numpy (ondas quadradas/triangulares/ruido) e
convertido para MP3 mono de baixo debito com o ffmpeg, para o jogo ficar
leve. Nao e usado nenhum som de terceiros.

Uso:  python3 tools/gen_audio.py
Saida: assets/audio/*.mp3
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 22050
OUT = Path(__file__).resolve().parent.parent / "assets" / "audio"
OUT.mkdir(parents=True, exist_ok=True)
TMP = Path("/tmp/cd_audio")
TMP.mkdir(exist_ok=True)


def osc(freq, dur, wave_type="square", vibrato=0.0):
    t = np.arange(int(SR * dur)) / SR
    f = freq * (1 + vibrato * np.sin(2 * np.pi * 6 * t)) if vibrato else freq
    phase = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR
    if wave_type == "square":
        return np.sign(np.sin(phase)) * 0.6
    if wave_type == "tri":
        return 2 * np.arcsin(np.sin(phase)) / np.pi
    if wave_type == "saw":
        return 2 * ((phase / (2 * np.pi)) % 1) - 1
    return np.sin(phase)


def sweep(f0, f1, dur, wave_type="square"):
    t = np.arange(int(SR * dur)) / SR
    f = f0 + (f1 - f0) * (t / dur)
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase)
    return np.sign(s) * 0.6 if wave_type == "square" else s


def env(x, attack=0.005, release=0.08):
    n = len(x)
    e = np.ones(n)
    a = max(1, int(SR * attack))
    r = max(1, int(SR * release))
    e[:a] = np.linspace(0, 1, a)
    e[-r:] = np.minimum(e[-r:], np.linspace(1, 0, r))
    return x * e


def noise(dur, decay=8.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    return np.random.default_rng(1).uniform(-1, 1, n) * np.exp(-decay * t)


def seq(notes, dur, wave_type="square"):
    return np.concatenate([env(osc(f, dur, wave_type), release=dur * 0.5) for f in notes])


def write(name, data, vol=0.7, bitrate="40k"):
    data = data / (np.max(np.abs(data)) or 1) * vol
    pcm = (data * 32767).astype(np.int16)
    wav = TMP / f"{name}.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    mp3 = OUT / f"{name}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1",
                    "-b:a", bitrate, str(mp3)], check=True)
    print(f"  -> {name}.mp3 ({mp3.stat().st_size} bytes)")


def note(n):  # n em semitons a partir de A4=440
    return 440 * 2 ** (n / 12)


def make_sfx():
    write("click", env(osc(880, 0.06), release=0.05))
    write("collect", seq([note(3), note(7), note(12)], 0.07))
    write("scan", env(sweep(300, 1400, 0.45), release=0.1) * 0.7
          + env(sweep(1400, 300, 0.45), release=0.1) * 0.2)
    write("correct", seq([note(0), note(4), note(7), note(12)], 0.09, "tri"))
    write("wrong", env(sweep(220, 90, 0.35), release=0.15) + noise(0.35, 6) * 0.3)
    write("hit", env(sweep(180, 50, 0.3), release=0.2) + noise(0.3, 10) * 0.6)
    write("shield", seq([note(0), note(5), note(9), note(14), note(17)], 0.06, "tri"))
    write("levelup", seq([note(0), note(4), note(7), note(12), note(7), note(12), note(16)], 0.11))
    write("gameover", seq([note(7), note(4), note(0), note(-5)], 0.22, "saw"))


def make_music():
    """Loop de ~14 s a 128 bpm: baixo + arpejo + percussao leve (estilo chiptune)."""
    bpm = 128
    beat = 60 / bpm
    prog = [(-12, [0, 3, 7]), (-16, [0, 4, 7]), (-14, [0, 3, 7]), (-19, [0, 4, 7])]  # Am F G E-ish
    bars = []
    for root, chord in prog * 2:
        bar = []
        for b in range(4):
            bass = env(osc(note(root), beat, "tri"), release=beat * 0.4) * 0.9
            arp_notes = [note(root + 24 + c) for c in chord + [chord[1]]]
            arp = np.concatenate([env(osc(f, beat / 4, "square"), release=beat / 8) * 0.28
                                  for f in arp_notes])
            hat = np.zeros(len(bass))
            tick = noise(0.04, 60) * 0.25
            hat[: len(tick)] += tick
            hat[len(bass) // 2: len(bass) // 2 + len(tick)] += tick
            n = min(len(bass), len(arp), len(hat))
            bar.append(bass[:n] + arp[:n] + hat[:n])
        bars.append(np.concatenate(bar))
    write("music", np.concatenate(bars), vol=0.5, bitrate="32k")


if __name__ == "__main__":
    print("A gerar audio em", OUT)
    make_sfx()
    make_music()
    print("Concluido.")
