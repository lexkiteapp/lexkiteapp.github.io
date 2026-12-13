# Bằng chứng OpenTimestamps mồ côi (13/12/2026)

8 tệp `.ots` đóng dấu băm của 8 mục `publish` (seq 1850–1857, bài blog đăng 13/12 18:23Z, commit `0c4db31e11`) mà sổ `registry.jsonl` đã MẤT do đua ghi:
lượt `content-evidence` (commit `3a761dd010`) lấy sổ lúc bắt đầu, chạy ~30 phút, rồi `push-main.sh` đặt cả tệp sổ của nó đè lên bản main mới hơn của `blog-publish`.
Giữ lại (không xoá): mỗi tệp vẫn là bằng chứng Bitcoin rằng băm đó tồn tại từ trước thời điểm đóng dấu; nội dung mục nằm ở `git show 0c4db31e11:content/protection/registry.jsonl` (seq 1850–1857).
Nằm ngoài `ots/` để `scripts/test/protection.mjs` (mọi bằng chứng ứng với một mục sổ) vẫn nghiêm ngặt.
