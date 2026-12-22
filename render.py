"""Offline deterministic export. Run python render.py --help for options."""
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
FRAMES = 364
FPS = 30


def main():
    parser = argparse.ArgumentParser(description="Render a Starwish card as H.264 MP4")
    parser.add_argument("--config", type=Path, help="JSON saved by the editor")
    parser.add_argument("--output", type=Path, default=Path("starwish.mp4"))
    parser.add_argument("--mute", action="store_true", help="Disable the original chimes")
    args = parser.parse_args()
    if not shutil.which("ffmpeg"):
        parser.error("Install ffmpeg and add it to PATH first")
    if args.output.suffix.lower() != ".mp4" or args.output.exists():
        parser.error("Choose a new .mp4 output path")
    cfg = None
    if args.config:
        if args.config.stat().st_size > 8 * 1024**2:
            parser.error("Configuration exceeds 8 MiB")
        cfg = json.loads(args.config.read_text(encoding="utf-8-sig"))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as tmp, sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto((ROOT / "index.html").as_uri())
        page.evaluate("window.ready")
        if cfg is not None:
            page.evaluate("""async x => {
              const next=validate(x);
              if(next.photo)next.photo=await normalize(next.photo);
              config=next;await refresh();
            }""", cfg)
        path = Path(tmp) / "render.mp4"
        cmd = ["ffmpeg", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
               "-vcodec", "mjpeg", "-i", "pipe:0"]
        if not args.mute and (cfg is None or cfg["sound"]):
            audio = Path(tmp) / "audio.f32"
            raw = page.evaluate("""() => {
              const data=new Uint8Array(chimes().buffer);
              let s='';
              for(let i=0;i<data.length;i+=16384)
                s+=String.fromCharCode(...data.subarray(i,i+16384));
              return btoa(s);
            }""")
            audio.write_bytes(base64.b64decode(raw))
            cmd += ["-f", "f32le", "-ar", "44100", "-ac", "1", "-i", str(audio),
                    "-c:a", "aac", "-b:a", "160k"]
        cmd += ["-c:v", "libx264", "-threads", "4", "-preset", "veryfast", "-crf", "16",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(path)]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as process:
            for frame in range(FRAMES):
                data = page.evaluate("""i => {
                  draw(i/30);
                  return screenCanvas.toDataURL('image/jpeg',.97).split(',')[1];
                }""", frame)
                process.stdin.write(base64.b64decode(data))
                if frame % 60 == 0:
                    print(f"{frame}/{FRAMES}", flush=True)
            process.stdin.close()
            if process.wait():
                raise RuntimeError("ffmpeg failed")
        browser.close()
        path.rename(args.output)
    print(args.output.resolve())


if __name__ == "__main__":
    main()
