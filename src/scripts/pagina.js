/* Páginas internas: abre a piscina do topo e cuida das interações de cada página. */
import './comum.js';
const d = document, raiz = d.documentElement, cab = d.querySelector('[data-piscina]');

if (cab && raiz.classList.contains('vivo')) (async () => {
  const conf = JSON.parse(cab.dataset.piscina), mar = cab.querySelector('.mar'), tela = cab.querySelector('canvas'), painel = cab.querySelector('[data-borda]'), leve = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  try {
    const { criaPiscinaViva } = await import('../cena/roteiro.js'), E = await criaPiscinaViva(tela, { caixa: mar, leve }), { palco } = E; let pose, ver = true, t0 = performance.now(), ant = t0;
    const mede = () => { E.mede(); pose = E.retrato ? { pos: [0, 8.6, 6.8], alvo: [0, -1.4, .9], fov: 44 } : { pos: [0, 7.1, 6.6], alvo: [0, -1.4, .9], fov: 31 }; E.encaixa(pose, E.retrato ? conf.celular : conf.palavra, painel.offsetTop, { largura: E.retrato ? .84 : .56 }); palco.boias.forEach(b => (b.visible = false)); E.quietas.length = 0; const agua = painel.offsetTop / E.H; (E.retrato ? conf.boiasCelular : conf.boias).forEach(([i, x, y, tam, g]) => E.solta(i, x, y * agua, tam, g)); palco.raias.visible = false; E.foco.set(0, 0, .9); palco.piscina.cobre(0, -1.1, 40, 30); };
    mede(); await d.fonts.ready; mede(); addEventListener('resize', () => { if (!leve || Math.abs(innerWidth - E.W) > 4) mede(); });
    new IntersectionObserver(l => { ver = l[0].isIntersecting; ant = performance.now(); }).observe(mar);
    const quadro = a => { requestAnimationFrame(quadro); if (!ver || d.hidden) { ant = a; return; } const cru = a - ant, dt = Math.min(.05, cru / 1000), t = (a - t0) / 1000; ant = a; E.poeCam(pose); E.boiam(t, dt); palco.quadro(t, dt, E.foco); E.regula(cru); if (!mar.classList.contains('pronto')) { mar.classList.add('pronto'); raiz.classList.add('tem-piscina'); } };
    requestAnimationFrame(quadro);
  } catch (e) { console.warn('Piscina em 3D indisponível neste aparelho.', e); }
})();

/* boletim por fase: abas */
const guia = d.querySelector('[data-fases]'); if (guia) {
  const abas = [...guia.querySelectorAll('[role=tab]')], folhas = [...guia.querySelectorAll('[role=tabpanel]')];
  const abre = (i, foca) => { abas.forEach((a, k) => { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; }); folhas.forEach((f, k) => { f.hidden = k !== i; }); guia.style.setProperty('--fase', i); if (foca) abas[i].focus(); };
  abas.forEach((a, i) => { a.addEventListener('click', () => abre(i)); a.addEventListener('keydown', e => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); abre((k + abas.length) % abas.length, true); }); });
  const pede = () => { const i = abas.findIndex(a => '#' + a.dataset.id === location.hash); if (i >= 0) { abre(i); guia.scrollIntoView(); } }; abre(0); pede(); addEventListener('hashchange', pede);
}
/* o mês em que estamos */
const meses = d.querySelectorAll('[data-mes]'); if (meses.length) { const m = meses[new Date().getMonth()]; m.setAttribute('aria-current', 'date'); }
/* contato: a mensagem do WhatsApp já sai com quem vai nadar */
const quem = d.querySelector('[data-quem]'); if (quem) { const botao = quem.querySelector('[data-envia]'), base = botao.dataset.envia, frase = quem.querySelector('[data-frase]'); quem.addEventListener('change', () => { const v = quem.querySelector('input:checked')?.value || ''; const texto = `Olá! Gostaria de agendar uma aula experimental na Acquagyn. ${v}`.trim(); botao.href = `${base}?text=${encodeURIComponent(texto)}`; frase.textContent = texto; }); }
