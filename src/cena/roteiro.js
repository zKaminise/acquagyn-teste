/* Roteiro: liga a rolagem, o mouse e o toque ao que a câmera e os personagens fazem. */
import * as T from 'three';
import { criaPalco } from './palco.js';
import { letreiro, numeros } from './piscina.js';

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, macio = k => { k = lim(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const X_NIVEL = 31, PASSO = 9, Z_RAIA = [0, -4.6, -9.2];

/* mede o aparelho e ajusta a nitidez sozinho, para nunca engasgar */
function regula(palco, leve) {
  const teto = Math.min(window.devicePixelRatio || 1, leve ? 1.5 : 1.6), chao = Math.min(teto, leve ? .8 : .7); let dpr = Math.min(teto, leve ? 1.25 : 1.35), soma = 0, n = 0, folga = 0;
  return { get dpr() { return dpr; }, conta(ms) { soma += Math.min(ms, 90); if (++n < 45) return false; const m = soma / n; soma = n = 0; if (m > 21 && dpr > chao) { dpr = Math.max(chao, dpr * .84); folga = -6; return true; } if (m < 17.4 && dpr < teto && ++folga > 5) { dpr = Math.min(teto, dpr * 1.1); folga = 0; return true; } return false; } };
}

const FONTE = '900 120px Gabarito';
export async function preparaFonte() { try { await Promise.race([document.fonts.load(FONTE, 'VEMPRÁGUA0123456789'), new Promise(r => setTimeout(r, 2500))]); } catch { /* segue com a fonte reserva */ } }

/* o que toda piscina do site tem: tamanho, ponteiro, boias soltas e letreiro encaixado na tela */
export async function criaPiscinaViva(tela, { caixa, idades = [], leve, mascotes = '/cena/mascotes.webp' }) {
  await preparaFonte();
  const palco = await criaPalco(tela, { leve, mascotes, idades: idades.length ? idades : ['0'] }), { cam, U, piscina, agua, obj } = palco, reg = regula(palco, leve);
  if (idades.length) U.tIdade.value = numeros(idades);
  let W = 1, H = 1, retrato = false, feitas = {}; const foco = new T.Vector3(), raio = new T.Raycaster(), v2 = new T.Vector2(), P = new T.Vector3(), Q = new T.Vector3();
  const paraRaio = (x, y) => { v2.set(x / W * 2 - 1, 1 - y / H * 2); raio.setFromCamera(v2, cam); return raio.ray; };
  /* onde um ponto da tela cai num plano horizontal */
  const noPlano = (x, y, h, alvo = new T.Vector3()) => { const { origin: o, direction: d } = paraRaio(x, y); const t = (h - o.y) / (d.y > -.02 ? -.02 : d.y); return alvo.copy(o).addScaledVector(d, t); };
  /* o mesmo, no fundo, contando o desvio da luz ao entrar na água */
  const noFundo = (x, y) => { const p = noPlano(x, y, 0), d = raio.ray.direction, k = 1 / 1.333, tx = d.x * k, tz = d.z * k, ty = -Math.sqrt(1 - tx * tx - tz * tz), t = 1.5 / -ty; return p.set(p.x + tx * t, -1.5, p.z + tz * t); };
  const faz = l => { const id = l.join('|'); if (!feitas[id]) { const larg = Math.max(...l.map(s => s.length)), prop = lim(larg * .60 / (l.length * .98), .5, 4.4), w = 2048, h = Math.round(w / prop / 4) * 4; feitas[id] = { t: letreiro(l, { larg: w, alt: h }), prop }; } return feitas[id]; };
  const quietas = [];
  const est = {
    palco, foco, get W() { return W; }, get H() { return H; }, get retrato() { return retrato; }, noPlano, noFundo, quietas,
    mede() { const b = caixa.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); retrato = W / H < .85; palco.tamanho(W, H, reg.dpr); },
    poeCam(p) { cam.position.set(p.pos[0], p.pos[1], p.pos[2]); cam.fov = p.fov; cam.lookAt(p.alvo[0], p.alvo[1], p.alvo[2]); if (p.dx || p.dy) cam.setViewOffset(W, H, (p.dx || 0) * W, (p.dy || 0) * H, W, H); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); },
    /* encaixa a borda da piscina no topo do painel de texto e o letreiro no meio da água que sobra */
    encaixa(pose, l, topo, { cima = retrato ? 92 : 78, largura = retrato ? .8 : .66 } = {}) {
      est.poeCam(pose); piscina.borda_(noPlano(W / 2, topo, .11).z); const { t, prop } = faz(l), y0 = cima, y1 = topo - H * .05, larg = W * largura;
      const a = noFundo(W / 2, y0).z, b = noFundo(W / 2, y1).z, alt = Math.abs(b - a) * .96, e = noFundo(W / 2 - larg / 2, (y0 + y1) / 2).x, d = noFundo(W / 2 + larg / 2, (y0 + y1) / 2).x;
      let w = Math.abs(d - e), h = w / prop; if (h > alt) { h = alt; w = h * prop; } U.tLetra.value = t; U.letraR.value.set((e + d) / 2, (a + b) / 2, w, h);
    },
    /* boias soltas: cada uma tem um canto da tela como casa e foge do mouse */
    solta(i, x, y, tam, gira = 0) { const p = noPlano(x * W, y * H, 0), b = palco.boias[i], k = noPlano(x * W + 100, y * H, 0).x - p.x; const o = quietas.find(q => q.i === i) || (quietas.push({ i, b, x: p.x, z: p.z, vx: 0, vz: 0, r: gira, vr: 0, ant: 0 }), quietas[quietas.length - 1]); o.cx = p.x; o.cz = p.z; o.g = gira; o.tam = tam * Math.min(W, H * 1.5) / 1e4 * k; b.scale.setScalar(o.tam); b.visible = true; return o; },
    boiam(t, dt) {
      for (const o of quietas) { if (!o.b.visible) continue;
        o.vx += (o.cx + Math.sin(t * .31 + o.i * 2.1) * .16 - o.x) * dt * 1.1; o.vz += (o.cz + Math.cos(t * .27 + o.i) * .14 - o.z) * dt * 1.1; o.vr += (o.g + Math.sin(t * .37 + o.i) * .1 - o.r) * dt * 1.4;
        for (const q of quietas) if (q !== o && q.b.visible) { const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz) || .01, m = (o.tam + q.tam) * .43; if (d < m) { o.vx += dx / d * (m - d) * dt * 9; o.vz += dz / d * (m - d) * dt * 9; o.vr += (dx > 0 ? 1 : -1) * dt * .6; } }
        const f = Math.exp(-dt * 1.25); o.vx *= f; o.vz *= f; o.vr *= f; o.x += o.vx * dt; o.z += o.vz * dt; o.r += o.vr * dt;
        const h = agua.altura(o.x, o.z), hx = agua.altura(o.x + .4, o.z) - agua.altura(o.x - .4, o.z), hz = agua.altura(o.x, o.z + .4) - agua.altura(o.x, o.z - .4);
        o.b.position.set(o.x, .085 + h * 1.4, o.z); o.b.rotation.set(-1.2 + hz * 2.4, 0, o.r + hx * 2.2); const v = Math.hypot(o.vx, o.vz); if (t - o.ant > (v > .25 ? .1 : .62)) { o.ant = t; agua.gota(o.x, o.z + o.tam * .12, o.tam * .34, v > .25 ? .009 : (Math.sin(t * 2 + o.i) > 0 ? .0065 : -.0065)); } }
    },
    empurra(p, dx, dz, forca) { for (const o of quietas) { if (!o.b.visible) continue; const x = o.x - p.x, z = o.z - p.z, d = Math.hypot(x, z), a = o.tam * .62; if (d < a) { const k = (1 - d / a) * forca; o.vx += (x / (d || 1) * .8 + dx * 1.4) * k; o.vz += (z / (d || 1) * .8 + dz * 1.4) * k; o.vr += (x * dz - z * dx) * k * 1.6; } } },
    regula: ms => { if (reg.conta(ms)) palco.tamanho(W, H, reg.dpr); },
  };
  /* ponteiro: risca a água e empurra as boias; o toque espirra */
  let ult = null; const pont = { x: 0, y: 0, vivo: false };
  est.ponteiro = pont;
  const move = e => { const b = caixa.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; pont.x = lim(x / W * 2 - 1, -1, 1); pont.y = lim(y / H * 2 - 1, -1, 1); if (y < 0 || y > H || x < 0 || x > W) { ult = null; return; }
    if (cam.position.y < 0) { est.aoNadar?.(x, y, e); return; } const p = noPlano(x, y, 0, P); if (p.z > U.zBorda.value || p.distanceTo(cam.position) > 26) { ult = null; return; }
    if (ult) { const dx = p.x - ult.x, dz = p.z - ult.z, d = Math.hypot(dx, dz), n = Math.min(5, Math.ceil(d / .16)); if (d > .012) { for (let i = 1; i <= n; i++) agua.gota(ult.x + dx * i / n, ult.z + dz * i / n, .15, -Math.min(.013, .004 + d * .03)); est.empurra(p, dx, dz, Math.min(1.2, d * 3.4)); } } ult = Q.copy(p).clone(); };
  const toca = e => { if (e.target.closest?.('a,button,input,summary,dialog,.tapete')) return; const b = caixa.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (y < 0 || y > H) return; if (cam.position.y < 0) { est.aoTocar?.(x, y); return; } const p = noPlano(x, y, 0, P); if (p.z > U.zBorda.value || p.distanceTo(cam.position) > 26) return; agua.gota(p.x, p.z, .34, -.075); agua.gota(p.x, p.z, .15, .06); for (const o of quietas) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < 2.4) { const k = (2.4 - d) * .55 / (d || 1); o.vx += dx * k; o.vz += dz * k; o.vr += (Math.random() - .5) * 2; } } };
  window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', toca, { passive: true });
  return est;
}

