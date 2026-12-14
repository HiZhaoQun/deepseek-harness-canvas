"""Build the narration track, background music and scene timeline.

Voice: the 大肥鱼 "活泼少女 · 晓伊" preset (Edge TTS zh-CN-XiaoyiNeural, +8% rate,
+2Hz pitch), the same voice pack the fatfish / Coopanion pet uses.

Run:
    python promo/make_audio.py            # synth missing clips + rebuild mix + timeline.js
    python promo/make_audio.py --force    # re-synthesize every clip
"""
from __future__ import annotations

import asyncio
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / "audio"
AUDIO.mkdir(exist_ok=True)
FFMPEG = os.environ.get("FFMPEG", r"C:\ProgramData\chocolatey\bin\ffmpeg.exe")
VOICE = "zh-CN-XiaoyiNeural"
RATE = "+8%"
PITCH = "+2Hz"
SR = 44100
LEAD = 0.45
TAIL = 0.5
MIN_SCENE = 4.2


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True)


async def synth(text: str, mp3: Path) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
    await communicate.save(str(mp3))


def decode(mp3: Path, wav: Path) -> None:
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-i", str(mp3),
         "-ar", str(SR), "-ac", "1", str(wav)])


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        channels = wf.getnchannels()
        frames = wf.readframes(wf.getnframes())
    data = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    if channels == 2:
        data = data.reshape(-1, 2).mean(axis=1)
    return data


def write_wav(path: Path, stereo: np.ndarray) -> None:
    clipped = np.clip(stereo, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def trim_silence(samples: np.ndarray) -> np.ndarray:
    loud = np.where(np.abs(samples) > 0.012)[0]
    if loud.size == 0:
        return samples
    start = max(0, loud[0] - int(0.05 * SR))
    end = min(samples.size, loud[-1] + int(0.12 * SR))
    return samples[start:end]


def build_bgm(total: float) -> np.ndarray:
    """A soft music-box arpeggio over a warm pad; simple and cute."""
    bpm = 96.0
    beat = 60.0 / bpm
    bar = 4 * beat
    chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
    ]
    n = int(total * SR) + 1
    out = np.zeros(n, dtype=np.float32)
    pad = np.zeros(n, dtype=np.float32)

    bars = int(total / bar) + 1
    for index in range(bars):
        chord = chords[index % 4]
        start = index * bar
        end = min(total + 0.3, start + bar + 0.35)
        a = int(start * SR)
        b = min(n, int(end * SR))
        if a >= n:
            break
        t = np.arange(b - a) / SR
        env = np.minimum(1.0, t / 0.7) * np.minimum(1.0, (t[-1] - t + 1e-4) / 0.9)
        for frequency in chord[:3]:
            pad[a:b] += 0.028 * np.sin(2 * np.pi * frequency * t + index * 0.4) * env

    pattern = [0, 2, 1, 3, 2, 0, 3, 1]
    step = beat / 2
    cursor = 0.0
    index = 0
    while cursor < total - 0.4:
        chord = chords[int(cursor / bar) % 4]
        frequency = chord[pattern[index % 8]]
        a = int(cursor * SR)
        length = int(0.95 * SR)
        b = min(n, a + length)
        t = np.arange(b - a) / SR
        env = np.exp(-t * 4.2) * np.minimum(1.0, t / 0.004)
        tone = (np.sin(2 * np.pi * frequency * t)
                + 0.28 * np.sin(4 * np.pi * frequency * t)
                + 0.10 * np.sin(6 * np.pi * frequency * t))
        out[a:b] += 0.07 * env * tone
        # soft high tick on the off-beats
        if index % 2 == 1:
            tick_len = int(0.06 * SR)
            tb = min(n, a + tick_len)
            tt = np.arange(tb - a) / SR
            out[a:tb] += 0.012 * np.exp(-tt * 60) * np.sin(2 * np.pi * 2600 * tt)
        cursor += step
        index += 1

    out = out + pad
    fade_in = int(0.9 * SR)
    fade_out = int(1.6 * SR)
    out[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
    out[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)
    peak = max(1e-6, float(np.abs(out).max()))
    return out / peak * 0.20


async def main() -> None:
    force = "--force" in sys.argv
    script = json.loads((ROOT / "script.json").read_text(encoding="utf-8"))
    clips: list[np.ndarray] = []

    for index, scene in enumerate(script):
        mp3 = AUDIO / f"seg-{index:02d}.mp3"
        wav = AUDIO / f"seg-{index:02d}.wav"
        if force or not mp3.exists():
            print(f"synthesize {scene['id']} ...")
            await synth(scene["text"], mp3)
        decode(mp3, wav)
        samples = trim_silence(read_wav(wav))
        clips.append(samples)
        print(f"  {scene['id']}: {samples.size / SR:.2f}s")

    scenes = []
    cursor = 0.0
    for index, (scene, clip) in enumerate(zip(script, clips)):
        duration = clip.size / SR
        length = max(MIN_SCENE, LEAD + duration + TAIL)
        start = cursor
        end = cursor + length
        scenes.append({
            "id": scene["id"],
            "text": scene["text"],
            "start": round(start, 3),
            "end": round(end, 3),
            "voiceStart": round(start + LEAD, 3),
            "voiceDuration": round(duration, 3),
        })
        cursor = end
    total = round(cursor, 3)

    voice = np.zeros(int(total * SR) + SR, dtype=np.float32)
    for scene, clip in zip(scenes, clips):
        a = int(scene["voiceStart"] * SR)
        peak = max(1e-6, float(np.abs(clip).max()))
        voice[a:a + clip.size] += clip / peak * 0.82
    voice = voice[:int(total * SR)]

    bgm = build_bgm(total)
    if bgm.size < voice.size:
        bgm = np.pad(bgm, (0, voice.size - bgm.size))
    bgm = bgm[:voice.size] * 0.42

    stereo = np.stack([voice + bgm, voice + bgm], axis=1)
    write_wav(AUDIO / "mix.wav", stereo)

    timeline = {"total": total, "voice": VOICE, "rate": RATE, "pitch": PITCH, "scenes": scenes}
    (ROOT / "timeline.js").write_text(
        "window.__TIMELINE__ = " + json.dumps(timeline, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    def stamp(seconds: float) -> str:
        ms = int(round(seconds * 1000))
        h, ms = divmod(ms, 3_600_000)
        m, ms = divmod(ms, 60_000)
        s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    cues = []
    for index, scene in enumerate(scenes, start=1):
        cues.append(f"{index}\n{stamp(scene['start'] + 0.1)} --> {stamp(scene['end'] - 0.1)}\n{scene['text']}\n")
    (ROOT / "captions.srt").write_text("\n".join(cues), encoding="utf-8")
    print(f"total {total:.2f}s -> timeline.js, audio/mix.wav")


if __name__ == "__main__":
    asyncio.run(main())

