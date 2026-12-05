"""Tải lên / xoá / gộp lịch sử trên dataset PRIVATE Hugging Face cho bản sao lưu ngoài GitHub (scripts/ops/offsite-hf.mjs, docs/BACKUP.md).
python3 scripts/ops/hf_put.py repo [<repo_id>]            -> in repo_id (mặc định <whoami>/lexkite-backup), tạo PRIVATE nếu chưa có
python3 scripts/ops/hf_put.py put <repo_id> <file> <path>  -> tải 1 file (xet/LFS)
python3 scripts/ops/hf_put.py get <repo_id> <path> <dir>   -> tải về (diễn tập), in đường dẫn file
python3 scripts/ops/hf_put.py rm <repo_id> <path>          -> xoá 1 file
python3 scripts/ops/hf_put.py squash <repo_id>             -> gộp lịch sử về 1 commit (bản cũ không chiếm dung lượng mãi)
Token: HF_TOKEN (fine-grained, ghi repo của chính chủ). Không in token."""
import os, sys
from huggingface_hub import HfApi, hf_hub_download
from huggingface_hub.errors import EntryNotFoundError

api = HfApi(token=os.environ.get('HF_TOKEN') or None)
cmd, args = sys.argv[1], sys.argv[2:]
if cmd == 'repo':
    rid = args[0] if args and args[0] else api.whoami()['name'] + '/lexkite-backup'
    api.create_repo(rid, repo_type='dataset', private=True, exist_ok=True)
    if not api.repo_info(rid, repo_type='dataset').private: sys.exit('repo ' + rid + ' KHÔNG private – dừng')
    print(rid)
elif cmd == 'put':
    api.upload_file(path_or_fileobj=args[1], path_in_repo=args[2], repo_id=args[0], repo_type='dataset', commit_message='backup: ' + args[2])
elif cmd == 'get':
    print(hf_hub_download(args[0], args[1], repo_type='dataset', local_dir=args[2], token=os.environ.get('HF_TOKEN') or None))
elif cmd == 'rm':
    try: api.delete_file(args[1], repo_id=args[0], repo_type='dataset', commit_message='backup: bỏ ' + args[1])
    except EntryNotFoundError: print(args[1] + ' đã không còn trên repo')  # lượt trước xoá rồi nhưng sổ chưa ghi; repo/quyền sai vẫn lỗi
elif cmd == 'squash':
    api.super_squash_history(repo_id=args[0], repo_type='dataset', commit_message='backup: gộp lịch sử')
else: sys.exit('lệnh lạ ' + cmd)
