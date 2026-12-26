// smoke.js 用：从标题页点到能动
exports.enter = async p => {
  await p.tap('#go');
  await p.tap('.go', { timeout: 40000 });
  await p.waitForFunction('G.mode==="duel"&&G.D&&G.D.p.hp>0', null, { timeout: 60000 });
};
