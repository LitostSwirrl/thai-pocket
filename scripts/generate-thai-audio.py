#!/usr/bin/env python3
"""Pre-generate offline male Thai MP3 audio files using Google Cloud TTS Chirp 3 HD."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import subprocess
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
PHRASES_DIR = ROOT_DIR / "src" / "data" / "phrases"
OUT_DIR = ROOT_DIR / "public" / "audio" / "th"
MANIFEST_PATH = ROOT_DIR / "src" / "data" / "audioManifest.json"

GCP_PROJECT = os.environ.get("TTS_GCP_PROJECT", "thai-learning-8198a")
VOICE_NAME = os.environ.get("TTS_VOICE_NAME", "th-TH-Chirp3-HD-Charon")


def get_access_token() -> str:
    return subprocess.check_output(
        ["gcloud", "auth", "print-access-token", "--quiet"],
        text=True,
    ).strip()


def normalize_spoken_thai(raw: str) -> str:
    return " ".join(raw.strip().split())


def synthesize_mp3(text: str, token: str) -> bytes:
    payload = json.dumps(
        {
            "input": {"text": text},
            "voice": {
                "languageCode": "th-TH",
                "name": VOICE_NAME,
            },
            "audioConfig": {
                "audioEncoding": "MP3",
            },
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        "https://texttospeech.googleapis.com/v1/text:synthesize",
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Goog-User-Project": GCP_PROJECT,
            "Content-Type": "application/json; charset=utf-8",
        },
    )

    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            audio = base64.b64decode(body["audioContent"])
            if len(audio) > 800:
                return audio
            raise RuntimeError(f"Audio too small ({len(audio)} bytes)")
        except Exception:
            if attempt == 4:
                raise
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError("Unreachable")


def collect_targets() -> dict[str, str]:
    targets: dict[str, str] = {}
    for json_path in sorted(PHRASES_DIR.glob("*.json")):
        items = json.loads(json_path.read_text(encoding="utf-8"))
        for item in items:
            raw = item.get("thai", "").strip()
            if raw:
                targets[raw] = normalize_spoken_thai(raw)
            for opt in item.get("options") or []:
                opt_raw = opt.get("thai", "").strip()
                if opt_raw:
                    targets[opt_raw] = normalize_spoken_thai(opt_raw)
    return targets


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    targets = collect_targets()

    hash_to_spoken: dict[str, str] = {}
    manifest: dict[str, str] = {}
    for raw, spoken in sorted(targets.items()):
        key = f"{VOICE_NAME}|{spoken}"
        digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
        hash_to_spoken[digest] = spoken
        manifest[raw] = f"audio/th/{digest}.mp3"

    to_fetch: list[tuple[str, str]] = []
    skipped = 0
    for digest, spoken in sorted(hash_to_spoken.items()):
        out_path = OUT_DIR / f"{digest}.mp3"
        if out_path.exists() and out_path.stat().st_size > 800:
            skipped += 1
        else:
            to_fetch.append((digest, spoken))

    token = get_access_token() if to_fetch else ""
    downloaded = 0
    failures: list[tuple[str, str, str]] = []

    def _worker(pair: tuple[str, str]) -> tuple[str, int]:
        digest, spoken = pair
        mp3 = synthesize_mp3(spoken, token)
        (OUT_DIR / f"{digest}.mp3").write_bytes(mp3)
        time.sleep(0.25)
        return digest, len(mp3)

    if to_fetch:
        with ThreadPoolExecutor(max_workers=2) as pool:
            futures = {pool.submit(_worker, p): p for p in to_fetch}
            for fut in as_completed(futures):
                digest, spoken = futures[fut]
                try:
                    fut.result()
                    downloaded += 1
                except Exception as exc:
                    failures.append((digest, spoken[:40], str(exc)))

    valid_files = {f"{digest}.mp3" for digest in hash_to_spoken}
    pruned = 0
    for existing in list(OUT_DIR.glob("*.mp3")):
        if existing.name not in valid_files:
            existing.unlink()
            pruned += 1

    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    total_bytes = sum(f.stat().st_size for f in OUT_DIR.glob("*.mp3"))
    total_chars = sum(len(s) for s in hash_to_spoken.values())
    print(
        json.dumps(
            {
                "voice": VOICE_NAME,
                "manifestEntries": len(manifest),
                "uniqueAudioFiles": len(hash_to_spoken),
                "totalCharacters": total_chars,
                "downloaded": downloaded,
                "skipped": skipped,
                "pruned": pruned,
                "failures": len(failures),
                "totalMB": round(total_bytes / (1024 * 1024), 2),
            },
            ensure_ascii=False,
        )
    )
    if failures:
        print("FAILURES:", failures[:10])
        raise SystemExit(1)


if __name__ == "__main__":
    main()
