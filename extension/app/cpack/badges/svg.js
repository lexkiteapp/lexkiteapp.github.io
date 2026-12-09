/* 🏅 15 huy hiệu SVG phẳng khớp Stitch (đĩa teal/cam + icon trắng nét). LKBadge.svg(id,{size,label,tone}) → chuỗi SVG; LKBadge.put(el,id,opts) → thay nội dung.
 * Một lần pop+ring; tắt khi prefers-reduced-motion hoặc Save-Data. Sáng/tối theo [data-theme]. Gói lười 'badges' (bundles.js). */
(function (g) {
  const G = 'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"', W = 'fill="#fff" stroke="none"';
  const I = {
    lesson_complete: `<path d="M36 62l16 16 32-34" ${G}/>`,
    correct_answer: `<path d="M40 62l12 12 24-26" ${G}/>`,
    retry_gentle: `<path d="M72 44a26 26 0 1 0 6 20" ${G}/><path d="M74 32v14H60" ${G}/>`,
    streak_start: `<path d="M60 30c4 12 18 18 18 36a18 18 0 0 1-36 0c0-10 6-14 8-22 4 4 6 6 10-14z" ${G}/>`,
    streak_milestone: `<path d="M60 38c3 9 14 14 14 28a14 14 0 0 1-28 0c0-8 5-11 6-17 3 3 5 5 8-11z" ${G}/><g transform="translate(0 -4)"><path d="M42 32l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1zM78 32l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" ${W}/></g>`,
    xp_gain: `<path d="M66 28L42 68h18l-6 28 26-42H62z" ${W}/>`,
    level_up: `<path d="M40 62l20-20 20 20M40 82l20-20 20 20" ${G}/>`,
    new_badge: `<circle cx="60" cy="56" r="18" ${G}/><path d="M50 72l-6 24 16-8 16 8-6-24" ${G}/><path d="M60 47l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" ${W}/>`,
    daily_goal: `<circle cx="60" cy="62" r="28" ${G}/><circle cx="60" cy="62" r="14" ${G}/><circle cx="60" cy="62" r="3" ${W}/><path d="M60 62l24-24" ${G}/>`,
    weekly_goal: `<rect x="34" y="40" width="52" height="46" rx="8" ${G}/><path d="M34 54h52M48 34v12M72 34v12M48 70l8 8 16-16" ${G}/>`,
    speaking_success: `<rect x="50" y="32" width="20" height="36" rx="10" ${G}/><path d="M40 62a20 20 0 0 0 40 0M60 82v12M50 94h20" ${G}/>`,
    review_complete: `<rect x="38" y="48" width="44" height="34" rx="7" ${G}/><path d="M46 40h28M52 32h16M50 66l8 8 14-16" ${G}/>`,
    world_unlock: `<rect x="40" y="58" width="40" height="32" rx="7" ${G}/><path d="M48 58V46a12 12 0 0 1 22-6" ${G}/><circle cx="60" cy="74" r="4" ${W}/>`,
    perfect_lesson: `<path d="M60 34l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" ${W}/><g opacity=".85"><path d="M34 76l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1zM86 76l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" ${W}/></g>`,
    welcome_back: `<circle cx="60" cy="62" r="14" ${G}/><path d="M60 36v8M60 80v8M34 62h8M78 62h8M42 44l6 6M72 74l6 6M78 44l-6 6M48 74l-6 6" ${G}/>`,
  };
  const GOLD = { streak_start: 1, streak_milestone: 1, xp_gain: 1, perfect_lesson: 1, retry_gentle: 1, level_up: 1, new_badge: 1, weekly_goal: 1, speaking_success: 1, review_complete: 1, world_unlock: 1, welcome_back: 1 };
  const still = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches || !!(navigator.connection && navigator.connection.saveData) || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2; } catch (e) { return false; } };
  const css = () => {
    if (document.getElementById('lkBdCss')) return; const s = document.createElement('style'); s.id = 'lkBdCss';
    s.textContent = '.lkbd-w{display:flex;justify-content:center}.lkbd{--bd-ring:#FFDCBC;--bd-sh:#E5DACB;display:block;overflow:visible}[data-theme=dark] .lkbd{--bd-ring:#33463F;--bd-sh:#04090A}'
      + '.lkbd .sh{fill:var(--bd-sh)}.lkbd .bg{fill:#fff}[data-theme=dark] .lkbd .bg{fill:#10191B}.lkbd .rg{fill:var(--bd-ring)}'
      + '.lkbd-a{animation:lkbdPop .7s cubic-bezier(.2,1.4,.4,1) 1 both}.lkbd-a .rg{transform-origin:60px 60px;animation:lkbdRing 1.4s ease-out 1 both}.lkbd-a .ic{transform-origin:60px 62px;animation:lkbdIc .6s .25s ease-out 1 both}'
      + '@keyframes lkbdPop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}@keyframes lkbdRing{to{transform:scale(1.18);opacity:0}}@keyframes lkbdIc{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}'
      + '@media (prefers-reduced-motion:reduce){.lkbd-a,.lkbd-a .rg,.lkbd-a .ic{animation:none}}';
    document.head.appendChild(s);
  };
  const svg = (id, o) => {
    o = o || {}; const ic = I[id]; if (!ic) return ''; css();
    const n = Math.max(16, Math.min(256, +o.size || 96)), c = (o.tone || (GOLD[id] ? 'gold' : 'teal')) === 'gold' ? ['#f59e0b', '#b45309'] : ['#136b66', '#00514d'], a = o.label ? `role="img" aria-label="${String(o.label).replace(/[&<>"]/g, ch => '&#' + ch.charCodeAt(0) + ';')}"` : 'aria-hidden="true" focusable="false"';
    return `<svg viewBox="0 0 120 120" width="${n}" height="${n}" class="lkbd${still() ? '' : ' lkbd-a'}" data-bd="${id}" ${a}><circle class="sh" cx="60" cy="64" r="52"/><circle class="bg" cx="60" cy="60" r="52"/><circle class="rg" cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="42" fill="${c[0]}"/><path d="M18 60a42 42 0 0 1 84 0z" fill="#fff" opacity=".08"/><circle cx="60" cy="60" r="42" fill="none" stroke="${c[1]}" stroke-width="3"/><g class="ic">${ic}</g></svg>`;
  };
  g.LKBadge = { svg, ids: Object.keys(I), hydrate: root => { (root || document).querySelectorAll('[data-lkbd]').forEach(e => { const id = e.dataset.lkbd; if (I[id]) { e.innerHTML = svg(id, { size: +e.dataset.s || 64 }); e.classList.add('lkbd-w'); } }); }, put: (el, id, o) => { if (el) el.innerHTML = svg(id, o); return el; } };
})(self);
