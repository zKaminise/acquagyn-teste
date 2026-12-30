/* Home: liga a piscina à página. */
import { rola } from './comum.js';
import { niveis } from '../data/escola';
const d = document, raiz = d.documentElement, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

if (raiz.classList.contains('vivo')) {
  const secoes = Object.fromEntries([...d.querySelectorAll('[data-secao]')].map(e => [e.dataset.secao, e])), mar = d.querySelector('.mar'), tela = d.querySelector('[data-mar]'), topo = d.querySelector('[data-topo]');
  const tapetes = [...d.querySelectorAll('.tapete')], fases = [...d.querySelectorAll('.fase')], botoes = [...d.querySelectorAll('[data-ir]')], regua = d.querySelector('.regua'), quadroN = secoes.niveis.querySelector('.quadro'), foto = d.querySelector('[data-foto]');
  const leve = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  const medeTapetes = () => tapetes.forEach(t => t.style.setProperty('--meia', t.offsetHeight / 2 + 'px')); medeTapetes();
  let casa = null, viva = null, t0 = 0, ant = 0;

  /* textos que respondem à rolagem mesmo antes de o 3D abrir */
  const textos = (y, vh, t) => {
    const pos = s => { const b = s.getBoundingClientRect(); return { y: b.top + y, h: b.height }; }, A = pos(secoes.abertura), M = pos(secoes.mergulho), N = pos(secoes.niveis);
    secoes.abertura.style.setProperty('--some', lim((y - A.y - vh * .12) / (vh * .42)).toFixed(3));
    const m = (y - M.y + vh * .25) / vh; secoes.mergulho.style.setProperty('--folego', (lim(m / .35) * (1 - lim((m - .78) / .3))).toFixed(3));
    quadroN.style.setProperty('--vista', (lim((y - N.y + vh * .3) / (vh * .3)) * (1 - lim((y - N.y - N.h + vh * 1.25) / (vh * .3)))).toFixed(3));
    tapetes.forEach((e, i) => { e.style.setProperty('--y', (Math.sin(t * .95 + i * 2) * 7 + Math.sin(t * 1.63 + i) * 3).toFixed(2) + 'px'); e.style.setProperty('--r', (-1.1 + i * .9 + Math.sin(t * .74 + i) * .75).toFixed(3) + 'deg'); });
  };
  const aoNivel = k => { fases.forEach((f, i) => { f.classList.toggle('agora', i === k); f.inert = i !== k; }); botoes.forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); };
  const aoTom = tom => { if (!topo.classList.contains('cheio') && topo.dataset.tom !== tom) topo.dataset.tom = tom; };
  botoes.forEach(b => b.addEventListener('click', () => casa && rola(casa.vaiPara(+b.dataset.ir))));

  const quadro = agora => {
    requestAnimationFrame(quadro); if (d.hidden) { ant = agora; return; }
    const t = (agora - t0) / 1000, cru = agora - ant, dt = Math.min(.05, cru / 1000); ant = agora; const y = scrollY, vh = innerHeight; textos(y, vh, t);
    if (casa) { const s = d.querySelector('.seco').getBoundingClientRect(), coberto = s.top <= 0 && s.bottom >= vh; mar.style.visibility = coberto ? 'hidden' : 'visible'; const f = secoes.fim.getBoundingClientRect().top; mar.style.transform = f < 0 ? `translateY(${f}px)` : ''; if (!coberto) { casa.passo(t, dt); casa.E.regula(cru); mar.classList.add('pronto'); raiz.classList.add('tem-piscina'); regua.style.setProperty('--fase', casa.fase.toFixed(3)); } }
    if (viva) { const b = foto.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { const k = lim((-b.top / (b.height - vh) - .22) / .5); viva(t, k); foto.style.setProperty('--gente', lim((k - .35) / .4).toFixed(3)); } }
  };
  requestAnimationFrame(a => { t0 = ant = a; quadro(a); });

  const { criaHome } = await import('../cena/roteiro.js');
  try { casa = await criaHome({ tela, secoes, niveis, aoNivel, aoTom, leve }); casa.mede(); if (import.meta.env.DEV) window.__casa = casa; }
  catch (e) { console.warn('Piscina em 3D indisponível neste aparelho.', e); raiz.classList.remove('vivo'); }
  let larg = innerWidth, alt = innerHeight; addEventListener('resize', () => { if (innerWidth === larg && Math.abs(innerHeight - alt) < 130 && leve) return; larg = innerWidth; alt = innerHeight; medeTapetes(); casa?.mede(); });
  d.fonts?.ready.then(() => { medeTapetes(); casa?.mede(); });
  const { fotoViva } = await import('./fotoViva.js'); const abreFoto = new IntersectionObserver(async l => { if (!l.some(x => x.isIntersecting)) return; abreFoto.disconnect(); try { viva = await fotoViva(foto); } catch { /* fica a foto parada */ } }, { rootMargin: '900px' }); abreFoto.observe(foto);
}
