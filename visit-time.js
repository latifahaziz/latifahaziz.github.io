/* How long a page was on screen, sent to Umami. No cookies, nothing stored on the visitor's device. */
(() => {
  const CHECK_INS = [[10, '10 seconds'], [30, '30 seconds'], [60, '1 minute'], [180, '3 minutes']];
  const MAX_LEAVES = 5; // someone switching between apps should not flood the statistics
  let shown = 0, since = document.hidden ? 0 : performance.now(), next = 0, timer = 0, leaves = 0;

  const seconds = () => (shown + (since ? performance.now() - since : 0)) / 1000;
  // a page with two views (the journey and its one-minute version) names the one on screen in window.viewUrl
  const send = (name, data) => { try { window.umami?.track(p => ({ ...p, name, data, ...(window.viewUrl && { url: window.viewUrl }) }))?.catch?.(() => {}); } catch (e) {} };

  // backup for in-app browsers that close without telling the page
  const plan = () => {
    clearTimeout(timer);
    if (!since || next >= CHECK_INS.length) return;
    timer = setTimeout(() => {
      if (seconds() >= CHECK_INS[next][0]) send('Still here after ' + CHECK_INS[next++][1]);
      plan();
    }, Math.max(50, (CHECK_INS[next][0] - seconds()) * 1000));
  };

  const leave = () => {
    if (!since) return;
    const stretch = performance.now() - since;
    shown += stretch; since = 0; clearTimeout(timer);
    if (stretch >= 1000 && leaves++ < MAX_LEAVES) send('Left page', { seconds: Math.round(shown / 1000) });
  };
  const back = () => { if (!since && !document.hidden) { since = performance.now(); plan(); } };

  document.addEventListener('visibilitychange', () => document.hidden ? leave() : back());
  addEventListener('pagehide', leave);
  addEventListener('pageshow', back);
  plan();
})();
