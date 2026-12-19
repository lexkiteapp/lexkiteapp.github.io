# Tiền tố phương án đề thi ("(A) …", "A. …", "C. …"): người đọc tên chữ cái, máy nhận dạng hay viết thành từ ("C." → "See,", "A." → "Ay,"). Chỉ ở TIỀN TỐ phương án
# coi tên chữ cái nghe thành từ đồng âm là khớp phát âm; ngưỡng WER chung không đổi, từ khác thật sự vẫn trượt (scripts/test/opt-letter.mjs). Không phụ thuộc thư viện ngoài.
import re
ALIAS = {'a': {'ay', 'eh', 'ey', 'a', 'aye'}, 'b': {'bee', 'be', 'b'}, 'c': {'see', 'sea', 'cee', 'si', 'c'}, 'd': {'dee', 'de', 'd'}}
_PRE = re.compile(r'^\s*(?:\(([A-D])\)|([A-D])\.)(?=\s)')
def prefix_letter(ref_raw):
    m = _PRE.match(str(ref_raw)); return (m.group(1) or m.group(2)).lower() if m else ''
def align(ref_raw, r, h):
    """r, h = token đã chuẩn hoá của ref/hyp. Trả h với từ đầu thay bằng chữ cái nếu ref mở bằng tiền tố phương án và máy nghe tên chữ cái thành từ đồng âm."""
    L = prefix_letter(ref_raw)
    if not L or not h: return h
    if r and r[0] == L and h[0] in ALIAS[L] and h[0] != L: return [L] + list(h[1:])
    # "(A) …": bộ chuẩn hoá Whisper XOÁ chữ trong ngoặc nên ref mất chữ cái còn bản nghe có "A."/"See," → bỏ từ đầu bản nghe (chỉ khi là tên chữ cái đúng)
    if str(ref_raw).lstrip().startswith('(') and h[0] in ALIAS[L] and (not r or r[0] != L or (len(h) > 1 and h[1] == L)): return list(h[1:])
    return h
