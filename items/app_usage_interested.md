# #/usage/interested

Điểm: **86** · độ phủ 86 % · /usage/interested

- Chức năng: 100
- Lỗi JS: 100
- Rỗng/lỗi/tải: 100
- Back/Thoát: –
- Tương phản: 100
- Chạm ≥44: 84
- Bố cục: 40
- i18n 15: 100
- Hiệu năng: 46
- Độ đẹp: ∅

## Lỗi
- [tap] div.pt-3.flex>div.us-near>a – "interest" vùng chạm 67×32 < 44px
- [tap] tr>th>a – "interested" vùng chạm 85×18 < 44px
- [layout] div.w-full.flex>div.pt-3.flex>nav.us-jump.overflow-x-auto – nội dung tràn ngang 368px bị cắt: "Often confused with", "Dependent preposition"
- [layout] div.pt-3.flex>nav.flex.items-center>a.min-h-[44px].shrink-0 – "tune Verb + to-V / V-ing" lòi ra ngoài div.w-full.flex>div.pt-3.flex>nav.flex
- [layout] div.pt-3.flex>nav.us-jump.overflow-x-auto>a – "Often confused with" lòi ra ngoài div.w-full.flex>div.pt-3.flex>nav.us-jump.overflow-x-auto 1
- [layout] div.pt-3.flex>nav.us-jump.overflow-x-auto>a – "Often confused with" nằm ngoài màn hình (x 368…544 / 390)
- [perf] LCP 7312 ms · CLS 0.0693 · TBT 337 ms

## Ảnh
390l<br><img src="../shots/app_usage_interested-390l.jpg" width="260">
390d<br><img src="../shots/app_usage_interested-390d.jpg" width="260">
1440l<br><img src="../shots/app_usage_interested-1440l.jpg" width="260">
1440d<br><img src="../shots/app_usage_interested-1440d.jpg" width="260">