/* ---------- Home ---------- */
export async function criaHome({ tela, secoes, niveis, aoNivel, aoTom, leve }) {
  const caixa = tela.parentElement, painel = document.querySelector('[data-borda]'), painelF = document.querySelector('[data-borda-fim]');
  const E = await criaPiscinaViva(tela, { caixa, idades: niveis.map(n => n.marca), leve }), { palco, foco } = E, { cam, U, piscina, agua, obj, boias } = palco;
  const heroi = () => E.retrato ? { pos: [0, 9.4, 7.2], alvo: [0, -1.4, .9], fov: 44 } : { pos: [0, 7.1, 6.6], alvo: [0, -1.4, .9], fov: 38 };
  const raia = i => { const z = Z_RAIA[i]; return E.retrato ? { pos: [16, 6.6, z + 2.6], alvo: [16, -1, z + .1], fov: 46, dy: .17 } : { pos: [16, 5.9, z + 3.2], alvo: [16, -1, z + .15], fov: 38, dx: -.13 }; };
  const nivel = k => { const x = X_NIVEL + PASSO * k; return E.retrato ? { pos: [x + .4, -1.45, -5.1], alvo: [x + .4, -1.5, -14], fov: 58, dy: .145 } : { pos: [x + .3, -1.4, -5.3], alvo: [x + .35, -1.5, -14], fov: 42, dx: -.2 }; };
  let K = [], topoFim = 0, luz = [];
  const pega = id => { const e = secoes[id], b = e.getBoundingClientRect(); return { y: b.top + scrollY, h: b.height }; };
  function mede() {
    E.mede(); const vh = innerHeight, A = pega('abertura'), B = pega('aulas'), M = pega('mergulho'), N = pega('niveis'), F = pega('fim'); topoFim = F.y; K = []; const poe = (y, p) => K.push({ y, p: { dx: 0, dy: 0, ...p } });
    poe(A.y, heroi()); const h2 = heroi(); h2.pos = [1.4, h2.pos[1] * .82, h2.pos[2] * .84]; h2.alvo = [1.6, -1.4, .6]; poe(A.y + (A.h - vh) * .7, h2);
    const pb = (B.h) / 3; for (let i = 0; i < 3; i++) { const q = raia(i), y = B.y + pb * i; poe(y - vh * .02, q); const s = { ...q, pos: [q.pos[0] + .5, q.pos[1] - .35, q.pos[2]], alvo: [q.alvo[0] + .5, q.alvo[1], q.alvo[2]] }; poe(y + pb - vh * .62, s); }
    poe(M.y - vh * .1, { pos: [23.4, 1.75, -6.2], alvo: [25.4, -1.6, -10.4], fov: 46 }); poe(M.y + (M.h - vh) * .62, { pos: [26.2, -.75, -5.6], alvo: [27.6, -1.1, -14], fov: 46 });
    const pn = (N.h - vh * .55) / niveis.length; for (let k = 0; k < niveis.length; k++) { const q = nivel(k), y = N.y + pn * k; poe(y + pn * .02, q); poe(y + pn * .56, { ...q, pos: [q.pos[0] + .25, q.pos[1], q.pos[2] - .25], alvo: [q.alvo[0] + .25, q.alvo[1], q.alvo[2]] }); }
    const u = nivel(7); poe(N.y + N.h - vh * .5, { pos: [u.pos[0] + 2, -1.1, -6], alvo: [u.pos[0] + 4, 1.6, -13], fov: 52, dx: 0, dy: 0 }); poe(F.y - vh * 3, heroi()); poe(F.y + F.h, heroi()); K.passo = pn; K.niveis = N; K.aulas = B; K.pb = pb; poePiscina(true);
  }
  /* abertura e final usam a mesma água: troca o letreiro quando ninguém está vendo */
  let qual = -1;
  function poePiscina(forca) {
    const fim = scrollY > topoFim - innerHeight * 1.6 ? 1 : 0; if (fim === qual && !forca) return; qual = fim; const ant = [cam.position.clone(), cam.quaternion.clone()];
    E.encaixa(heroi(), fim ? (E.retrato ? ['SUA', 'VEZ'] : ['SUA VEZ']) : E.retrato ? ['VEM', 'PRA', 'ÁGUA'] : ['VEM PRA', 'ÁGUA'], (fim ? painelF : painel).offsetTop);
    for (const b of boias) b.visible = false; E.quietas.length = 0; E.poeCam(heroi()); const r = E.retrato;
    if (!fim) { const L = r ? [[1, .17, .17, 30, .1], [2, .84, .335, 34, -.12], [3, .14, .60, 27, .2]] : [[1, .085, .47, 17.5, .1], [2, .905, .33, 20, -.12], [0, .80, .60, 13.5, -.3], [3, .25, .155, 11.5, .35]]; L.forEach(l => E.solta(...l)); }
    else { const L = r ? [[0, .2, .16, 25, .2], [1, .8, .15, 25, -.1], [2, .5, .13, 25, 0], [3, .14, .38, 24, .3], [4, .86, .37, 26, -.3], [5, .2, .6, 25, .1], [6, .52, .62, 25, 0], [7, .84, .59, 25, -.1]] : [[0, .09, .26, 13, .2], [1, .30, .17, 13, -.1], [2, .5, .15, 14, 0], [3, .71, .17, 13, .1], [4, .915, .28, 15, -.25], [5, .12, .57, 14, .15], [6, .5, .62, 13.5, 0], [7, .885, .585, 14, -.1]]; L.forEach(l => E.solta(...l)); }
    cam.position.copy(ant[0]); cam.quaternion.copy(ant[1]);
  }

  const cena = { pos: [0, 0, 0], alvo: [0, 0, 0], fov: 38, dx: 0, dy: 0 };
  const posa = y => { let i = 0; while (i < K.length - 2 && y > K[i + 1].y) i++; const a = K[i], b = K[i + 1], k = macio((y - a.y) / Math.max(1, b.y - a.y)); for (let j = 0; j < 3; j++) { cena.pos[j] = mix(a.p.pos[j], b.p.pos[j], k); cena.alvo[j] = mix(a.p.alvo[j], b.p.alvo[j], k); } for (const c of ['fov', 'dx', 'dy']) cena[c] = mix(a.p[c], b.p[c], k); return cena; };

  const nadadores = obj.nadadores; nadadores.forEach(n => n.scale.setScalar(1.45));
  const giro = boias.map(() => ({ v: 0, a: 0, luz: 0 })); let yS = scrollY, nivelA = -1, molhado = null, mx = 0, my = 0;
  E.aoNadar = (x, y, e) => { if (Math.random() > .55) return; const r = E.noPlano; void r; const d = new T.Vector3((x / E.W) * 2 - 1, 1 - (y / E.H) * 2, .5).unproject(cam).sub(cam.position).normalize(), p = cam.position.clone().addScaledVector(d, 3.1); if (p.y < -.05) obj.bolhas.solta(p.x, p.y, p.z, 1, .03, .016, .5); };
  E.aoTocar = (x, y) => { const d = new T.Vector3((x / E.W) * 2 - 1, 1 - (y / E.H) * 2, .5).unproject(cam).sub(cam.position).normalize(), k = lim(nivelA, 0, 7), b = boias[k], t = (b.position.z - cam.position.z) / d.z, p = cam.position.clone().addScaledVector(d, t); if (Math.hypot(p.x - b.position.x, p.y - b.position.y) < b.scale.x * .5) { giro[k].v += 11; giro[k].luz = 1; obj.bolhas.solta(b.position.x, b.position.y, b.position.z + .3, 26, .4, .04, .8); } else obj.bolhas.solta(p.x, p.y, p.z, 12, .12, .03, .7); };

  const passo = (t, dt) => {
    const y = scrollY, vh = innerHeight; yS += (y - yS) * (1 - Math.exp(-dt * (Math.abs(y - yS) > vh * 3 ? 30 : 11))); if (Math.abs(y - yS) > vh * 5) yS = y;
    poePiscina(false); const p = posa(yS); mx += (E.ponteiro.x - mx) * (1 - Math.exp(-dt * 3)); my += (E.ponteiro.y - my) * (1 - Math.exp(-dt * 3)); if (!leve) { p.pos[0] += mx * .16; p.pos[1] -= my * .08; } E.poeCam(p);
    const dentro = cam.position.y < -.02, h = cam.position; if (molhado !== null && dentro !== molhado && Math.abs(h.x) > 5) { const d = cam.getWorldDirection(new T.Vector3()); obj.bolhas.solta(h.x + d.x * 1.3, Math.min(-.5, h.y - .5), h.z + d.z * 1.3, leve ? 90 : 190, .95, .045, .85); agua.gota(h.x + d.x, h.z + d.z, .9, -.14); } molhado = dentro;
    const B = K.aulas, N = K.niveis, naAbertura = yS < B.y + vh * .2 || y > topoFim - vh * 1.2, r = (yS - B.y) / K.pb, nasRaias = yS > B.y - vh * .9 && yS < B.y + B.h + vh * .3, embaixo = yS > B.y + B.h - vh * .3 && !(y > topoFim - vh * 1.2);
    /* água mais funda e mais azul conforme a idade aumenta */
    const fundo = lim((yS - N.y) / N.h); palco.acaba.uniforms.claro.value = embaixo ? mix(-.10, -.34, fundo) * macio((-h.y - .1) / .8) : 0; U.funda.value = embaixo ? macio((-h.y - .1) / .8) * mix(.45, 1, fundo) : 0;
    foco.set(cena.alvo[0], 0, h.y < 0 ? h.z - 4 : cena.alvo[2]); piscina.cobre(h.x, h.y < 0 ? h.z - 2 : cena.alvo[2] - 2, h.y < 1.5 ? 64 : 34, h.y < 1.5 ? 30 : 30); palco.raias.visible = nasRaias || (yS > B.y - vh && yS < N.y);
    for (const q of E.quietas) q.b.visible = naAbertura; if (naAbertura) E.boiam(t, dt);
    /* raia 1: a turma dos mascotes atravessa a piscina */
    if (nasRaias && !naAbertura) for (const b of boias) b.visible = false;
    if (nasRaias && r > -.6 && r < 1.1) [[4, 0, .92, -.75, 1.5], [1, 3.1, .92, .75, 1.2], [3, 6.3, .92, -.85, 1.3], [0, 9.2, .92, .6, 1.05]].forEach(([i, f, v, dz, s]) => { const x = 11.6 + ((t * v + f) % 12.4), b = boias[i], q = agua.altura(x, dz); if (naAbertura && E.quietas.some(o => o.b === b)) return; b.visible = true; b.scale.setScalar(s); b.position.set(x, .05 + q * 1.3, dz + Math.sin(t * .8 + i) * .12); b.rotation.set(-1.12, 0, -.95 + Math.sin(t * 2.2 + i) * .14); if (Math.random() < dt * 22) agua.gota(x - s * .3, b.position.z + (Math.random() - .5) * .3, .17, (Math.random() - .5) * .062); if (Math.random() < dt * 9) agua.gota(x + s * .35, b.position.z, .3, .013); });
    /* raia 2: crawl */
    const adulto = nasRaias && r > .35 && r < 2.1; nadadores.forEach((n, i) => { n.visible = adulto; if (!adulto) return; const x = 10.4 + ((t * 1.22 + 2.6 + i * 7.2) % 14.4); n.position.set(x, agua.altura(x, Z_RAIA[1]) * .8, Z_RAIA[1] + (i ? -.95 : .55)); n.updateMatrixWorld(true); n.nada(t * (1.05 - i * .07) + i * 2, agua); });
    /* raia 3: materiais da hidro no ritmo da aula */
    const hidro = nasRaias && r > 1.3; const bate = Math.max(0, Math.sin(t * 2.9)); [...obj.halteres.slice(0, 5), ...obj.espaguetes, obj.prancha].forEach((o, i) => { o.visible = hidro; if (!hidro) return; const [x, z, g, s] = [[15.4, .75, .5, 1.75], [17.7, -.75, -.5, 1.75], [18.9, .85, 1.3, 1.75], [13.4, -.9, 2.1, 1.75], [20.6, -.3, .9, 1.75], [14.3, 1.45, .15, 1.45], [17.1, 1.35, -.35, 1.45], [20.4, 1.2, .5, 1.45], [15.6, -1.4, -.2, 1.45], [16.6, .1, .7, 1.7]][i], zz = Z_RAIA[2] + z, q = agua.altura(x, zz); o.scale.setScalar(s); o.position.set(x + Math.sin(t * .4 + i) * .1, .03 + q * 1.3 + (i < 5 ? bate * .05 - .025 : 0), zz + Math.cos(t * .33 + i * 2) * .08); o.rotation.set(i < 5 ? .3 + Math.sin(t * 1.1 + i) * .18 : 0, g + Math.sin(t * .3 + i) * .16, (i < 5 ? 1 : 0) * Math.sin(t * 1.4 + i) * .08); });
    if (hidro) { obj.batida = obj.batida || 0; if (t - obj.batida > 2.166) { obj.batida = t; [[15.4, .75], [17.7, -.75], [18.9, .85], [13.4, -.9], [20.6, -.3]].forEach(([x, z]) => agua.gota(x, Z_RAIA[2] + z, .3, -.034)); } }
    /* embaixo d'água: um mascote por fase */
    const k = lim(Math.floor((yS - N.y + vh * .12) / K.passo + .18), 0, 7), nosNiveis = yS > N.y - vh * .75; if (embaixo) boias.forEach((b, i) => {
      const x0 = X_NIVEL + PASSO * i, d = cena.pos[0] - x0; b.visible = Math.abs(d) < 7.5; if (!b.visible) return; const q = giro[i]; q.v *= Math.exp(-dt * 1.7); q.a += q.v * dt; q.a += (Math.round(q.a / (Math.PI * 2)) * Math.PI * 2 - q.a) * (1 - Math.exp(-dt * 2.2)) * (q.v < 2.4 ? 1 : 0); q.luz *= Math.exp(-dt * 2.4);
      const perto = 1 - lim(Math.abs(d - .3) / 5.2), r1 = E.retrato, s = (r1 ? 1.62 : 1.78) * mix(.86, 1, macio(perto)); b.scale.setScalar(s); b.position.set(x0 + (r1 ? .42 : 1.05) - d * .22, -1.28 + Math.sin(t * .9 + i * 1.3) * .07 - (1 - macio(perto)) * .3, -9.35); b.rotation.set(Math.sin(t * .7 + i) * .05 - .04, -.2 + Math.sin(t * .55 + i) * .16 + d * .16 + q.a + mx * .18, Math.sin(t * .8 + i * 2) * .06 - d * .06); b.u.clarao.value = q.luz * .25;
      if (perto > .4 && Math.random() < dt * 3.2) obj.bolhas.solta(b.position.x + (Math.random() - .5) * s * .7, b.position.y + .1, b.position.z + .25, 1, .05, .026, .55);
    });
    const novo = nosNiveis && yS < N.y + N.h ? k : -1; if (novo !== nivelA) { nivelA = novo; aoNivel(novo); }
    const Y = y - B.y; aoTom(dentro && !naAbertura ? 'claro' : 'escuro', r, Y);
    palco.quadro(t, dt, foco);
  };
  return { ...E, E, mede, passo, vaiPara: k => K.niveis.y + K.passo * k + K.passo * .3, get nivel() { return nivelA; }, get fase() { return lim((cam.position.x - X_NIVEL - .3) / PASSO, 0, 7); } };
}
