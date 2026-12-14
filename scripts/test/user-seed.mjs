// Seed người dùng dùng chung cho mọi script chụp Today/streak/Speak/remind: "đã onboard, có mục tiêu, đã học".
// Dùng: await seedUser(ctx, { who:'emma', helloDay:'2026-12-14'|null, extra:{ 'lk.xxx':'1' } }) TRƯỚC ctx.newPage(); URL dùng ?sandbox=1&ux1=1&ret=1&hl=en#/home.
// Khoá khớp luồng có sẵn: sbx.settings (nav-sweep/new-ui-qa), lk.ux1.pk (ux1.js picked()), lk.lsn.path (đã học), lk.onb/plSkip (exercise-shots).
export const SETTINGS = { onboarded: true, plSkip: 1, exam: 'ielts', examTarget: '6.5', goalPick: { exam: 'ielts', target: 6.5, at: 1 } };
export async function seedUser(ctx, o = {}) {
  const set = { ...(o.settings || {}) };
  await ctx.addInitScript(([S, who, hello, extra]) => { try {
    const L = localStorage; L.setItem('lk.ux1', '1'); L.setItem('lk.ret', '1'); L.setItem('lk.onb', '1'); L.setItem('lk.ux1.pk', 'ielts'); L.setItem('lk.lsn.path', '4');
    L.setItem('lk.tphoto', '1'); L.setItem('lk.tmotion', '1'); if (who) L.setItem('lk.tpw', who);
    L.setItem('sbx.settings', JSON.stringify(S)); L.setItem('ielts.settings', JSON.stringify(S));
    if (hello) L.setItem('lk.thello', hello); else L.removeItem('lk.thello');
    for (const k in extra) L.setItem(k, extra[k]);
  } catch (e) { /* */ } }, [{ ...SETTINGS, ...set }, o.who || '', o.helloDay || '', o.extra || {}]);
}
