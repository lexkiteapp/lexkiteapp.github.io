# fix-cpack-floor-trigger: bù mốc web/cpack đứng yên từ 14/12

cpack-extra: 200000

Lý do: PR này sửa chính trigger của cpack-floor (trước đây không chạy cho PR nội dung es/fr vì web/cpack/{es,fr} là bản sinh, gen-sync commit [skip ci]). Mốc main 25.072.728 B chưa gồm es-deep lô 1–4 đã gộp (#4234/#4236/#4241); đo thực 26.163.561 B vượt trần ~141 KB. Bot xoá ghi chú này khi nâng mốc sau gộp. Không nâng trần chung, không cắt nội dung.
