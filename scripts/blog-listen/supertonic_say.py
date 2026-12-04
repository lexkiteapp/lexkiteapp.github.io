"""🎧 Supertonic 3 (OpenRAIL-M, ONNX/CPU): đọc từng câu → N.wav. Dùng: supertonic_say.py in.json outdir voice lang
Giấy phép cho dùng thương mại đầu ra; điều (e) buộc ghi rõ nội dung do máy tạo → trình phát luôn hiện "Giọng AI …"."""
import json, sys, time
from supertonic import TTS

src, out, voice, lang = sys.argv[1:5]
tts = TTS(auto_download=True)
style = tts.get_voice_style(voice_name=voice)
for i, text in enumerate(json.load(open(src, encoding="utf-8"))):
    for wait in (2, 5, 15, None):
        try:
            wav, _ = tts.synthesize(text, voice_style=style, lang=lang)
            tts.save_audio(wav, f"{out}/{i}.wav")
            break
        except Exception as e:  # lỗi tải/mô hình tạm thời
            if wait is None:
                raise
            print(f"thử lại: {e}", file=sys.stderr)
            time.sleep(wait)
