# #/grammar

Điểm: **85** · độ phủ 100 % · /grammar

- Chức năng: 100
- Lỗi JS: 100
- Rỗng/lỗi/tải: 100
- Back/Thoát: 100
- Tương phản: 100
- Chạm ≥44: 84
- Bố cục: 25
- i18n 15: 100
- Hiệu năng: 50
- Độ đẹp: 75

## Lỗi
- [tap] main#view>div.row.between>a.small – "Grammar" vùng chạm 87×22 < 44px
- [tap] main#view>div.row.between>a.btn.sm – "Full lesson" vùng chạm 127×36 < 44px
- [layout] main#view>div.card.hero-main – nội dung tràn ngang 60px bị cắt
- [layout] main#view>nav.steps.fade-end – nội dung tràn ngang 346px bị cắt: "Spot the error", "nav.steps.fade-end>button.stepdot>span", "span>svg.i>use
- [layout] main#view>nav.steps.fade-end>button.stepdot – "Spot the error" lòi ra ngoài main#view>nav.steps.fade-end 31px
- [layout] main#view>nav.steps.fade-end>button.stepdot – "Spot the error" nằm ngoài màn hình (x 331…405 / 390)
- [layout] div.sortbox>div.row.center>span.chip – nhãn "I" đứng trơ một mình cả hàng (khung 300px)
- [perf] LCP 8320 ms · CLS 0.0142 · TBT 35 ms
- [beauty] Sandbox button obscures content text
- [beauty] Tab labels are truncated (e.g., 'Spot err')
- [beauty] Generic layout lacks Duolingo's playful character integration

## Ảnh
390l<br><img src="../shots/app_grammar-390l.jpg" width="260">
390d<br><img src="../shots/app_grammar-390d.jpg" width="260">
1440l<br><img src="../shots/app_grammar-1440l.jpg" width="260">
1440d<br><img src="../shots/app_grammar-1440d.jpg" width="260">
