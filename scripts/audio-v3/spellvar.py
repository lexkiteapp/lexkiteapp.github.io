# Cổng ASR audio-v3: biến thể chính tả ĐỒNG NGHĨA (cùng cách đọc, ASR chọn một cách viết, văn bản app chọn cách kia) → cùng một dạng trước khi tính WER.
# Danh sách CỐ ĐỊNH, tường minh, hai chiều (cả chữ chuẩn và chữ nghe đều qua canon). KHÔNG theo mẫu chung / khoảng cách chuỗi; tên riêng KHÔNG vào đây
# (Lindqvist≠Lindquist vẫn trượt). WER_MAX 0,10 giữ nguyên; từ thiếu/thừa thật sự vẫn tính lỗi (scripts/test/spell-variants.mjs). Không phụ thuộc thư viện ngoài.
# Token đã qua bộ chuẩn hoá Whisper (chữ thường, dấu gạch nối → khoảng trắng).
VARIANTS = [
    (('ok',), 'okay'),                          # OK = okay
    (('e', 'mail'), 'email'),                   # e-mail = email
    (('any', 'more'), 'anymore'),               # any more = anymore
    (('web', 'site'), 'website'),               # Web site = website
    (('all', 'right'), 'alright'),              # all right = alright
    (('post', 'graduates'), 'postgraduates'),   # post-graduates = postgraduates
]
def canon(tokens):
    out, i, n = [], 0, len(tokens)
    while i < n:
        for seq, to in VARIANTS:
            k = len(seq)
            if tuple(tokens[i:i + k]) == seq: out.append(to); i += k; break
        else: out.append(tokens[i]); i += 1
    return out
def wrap(norm):
    """Bọc bộ chuẩn hoá: cùng giao diện (chuỗi → chuỗi), thêm canon sau chuẩn hoá."""
    return lambda t: ' '.join(canon(norm(t).split()))
