# 🎧 Tiếng Việt cho "Nghe bài viết": VieNeu-TTS v3 Turbo (Apache-2.0, giọng preset được phép dùng thương mại), CPU/ONNX.
#   python3 scripts/blog-listen/vieneu_say.py <câu.json: ["…"]> <thư mục ra> <giọng>  → 0.wav, 1.wav… (render.mjs gọi một lần mỗi bài)
import json, os, sys, time
from vieneu import Vieneu

texts, out, voice = json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2], sys.argv[3]
tts = Vieneu()
for i, t in enumerate(texts):
    for attempt in range(4):
        try:
            tts.save(tts.infer(t, voice=voice), os.path.join(out, f"{i}.wav"))
            break
        except Exception as e:  # lỗi tạm thời → thử lại 2/5/15 s
            if attempt == 3:
                sys.exit(f'VieNeu lỗi "{t[:50]}": {e}')
            time.sleep((2, 5, 15)[attempt])
