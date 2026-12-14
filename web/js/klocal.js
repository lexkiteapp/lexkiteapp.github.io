/* Kokoro trên máy cho chữ chưa có file dựng sẵn (docs/specs/kokoro-on-device.md). Nạp lười: App.need('klocal'); không nằm trong shell.
 * KLocal.ready() → đã nạp xong mô hình trên máy này · KLocal.want(lý do) → xin nạp nếu chính sách cho phép (không bao giờ chặn người dùng)
 * KLocal.speak(text, { voice, rate, gap, onSentence, onEnd, onFail(phần còn lại) }) → false nếu chưa sẵn (UI.tts đọc giọng máy ngay)
 * KLocalPolicy: hàm thuần (scripts/test/klocal.mjs). Phát qua LKAudio.play (một trình phát, chặn chồng tiếng như file dựng sẵn). */
(function (g) {
  'use strict';
  const VER = 'v1.0-1939ad2'; // = commit Hugging Face onnx-community/Kokoro-82M-v1.0-ONNX được chép lên R2 (scripts/cdn/kokoro-model.mjs)
  const HOSTS = [`https://audio.lexkite.com/kokoro/${VER}/`];
  const SHA = { 'onnx/model_quantized.onnx': 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478', 'onnx/model_fp16.onnx': 'ba4527a874b42b21e35f468c10d326fdff3c7fc8cac1f85e9eb6c0dfc35c334a' };
  const RTF_MAX = 0.6, FREE_MIN = 300 * 2 ** 20, MODEL_MB = 92, CACHES = ['transformers-cache', 'kokoro-voices', 'lk-kl-audio'], IDLE_MS = 10 * 60e3, GEN_TIMEOUT = 8000, WARM_TIMEOUT = 30000, LRU = 300, AUDIO_CACHE = 'lk-kl-audio', BG_RTF = 2.5, BG_MAX = 20, BG_TIMEOUT = 25000;
  const P = {
    // Cấp máy: 'wasm' | 'off'. e = { ios, mem, cores, probe, user, iosFlag }
    tier(e) { return P.offWhy(e) ? 'off' : P.gpuTry(e) ? 'gpu' : 'wasm'; },
    // WebGPU fp16 (30/11, đo thật Apple GPU: RTF 0,22 so với wasm q8 1,45; q8 trên WebGPU lỗi tiếng nên không dùng). e.gpu = adapter có shader-f16 và công tắc từ xa cho phép.
    // Bị chặn tạm khi lần đo gần nhất hỏng/chậm/tiếng bất thường (gprobe). Máy thiếu RAM/iOS/người dùng tắt vẫn off như cũ; máy chậm wasm (probe/cores) được thử GPU.
    gpuBlocked: e => !!(e.gprobe && e.gprobe.v === VER && e.gprobe.off && Date.now() - e.gprobe.at < P.gpuDays(e.gprobe) * 864e5),
    gpuTry: e => !!e.gpu && !P.gpuBlocked(e) && e.user !== 'off' && !(e.ios && !e.iosFlag) && !(e.mem != null && e.mem < 4),
    gpuDays: r => (r.rtf == null ? 3 : 7),
    gpuRemote(c, b) { c = c || {}; if (c.klg === '0' || c.klg === false || c.klg === 'false') return false; if (c.klg_pct == null || c.klg_pct === '') return true; const p = +c.klg_pct; return p > 0 && b < p; },
    // Tiếng sạch (không cần tai): mẫu hữu hạn, đỉnh/độ to hợp lý (không câm, không nổ), độ dài khớp số chữ (≈ 17 chữ/giây ở tốc độ 1; đo 22–30/11: 17,0 / 16,7 / 17,4). q8-WebGPU hỏng thường ra NaN/nhiễu/câm.
    pcmOk(pcm, sr, text) {
      let n = pcm.length, pk = 0, s2 = 0; if (!n || !sr) return false;
      for (let i = 0; i < n; i++) { const v = pcm[i]; if (!isFinite(v)) return false; const a = Math.abs(v); if (a > pk) pk = a; s2 += v * v; }
      const rms = Math.sqrt(s2 / n), est = String(text || '').length / 17, dur = n / sr;
      return pk >= 0.05 && pk <= 1.5 && rms >= 0.01 && rms <= 0.3 && (est < 1 || (dur >= est * 0.6 && dur <= est * 1.5));
    },
    gpuRecord(rtf, bad, now) { return { v: VER, at: now, off: !!bad || rtf == null || !(rtf <= RTF_MAX), rtf: rtf == null ? null : +rtf.toFixed(2), why: bad ? 'bad' : rtf == null ? 'err' : '' }; },
    gpuBucket: r => (r == null ? 'gto' : r <= 0.6 ? 'g06' : 'g10'),
    // Vì sao máy bị 'off' ('' = không off): user | probe | ios | mem | cores – để đo từng nhóm trong số đếm giọng máy (LX-1004)
    offWhy(e) { const w = P.offWhyWasm(e); return (w === 'probe' || w === 'cores') && P.gpuTry(e) ? '' : w; }, // GPU được thử → wasm chậm/ít nhân không còn là lý do tắt
    offWhyWasm(e) {
      if (e.user === 'off') return 'user';
      if (e.probe && e.probe.v === VER && e.probe.off && Date.now() - e.probe.at < P.probeDays(e.probe) * 864e5) return 'probe';
      if (e.ios && !e.iosFlag) return 'ios';
      if (e.mem != null && e.mem < 4) return 'mem';
      if (e.cores != null && e.cores < 4) return 'cores';
      return '';
    },
    // Công tắc từ xa: kl '0' tắt khẩn · '1' bật hết · kl_pct (có đặt) = canary theo nhóm máy b (0–99). Không có cấu hình → BẬT
    // (chủ 5/11: một giọng Kokoro mọi nơi; mặc định tắt khiến 100 % chữ động ra giọng máy – sửa gốc, cấp máy vẫn chặn máy yếu)
    remote(c, b) { c = c || {}; if (c.kl === '0' || c.kl === false || c.kl === 'false') return false; if (c.kl === '1' || c.kl === true || c.kl === 'true') return true; if (c.kl_pct == null || c.kl_pct === '') return true; const p = +c.kl_pct; return p > 0 && b < p; },
    // Vì sao CHƯA được tải mô hình lần đầu ('' = được). n = { saveData, eff, type, metered, mobile, cell, free, hidden, cached }
    // Chủ 5/11: không hộp thoại/quyền HĐH; chỉ Wi-Fi/mạng không tính cước + đủ chỗ trống; dữ liệu di động chỉ khi người dùng bật (cell).
    // mobile = điện thoại/tablet: không biết loại mạng (iOS WebView không có navigator.connection) → coi như có thể là di động.
    netWhy(n) {
      if (n.hidden) return 'hidden'; if (n.cached) return '';
      if (n.free != null && n.free < FREE_MIN) return 'storage';
      if (n.saveData) return 'data'; if (/^(slow-2g|2g|3g)$/.test(n.eff || '')) return 'slow';
      const cellish = n.type === 'cellular' || n.metered === true || (n.mobile && !n.type);
      return cellish && !n.cell ? 'cell' : '';
    },
    netOk(n) { return !P.netWhy(n); },
    // navigator.storage.persist() trên Firefox bật hộp thoại xin quyền → không gọi (Chromium/WebKit cấp im lặng theo mức dùng)
    persistOk: ua => !/Firefox\//.test(ua || ''),
    // Lý do: 'idle' = nạp nền lúc rảnh (mọi phiên; phiên đầu chờ lâu hơn – idleDelay); 'dynamic' / 'listening' = người dùng vừa cần; 'user' = vừa bật trong Cài đặt
    reasonOk(r, sessions) { return r === 'idle' ? sessions >= 1 : r === 'dynamic' || r === 'listening' || r === 'user' || r === 'retry'; },
    // ms từ lúc nạp klocal.js tới khi xin nạp nền: phiên đầu 60 s (để màn chào/học thử trôi mượt, không tranh mạng), sau đó 20 s
    idleDelay: sessions => (sessions < 2 ? 60e3 : 20e3),
    rtfOk: (genMs, durMs) => durMs > 0 && genMs / durMs <= RTF_MAX,
    // Hồ sơ đo thử ghi vào lk.kl.probe. Timeout = máy quá chậm (cùng nhánh RTF > RTF_MAX) → tắt Kokoro PROBE_DAYS ngày, hết nạp lại mỗi phiên (LX-1004).
    // Lỗi khác (crash/worker) → null: không đánh dấu máy yếu.
    probeRecord(genMs, durMs, now) { const rtf = +(genMs / durMs).toFixed(2); return { v: VER, at: now, off: !P.rtfOk(genMs, durMs), rtf }; },
    probeFail(err, now) { return err && err.message === 'timeout' ? { v: VER, at: now, off: true, rtf: null, why: 'timeout' } : null; },
    // Đo lại sớm khi kết quả có thể do lúc đo (22/11, chủ: máy trượt được thử lại sớm hơn): sát ngưỡng (RTF ≤ 0,9) 3 ngày · timeout (máy có thể đang bận) 7 ngày ·
    // chậm rõ 14 ngày (trước: mọi trường hợp 30 ngày). Ngưỡng RTF_MAX KHÔNG đổi – máy chậm vẫn không dùng Kokoro sinh trực tiếp (giật).
    probeDays: r => (r.rtf == null ? 7 : r.rtf <= 0.9 ? 3 : 14),
    // Đo công bằng: lấy TRUNG VỊ RTF của các câu đo (sau câu làm nóng) – một lần máy bận/GC không quyết thay cả máy
    median: a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length ? (b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2) : NaN; },
    // Nhóm RTF cho số đo phân bố máy thật (beacon vo 'kp_<nhóm>'): quyết định bước sau (WebGPU / sinh nền) bằng số, không đoán
    rtfBucket: r => (r == null ? 'to' : r <= 0.6 ? 'r06' : r <= 1 ? 'r10' : r <= 1.5 ? 'r15' : r <= 2.5 ? 'r25' : 'rhi'),
    // Tầng SINH NỀN (23/11, đo thật: wasm đơn luồng RTF ≈ 1,45 trên máy mạnh → gần như không máy nào sinh trực tiếp được): máy bị đo chậm (RTF > 0,6)
    // nhưng ≤ BG_RTF thì câu vừa rơi giọng máy được sinh sẵn LÚC RẢNH vào lk-kl-audio → lần sau phát Kokoro từ cache ngay (không chờ, không giật).
    bgOk: e => P.offWhy(e) === 'probe' && e.probe.rtf != null && e.probe.rtf <= BG_RTF,
    // Chỉ sinh nền khi: tab hiện, không tiết kiệm dữ liệu, pin đang sạc hoặc ≥ 50 % (không biết pin → được), mạng cho tải lại mô hình nếu cache bị xóa (netWhy)
    bgIdle: n => !n.hidden && !n.saveData && (n.charging !== false || n.level == null || n.level >= 0.5),
    BG_RTF, BG_MAX,
    PROBE_TEXTS: ['This is a quick check of the voice on your device.', 'She usually takes the bus to work in the morning.', 'Could you tell me where the nearest station is?'],
    // PCM float32 → WAV 16-bit, đỉnh chuẩn về −1 dBFS (đồng mức file dựng sẵn)
    wav(pcm, sr) {
      let peak = 0; for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
      const k = peak > 1e-4 ? 0.891 / peak : 1, n = pcm.length, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
      b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(pcm[i] * k * 32767))), true);
      return b.buffer;
    },
    fnv: s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); },
    // LRU: khóa cũ nhất phải xóa khi vượt trần (keys theo thứ tự thêm)
    evict: (keys, cap) => (keys.length > cap ? keys.slice(0, keys.length - cap) : []),
    VER, HOSTS, SHA, FREE_MIN, MODEL_MB, CACHES,
  };
  g.KLocalPolicy = P;
  if (typeof document === 'undefined' || !g.Worker) return;

  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const LA = () => g.LKAudio || null, note = (k, i) => { const a = LA(); if (a) a.note(k, i); };
  const kp = (r, gpu) => { const a = LA(); if (a && a.src) a.src('p', gpu ? P.gpuBucket(r) : P.rtfBucket(r)); }; // phân bố RTF máy thật → beacon vo (audio.js)
  const stat = (k, v) => { const a = LA(); if (!a) return; if (v == null) a.stats[k] = (a.stats[k] || 0) + 1; else a.stats[k] = v; };
  const bucket = () => { let b = ls.get('lk.kb'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.kb', b); } return +b; };
  const cfg = () => { try { return JSON.parse(ls.get('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } };
  // WebGPU có adapter + shader-f16 (fp16)? Đo một lần/phiên, không chặn ai (chưa biết → coi như không có)
  let gpuCap = false; const gpuDetect = (g.navigator && navigator.gpu && navigator.gpu.requestAdapter ? navigator.gpu.requestAdapter().then(a => { gpuCap = !!(a && a.features && a.features.has('shader-f16')); }).catch(() => {}) : Promise.resolve());
  const env = () => { const n = navigator, ua = n.userAgent || ''; let probe = null, gprobe = null; try { probe = JSON.parse(ls.get('lk.kl.probe') || 'null'); gprobe = JSON.parse(ls.get('lk.kl.gprobe') || 'null'); } catch (e) { /* bỏ qua */ }
    return { ios: /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1), mem: n.deviceMemory, cores: n.hardwareConcurrency, probe, gprobe, gpu: gpuCap && !EXT && P.gpuRemote(cfg(), bucket()), user: ls.get('lk.kl'), iosFlag: cfg().kl_ios === '1' }; };
  const sessions = () => { let s = +ls.get('lk.kl.s') || 0; if (!g.__klS) { g.__klS = 1; s++; ls.set('lk.kl.s', String(s)); } return s; };
  sessions();

  // Add-on: CWS cấm mã tải từ xa trong gói → chạy klocal-worker.js trong khung ẩn lexkite.com/kl.html, CÙNG giao thức worker
  // (postMessage chỉ giữa trang add-on và https://lexkite.com; khung kiểm origin mẹ theo danh sách cho phép). Mọi chính sách/probe/cache âm giữ nguyên ở đây.
  const EXT = /^(chrome|moz)-extension:$/.test(location.protocol), SITE = 'https://lexkite.com', FRAME_MS = 20000;
  function frameWorker() {
    const f = document.createElement('iframe'), q = [], w = { onmessage: null, onerror: null };
    let up = false;
    const on = e => { const d = e.data; if (e.source !== f.contentWindow || e.origin !== SITE || !d || !d.lkk) return;
      if (d.type === 'frame') { up = true; for (const m of q.splice(0)) f.contentWindow.postMessage(m, SITE); return; }
      if (w.onmessage) w.onmessage({ data: d }); };
    const t = setTimeout(() => { if (!up && w.onerror) w.onerror({ message: 'frame' }); }, FRAME_MS);
    w.postMessage = m => { m = { ...m, lkk: 1 }; if (up) f.contentWindow.postMessage(m, SITE); else q.push(m); };
    w.terminate = () => { clearTimeout(t); removeEventListener('message', on); f.remove(); };
    addEventListener('message', on);
    f.hidden = true; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = 'kl';
    f.src = SITE + '/kl.html?o=' + encodeURIComponent(location.origin);
    document.body.appendChild(f);
    return w;
  }
  let worker = null, devNow = '', gerr = 0, state = 'idle', idleT = 0, seq = 0, cached = ls.get('lk.kl.ok') === VER;
  const waits = new Map();
  const allowed = () => P.remote(cfg(), bucket()) && P.tier(env()) !== 'off';
  const kill = why => { if (worker) { try { worker.terminate(); } catch (e) { /* bỏ qua */ } } worker = null; for (const [, w] of waits) w.rej(new Error(why)); waits.clear(); if (state !== 'off') state = 'idle'; };
  const touch = () => { clearTimeout(idleT); idleT = setTimeout(() => kill('idle'), IDLE_MS); };
  function gen(text, voice, speed, timeout) {
    return new Promise((res, rej) => {
      const id = ++seq, t = setTimeout(() => { waits.delete(id); rej(new Error('timeout')); }, timeout || GEN_TIMEOUT);
      waits.set(id, { res: v => { clearTimeout(t); res(v); }, rej: e => { clearTimeout(t); rej(e); } });
      worker.postMessage({ type: 'gen', id, text, voice, speed }); touch();
    });
  }
  // Chỗ trống còn lại (byte) theo hạn mức trình duyệt; không đo được → null (không chặn)
  const freeBytes = async () => { try { const e = await navigator.storage.estimate(); return e && e.quota ? e.quota - (e.usage || 0) : null; } catch (e) { return null; } };
  const isMobile = () => { const e = env(); return e.ios || /Android|Mobi/.test(navigator.userAgent || ''); };
  let why = '', pct = 0; const emit = () => { if (g.document) document.dispatchEvent(new CustomEvent('klocal', { detail: { state, why, pct } })); };
  async function start(reason) {
    if (state !== 'idle' || !allowed()) return;
    if (!P.reasonOk(reason, sessions())) return;
    await gpuDetect; const dev = P.tier(env()) === 'gpu' ? 'webgpu' : 'wasm', isC = dev === 'webgpu' ? ls.get('lk.kl.okg') === VER : cached;
    state = 'check'; const free = isC ? null : await freeBytes(); state = 'idle';
    const c = navigator.connection || {};
    why = P.netWhy({ saveData: c.saveData, eff: c.effectiveType, type: c.type, metered: c.metered, mobile: isMobile(), cell: ls.get('lk.kl.cell') === '1', free, hidden: document.hidden, cached: isC });
    if (why) { emit(); return; }
    state = 'loading'; pct = 0; emit(); const t0 = Date.now();
    try { worker = EXT ? frameWorker() : new Worker('js/klocal-worker.js', { type: 'module' }); } catch (e) { state = 'off'; note('kl', 'worker ' + e.message); return; }
    const gpu = dev === 'webgpu', gpuFall = rec => { ls.set('lk.kl.gprobe', JSON.stringify(rec)); kp(rec.rtf, true); stat('kl_tier', 'off'); kill('gpu'); state = 'idle'; emit(); start('retry'); }; // GPU hỏng/chậm/tiếng lạ → nhớ, thử wasm ngay (tier tự rơi về wasm)
    worker.onerror = e => { note('kl', 'crash ' + (e && e.message)); stat('kl_fail'); if (gpu && state === 'loading') return gpuFall(P.gpuRecord(null, false, Date.now())); kill('crash'); };
    worker.onmessage = ({ data: d }) => {
      if (d.type === 'audio' || d.type === 'err') { const w = waits.get(d.id); if (!w) return; waits.delete(d.id); if (d.type === 'audio') w.res(d); else w.rej(new Error(d.error)); return; }
      if (d.type === 'note') { note('kl', d.what + ' ' + (d.rel || '')); return; }
      if (d.type === 'progress') { pct = d.pct; emit(); return; }
      if (d.type === 'fail') { note('kl', 'load ' + d.error); stat('kl_fail'); if (gpu) return gpuFall(P.gpuRecord(null, false, Date.now())); kill('load'); state = 'off'; emit(); return; }
      if (d.type === 'loaded') {
        if (navigator.storage && navigator.storage.persist && P.persistOk(navigator.userAgent)) navigator.storage.persist().catch(() => {});
        state = 'probe'; stat('kl_load_ms', Date.now() - t0);
        // Lần sinh đầu gồm khởi động phiên ONNX → làm nóng 1 câu ngắn (timeout rộng), rồi đo 3 câu lấy TRUNG VỊ RTF; vượt = máy quá chậm.
        // Chỉ đo khi tab hiện suốt lượt đo: tab ẩn (trình duyệt hãm CPU/timer) → bỏ kết quả, không ghi máy chậm, lần sau đo lại.
        let hid = document.hidden; const onVis = () => { if (document.hidden) hid = true; }; document.addEventListener('visibilitychange', onVis);
        const rtfs = [], one = i => { const t1 = performance.now(); return gen(P.PROBE_TEXTS[i], 'af_heart', 1).then(a => { const pcm = new Float32Array(a.pcm); if (gpu && !P.pcmOk(pcm, a.sr, P.PROBE_TEXTS[i])) bad = true; rtfs.push((performance.now() - t1) / (1000 * pcm.length / a.sr)); }); };
        let bad = false;
        const end = () => document.removeEventListener('visibilitychange', onVis);
        gen('Hi.', 'af_heart', 1, WARM_TIMEOUT).then(() => one(0)).then(() => one(1)).then(() => one(2)).then(() => {
          end(); if (hid) { kill('hidden'); emit(); return; } // state về idle: phiên sau (tab hiện) đo lại
          if (gpu) { const gr = P.gpuRecord(P.median(rtfs), bad, Date.now()); if (gr.off) return gpuFall(gr); ls.set('lk.kl.gprobe', JSON.stringify(gr)); stat('kl_rtf', gr.rtf); kp(gr.rtf, true); state = 'ready'; devNow = 'webgpu'; gerr = 0; ls.set('lk.kl.okg', VER); stat('kl_tier', 'gpu'); emit(); return; }
          const rec = P.probeRecord(P.median(rtfs), 1, Date.now()), ok = !rec.off;
          ls.set('lk.kl.probe', JSON.stringify(rec));
          stat('kl_rtf', rec.rtf); kp(rec.rtf);
          if (ok) { state = 'ready'; devNow = 'wasm'; cached = true; ls.set('lk.kl.ok', VER); stat('kl_tier', 'wasm'); } else { kill('slow'); state = 'off'; stat('kl_tier', 'off'); }
          emit();
        }).catch(e => {
          end(); if (hid) { kill('hidden'); emit(); return; }
          if (gpu) return gpuFall(P.gpuRecord(null, false, Date.now()));
          const rec = P.probeFail(e, Date.now());
          if (rec) { ls.set('lk.kl.probe', JSON.stringify(rec)); stat('kl_tier', 'off'); kp(null); } else note('kl', 'probe ' + e.message);
          kill('probe'); state = 'off'; emit();
        });
      }
    };
    worker.postMessage({ type: 'load', hosts: HOSTS, sha: SHA, device: dev });
  }
  // Âm đã sinh: Cache Storage, khóa giả theo giọng + băm văn bản, LRU
  const ckey = (v, t) => `/__kl/${VER}/${v}/${P.fnv(t)}.wav`; // khóa giả cùng gốc (không bao giờ gọi mạng)
  // Khóa đã có trong cache (đồng bộ cho UI.tts: phát Kokoro từ cache ngay cả khi máy không sinh trực tiếp được)
  const have = new Set(), path = r => { try { return new URL(r.url || r).pathname; } catch (e) { return ''; } };
  // caches.has trước: máy chưa có kho âm (lần đầu) KHÔNG tạo kho rỗng chỉ để liệt kê – tránh đua với service worker đang cài cache (WebKit: 'Cache API operation failed: Internal error' ở c.keys(), mobile-qa 11/12)
  if ('caches' in g) caches.has(AUDIO_CACHE).then(h => h && caches.open(AUDIO_CACHE).then(c => c.keys()).then(ks => ks.forEach(k => have.add(path(k))))).catch(() => {});
  const hasAll = (parts, v) => parts.length > 0 && parts.every(t => have.has(ckey(v, t)));
  async function fromCache(v, t) { try { const c = await caches.open(AUDIO_CACHE), r = await c.match(ckey(v, t)); return r ? r.blob() : null; } catch (e) { return null; } }
  async function toCache(v, t, buf) {
    try { const c = await caches.open(AUDIO_CACHE); await c.put(ckey(v, t), new Response(buf, { headers: { 'Content-Type': 'audio/wav' } })); have.add(ckey(v, t));
      const keys = await c.keys(); for (const k of P.evict(keys, LRU)) { have.delete(path(k)); await c.delete(k); } } catch (e) { /* bỏ qua */ }
  }
  async function blobFor(v, t, speed) {
    const hit = 'caches' in g ? await fromCache(v, t) : null; if (hit) return hit;
    const a = await gen(t, v, speed), buf = P.wav(new Float32Array(a.pcm), a.sr);
    if ('caches' in g) toCache(v, t, buf);
    return new Blob([buf], { type: 'audio/wav' });
  }
  let cur = 0, curH = null;
  function speak(parts, o = {}) {
    const v = o.voice || 'af_heart', live = state === 'ready' && !!worker;
    if (!LA() || !parts.length || !(live || hasAll(parts, v))) return false; // không sinh trực tiếp được → chỉ phát khi MỌI câu đã có trong cache
    const my = ++cur, t0 = performance.now(), urls = [];
    if (live) worker.postMessage({ type: 'cancel' });
    const one = t => (live ? blobFor(v, t, 1) : fromCache(v, t).then(b => b || Promise.reject(new Error('miss'))));
    const jobs = parts.map(() => null), job = i => jobs[i] || (jobs[i] = one(parts[i]));
    const done = () => urls.forEach(u => URL.revokeObjectURL(u));
    const play = i => {
      if (my !== cur) return done();
      if (i >= parts.length) { done(); if (o.onEnd) o.onEnd(); return; }
      job(i).then(b => {
        if (my !== cur) return done();
        if (i + 1 < parts.length) job(i + 1).catch(() => {}); // sinh trước câu kế trong lúc câu này phát
        const u = URL.createObjectURL(b); urls.push(u);
        if (o.onSentence) o.onSentence(i, parts[i]);
        curH = LA().play([u], { rate: o.rate || 1,
          onStart: () => { if (i === 0) { gerr = 0; stat('kl_ok'); stat('kl_ttfa', Math.round(performance.now() - t0)); if (LA().src) LA().src('k'); } },
          onEnd: () => (i + 1 < parts.length ? setTimeout(() => play(i + 1), o.gap || 0) : play(i + 1)),
          onFail: why => { if (my !== cur) return; note('kl', 'play ' + why); stat('kl_fail'); done(); if (o.onFail) o.onFail(parts.slice(i)); } });
      }).catch(e => { if (my !== cur) return; note('kl', 'gen ' + e.message); stat('kl_fail'); done(); if (devNow === 'webgpu' && !/cancel/.test(e.message) && ++gerr >= 2) { ls.set('lk.kl.gprobe', JSON.stringify({ v: VER, at: Date.now(), off: true, rtf: null, why: 'lost' })); kill('gpu-lost'); } // GPU mất/lỗi 2 lần liền → thôi GPU 3 ngày, lần sau wasm
       if (/timeout|crash/.test(e.message)) kill(e.message); if (o.onFail) o.onFail(parts.slice(i)); });
    };
    play(0);
    return true;
  }
  // Sinh nền: hàng câu (giọng, câu) vừa rơi giọng máy trên máy chậm → worker riêng (không đụng worker/state trực tiếp), từng câu một, vào cache rồi tắt
  const bgQ = [], bgSeen = new Set(); let bgw = null, bgReady = false, bgBusy = false, bgDone = 0, bgStop = false, bgT = 0;
  const bgKill = () => { clearTimeout(bgT); if (bgw) { try { bgw.terminate(); } catch (e) { /* bỏ qua */ } } bgw = null; bgReady = false; bgBusy = false; };
  const bgFail = why => { bgStop = true; bgKill(); note('kl', 'bg ' + why); }; // lỗi/quá chậm lúc này → thôi sinh nền cả phiên
  async function bgEnv() { let bat = {}; try { if (navigator.getBattery) bat = await navigator.getBattery(); } catch (e) { /* bỏ qua */ }
    const c = navigator.connection || {}; return { hidden: document.hidden, saveData: c.saveData, charging: bat.charging, level: bat.level, net: P.netWhy({ saveData: c.saveData, eff: c.effectiveType, type: c.type, metered: c.metered, mobile: isMobile(), cell: ls.get('lk.kl.cell') === '1', free: null, hidden: document.hidden, cached: false }) }; }
  function bgRun() { // từng câu một; hết hàng → giữ worker 60 s (câu mới tới khỏi nạp lại mô hình) rồi tắt
    const job = bgQ.shift(); if (!job || bgStop || document.hidden) { bgBusy = false; clearTimeout(bgT); bgT = setTimeout(bgKill, 60e3); if (job) bgQ.unshift(job); return; }
    if (have.has(ckey(job.v, job.t))) { bgRun(); return; }
    bgBusy = true; const id = ++seq, to = setTimeout(() => bgFail('timeout'), BG_TIMEOUT);
    bgw.onmessage = ({ data: d }) => {
      if (d.type === 'audio' && d.id === id) { clearTimeout(to); if (bgStop) return; toCache(job.v, job.t, P.wav(new Float32Array(d.pcm), d.sr)).then(() => { bgDone++; stat('kl_bg', bgDone); bgRun(); }); }
      else if ((d.type === 'err' && d.id === id) || d.type === 'fail') { clearTimeout(to); bgFail(d.error || d.type); }
    };
    bgw.postMessage({ type: 'gen', id, text: job.t, voice: job.v, speed: 1 });
  }
  async function bgPump() {
    if (bgBusy || bgStop || !bgQ.length || !P.remote(cfg(), bucket()) || !P.bgOk(env())) return;
    if (bgw && bgReady) { clearTimeout(bgT); bgRun(); return; }
    if (bgw) return; // đang nạp
    const n = await bgEnv(); if (!P.bgIdle(n) || n.net) { clearTimeout(bgT); bgT = setTimeout(bgPump, 60e3); return; } // chưa rảnh/pin yếu/mạng không cho → thử lại sau
    if (bgw || bgBusy) return;
    try { bgw = EXT ? frameWorker() : new Worker('js/klocal-worker.js', { type: 'module' }); } catch (e) { bgFail('worker'); return; }
    bgBusy = true; bgw.onerror = () => bgFail('crash');
    bgw.onmessage = ({ data: d }) => { if (d.type === 'loaded') { bgReady = true; bgRun(); } else if (d.type === 'fail') bgFail('load ' + d.error); };
    bgw.postMessage({ type: 'load', hosts: HOSTS, sha: SHA });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && bgQ.length && !bgBusy) bgPump(); });
  // UI.tts gọi khi một câu tiếng Anh vừa rơi giọng máy: máy hợp tầng sinh nền → xếp hàng (≤ BG_MAX câu/phiên, ≤ 220 ký tự/câu như KVoice.split), bơm lúc rảnh
  function later(parts, v) {
    if (bgStop || !P.bgOk(env())) return;
    for (const t of parts) { const k = ckey(v, t); if (bgSeen.size >= BG_MAX || !t || t.length > 220 || bgSeen.has(k) || have.has(k)) continue; bgSeen.add(k); bgQ.push({ v, t }); }
    if (!bgBusy && bgQ.length) { clearTimeout(bgT); bgT = setTimeout(() => (g.requestIdleCallback ? requestIdleCallback(bgPump, { timeout: 10e3 }) : bgPump()), 3000); }
  }
  g.KLocal = {
    ready: () => state === 'ready' && !!worker,
    hasAll, later, // có sẵn trong cache (phát được ngay) · xếp câu vừa rơi giọng máy cho sinh nền
    offWhy: () => !P.remote(cfg(), bucket()) ? 'remote' : P.offWhy(env()) || (state === 'off' ? 'state' : ''), // nhãn con của lý do 'off' (chỉ để đếm)
    allowed: () => state !== 'off' && allowed(), // false = máy/nền tảng/công tắc không cho Kokoro trên máy (đếm lý do 'off')
    state: () => state,
    want: reason => { if (state === 'ready' && !worker) state = 'idle'; if (state === 'idle') start(reason); },
    speak, stop: () => { cur++; if (curH) { curH.stop(); curH = null; } if (worker) worker.postMessage({ type: 'cancel' }); },
    settings: box => settingsUI(box),
  };
  // Cài đặt › Âm thanh (settings.js chỉ chừa #klBox): bật/tắt · dung lượng đã dùng · Xóa · cho phép dữ liệu di động. Không hộp thoại nào.
  async function usedBytes() {
    let n = 0; if (!('caches' in g)) return 0;
    for (const name of P.CACHES) { try { if (!(await caches.has(name))) continue; const c = await caches.open(name);
      for (const k of await c.keys()) { const r = await c.match(k); if (!r) continue; const l = +r.headers.get('Content-Length'); n += l > 0 ? l : (await r.blob()).size; } } catch (e) { /* bỏ qua */ } }
    return n;
  }
  async function wipe() {
    g.KLocal.stop(); kill('wipe'); bgStop = true; bgKill(); bgQ.length = 0; have.clear(); cached = false; pct = 0; ['lk.kl.ok', 'lk.kl.okg', 'lk.kl.probe', 'lk.kl.gprobe'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* bỏ qua */ } });
    if ('caches' in g) for (const name of P.CACHES) { try { await caches.delete(name); } catch (e) { /* bỏ qua */ } }
  }
  function settingsUI(box) {
    if (!box || !g.t) return; const t = g.t, on = () => ls.get('lk.kl') !== 'off';
    const mb = b => (b / 2 ** 20).toLocaleString(g.I18N && I18N.lang ? I18N.lang() : undefined, { maximumFractionDigits: b < 10 * 2 ** 20 ? 1 : 0 });
    const sw = (id, v, label, hint) => `<label class="set-row switch"><span class="set-l"><span>${label}</span>${hint ? `<small>${hint}</small>` : ''}</span><input type="checkbox" id="${id}" ${v ? 'checked' : ''}></label>`;
    box.innerHTML = sw('sKl', on(), '🎧 ' + t('Giọng đọc chất lượng cao trên máy'), t('Mọi câu đọc cùng một giọng tự nhiên, chạy ngay trên máy và dùng được khi mất mạng. Tải nền một lần (khoảng {mb} MB), chỉ khi có Wi-Fi và máy còn đủ chỗ trống. Văn bản không gửi đi đâu.', { mb: P.MODEL_MB }))
      + `<div id="klOpts" ${on() ? '' : 'hidden'}>` + sw('sKlCell', ls.get('lk.kl.cell') === '1', t('Cho phép tải bằng dữ liệu di động'), t('Tắt: chỉ tải khi có Wi-Fi.')) + '</div>'
      + `<div class="set-row"><div class="set-l"><span>${t('Dung lượng đang dùng')}</span><small id="klStat" aria-live="polite"></small></div><div class="set-c"><b id="klMb">…</b> <button type="button" class="btn sm" id="klDel" style="min-height:44px">${t('Xóa khỏi máy')}</button></div></div>`;
    const $ = q => box.querySelector(q);
    const status = () => { const e = env(), tier = P.tier({ ...e, user: null }), st = $('#klStat'); if (!st) return;
      st.textContent = !on() ? t('Đang tắt – câu chưa có sẵn sẽ đọc bằng giọng của máy.')
        : tier === 'off' || state === 'off' ? t('Máy này dùng giọng của hệ thống cho câu chưa có sẵn.')
        : state === 'ready' || (cached && state !== 'loading') ? t('Đã sẵn sàng trên máy này.')
        : state === 'loading' ? t('Đang tải nền… {pct}%', { pct })
        : why === 'cell' ? t('Sẽ tải khi có Wi-Fi.') : why === 'storage' ? t('Máy còn ít chỗ trống nên chưa tải.') : why === 'data' || why === 'slow' ? t('Mạng đang chậm hoặc bật tiết kiệm dữ liệu nên chưa tải.') : t('Sẽ tải nền khi bạn đang dùng ứng dụng.'); };
    const size = () => usedBytes().then(b => { const m = $('#klMb'), d = $('#klDel'); if (m) m.textContent = t('{n} MB', { n: mb(b) }); if (d) d.disabled = !b; });
    $('#sKl').onchange = e => { const v = e.target.checked; ls.set('lk.kl', v ? '' : 'off'); $('#klOpts').hidden = !v;
      if (v) { if (state === 'off') state = 'idle'; g.KLocal.want('user'); } else { g.KLocal.stop(); kill('user'); } status(); };
    $('#sKlCell').onchange = e => { ls.set('lk.kl.cell', e.target.checked ? '1' : ''); if (e.target.checked && on()) g.KLocal.want('user'); status(); };
    $('#klDel').onclick = async () => { const d = $('#klDel'); d.disabled = true; await wipe(); ls.set('lk.kl', 'off'); $('#sKl').checked = false; $('#klOpts').hidden = true; status(); size();
      if (g.UI && UI.toast) UI.toast(t('Đã xóa giọng đọc khỏi máy.')); };
    const onEv = () => { if (!box.isConnected) return document.removeEventListener('klocal', onEv); status(); if (state === 'ready') size(); };
    document.addEventListener('klocal', onEv);
    status(); size();
  }
  // App đã ổn định: lúc rảnh, idleDelay sau khi mở – tab ẩn thì chờ tới khi hiện lại; mạng/máy do start() kiểm (netOk, tier)
  const idle = () => (g.requestIdleCallback ? requestIdleCallback(() => g.KLocal.want('idle'), { timeout: 5000 }) : g.KLocal.want('idle'));
  setTimeout(() => (document.hidden ? document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); idle(); } }) : idle()), P.idleDelay(sessions()));
})(typeof self !== 'undefined' ? self : this);
