/* Topo, menu do celular, WhatsApp flutuante, selos e o botão de reduzir movimentos: vale para todas as páginas. */
import Lenis from 'lenis';
const d = document, raiz = d.documentElement, topo = d.querySelector('[data-topo]'), menu = d.querySelector('#menu-celular'), abre = d.querySelector('.abre-menu'), zap = d.querySelector('.zap');
const vivo = raiz.classList.contains('vivo'), fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lenis = vivo && fino ? new Lenis({ lerp: .115, wheelMultiplier: 1 }) : null; if (lenis) { const roda = t => { lenis.raf(t); requestAnimationFrame(roda); }; requestAnimationFrame(roda); }
export const rola = (alvo, op = {}) => (lenis ? lenis.scrollTo(alvo, { duration: 1.5, ...op }) : typeof alvo === 'number' ? scrollTo({ top: alvo, behavior: vivo ? 'smooth' : 'auto' }) : alvo.scrollIntoView({ behavior: vivo ? 'smooth' : 'auto' }));

abre?.addEventListener('click', () => { menu.showModal(); abre.setAttribute('aria-expanded', 'true'); lenis?.stop(); });
menu?.addEventListener('close', () => { abre.setAttribute('aria-expanded', 'false'); lenis?.start(); });
menu?.querySelector('.fecha-menu').addEventListener('click', () => menu.close());
menu?.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => menu.close()));

/* o topo some descendo e volta subindo; só ganha fundo quando passa por cima de texto */
let ant = scrollY, noFim = false; const olho = new IntersectionObserver(l => { l.forEach(x => (x.target.visto = x.isIntersecting)); noFim = alvos.some(x => x.visto); mexe(); }), alvos = [...d.querySelectorAll('.rodape, [data-borda-fim], .regua')]; alvos.forEach(x => olho.observe(x)); const seco = () => { const e = d.elementsFromPoint(innerWidth / 2, 34).find(x => !topo.contains(x) && x !== topo); return !!e?.closest('.seco, .rodape, .pagina'); };
function mexe() { const y = scrollY; topo.classList.toggle('some', y > ant && y > 90); if (Math.abs(y - ant) > 4 || y < 10) ant = y; topo.classList.toggle('cheio', y > 40 && seco()); if (topo.classList.contains('cheio')) topo.dataset.tom = 'escuro'; zap?.classList.toggle('vai', y > innerHeight * .8 && !noFim); }
addEventListener('scroll', mexe, { passive: true }); mexe();

d.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (!a || a.origin !== location.origin || a.pathname !== location.pathname || !a.hash) return; const alvo = d.getElementById(a.hash.slice(1)); if (!alvo) return; e.preventDefault(); history.pushState(null, '', a.hash); rola(alvo); alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); });

const p = d.querySelector('[data-passaporte]'); if (p) { const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { p.classList.add('carimbado'); o.disconnect(); } }, { threshold: .35 }); o.observe(p); }
const b = d.querySelector('[data-movimento]'); if (b) { b.textContent = vivo ? 'Reduzir movimentos' : 'Ligar movimentos'; b.addEventListener('click', () => { try { localStorage.setItem('movimento', vivo ? 'calmo' : 'vivo'); } catch { /* sem armazenamento, só recarrega */ } location.reload(); }); }
