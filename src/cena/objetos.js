/* Coisas de aula: materiais da hidro (iguais aos da foto da escola), prancha, nadador e bolhas. */
import * as T from 'three';
import { BASE, COMUM } from './glsl.js';

const VS = BASE + `attribute vec3 tinta; varying vec3 vP, vN, vC, vL; uniform float dobra; void main(){ vec3 p = position, n = normal; vL = p;
  if (dobra != 0.) { float a = p.x * dobra, r = 1. / dobra; vec2 q = vec2(sin(a), 1. - cos(a)) * r; vec2 t = vec2(cos(a), sin(a)); vec3 b = vec3(q.x, p.y, q.y); b.xz += vec2(-t.y, t.x) * p.z; p = b; n = vec3(n.x * t.x - n.z * t.y, n.y, n.x * t.y + n.z * t.x); }
  vec4 w = modelMatrix * vec4(p, 1.); if (dobra != 0.) { w.y += alturaAgua(w.xz) - alturaAgua(modelMatrix[3].xz); } vP = w.xyz; vN = normalize(mat3(modelMatrix) * n); vC = tinta; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = COMUM + `varying vec3 vP, vN, vC, vL; uniform float brilho, espuma;
  void main(){ if (modo > 1.5) { gl_FragColor = vec4(1.); return; } float nivel = alturaAgua(vP.xz); if (modo > .5 && vP.y > nivel + .03) discard;
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP), alb = vC, k; if (espuma > 0.) { float g = rand(floor(vL.xy * 260.) + floor(vL.z * 260.) * 7.); alb *= .93 + .12 * g; }
    float fr = pow(1. - max(dot(N, V), 0.), 4.); vec3 S = normalize(vec3(.32, 1., -.42));
    if (vP.y < nivel) { vec3 ca = caustica(vP); k = alb * exp(-ABS * max(-vP.y, 0.) * .5) * (vec3(.45, .55, .6) * (.75 + .25 * N.y) + vec3(1., .96, .86) * max(dot(N, sol), 0.) * ca * .8); }
    else { float nl = clamp(dot(N, S) * .8 + .2, 0., 1.); k = alb * (vec3(.36, .41, .46) * (.8 + .2 * N.y) + vec3(.86, .82, .74) * nl); vec3 R = reflect(-V, N); k += vec3(.95, 1., 1.) * claraboia(R) * (.05 + .6 * fr) * brilho + pow(max(dot(R, S), 0.), 90.) * brilho * .9 + alb * vec3(.08, .2, .24) * max(.3 - N.y * .5, 0.); }
    if (modo > .5) { gl_FragColor = vec4(k, vP.y); return; }
    if (olhoDentro(vP)) k = nevoa(k, distance(vP, cameraPosition) * .5); gl_FragColor = vec4(k, 0.); }`;

const cor = h => new T.Color(h);
const pinta = (g, c) => { if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3); const k = typeof c === 'function' ? c : () => c; const p = new T.Vector3(); for (let i = 0; i < n; i++) { p.fromBufferAttribute(g.attributes.position, i); const q = k(p); a.set([q.r, q.g, q.b], i * 3); } g.setAttribute('tinta', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const junta = l => { const g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'tinta']) { const t = l.reduce((s, x) => s + x.attributes[n].array.length, 0), a = new Float32Array(t); let o = 0; for (const x of l) { a.set(x.attributes[n].array, o); o += x.attributes[n].array.length; } g.setAttribute(n, new T.BufferAttribute(a, 3)); } return g; };

export function criaObjetos(cena, U) {
  const mat = (brilho, espuma, dobra = 0) => new T.ShaderMaterial({ uniforms: { ...U, brilho: { value: brilho }, espuma: { value: espuma }, dobra: { value: dobra } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide });
  const poe = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.layers.enable(1); cena.add(o); return o; };
  const AZUL = cor('#1673d1'), AMARELO = cor('#ffcb05'), BRANCO = cor('#f4f7f8'), MARINHO = cor('#20407f'), CLARO = cor('#0095dd'), LARANJA = cor('#ff7a1a'), VERDE = cor('#35c04a'), ROXO = cor('#9b6ad6');

  /* halter de espuma: triângulo de quina redonda, azul e amarelo */
  const tri = r => { const s = new T.Shape(), q = .045, P = [0, 1, 2].map(i => [Math.sin(i * 2.0944) * r, Math.cos(i * 2.0944) * r]); P.forEach((p, i) => { const n = P[(i + 1) % 3], a = P[(i + 2) % 3], L = r * 1.732, v = (u, w, k) => [u[0] + (w[0] - u[0]) * k, u[1] + (w[1] - u[1]) * k], e = v(p, a, q / L * 1.7), f = v(p, n, q / L * 1.7); i ? s.lineTo(...e) : s.moveTo(...e); s.quadraticCurveTo(p[0], p[1], ...f); }); s.closePath(); return s; };
  const bloco = (c, x) => pinta(new T.ExtrudeGeometry(tri(.155), { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -.025).rotateY(Math.PI / 2).translate(x, 0, 0), c);
  const halterG = junta([bloco(AMARELO, -.245), bloco(AZUL, -.165), bloco(AZUL, .165), bloco(AMARELO, .245), pinta(new T.CylinderGeometry(.018, .018, .36, 16).rotateZ(Math.PI / 2), BRANCO)]);
  const halteres = Array.from({ length: 6 }, () => poe(halterG, mat(.25, 1)));
  /* espaguete: tubo que acompanha a onda */
  const espG = c => pinta(new T.CylinderGeometry(.036, .036, 1.5, 18, 60, false).rotateZ(Math.PI / 2), c);
  const espaguetes = [AMARELO, LARANJA, VERDE, ROXO].map((c, i) => poe(espG(c), mat(.2, 1, [1.5, -1.1, .9, -1.7][i])));
  /* prancha */
  const pr = new T.Shape(); { const w = .145, h = .23, q = .07; pr.moveTo(-w + q, -h); pr.lineTo(w - q, -h); pr.quadraticCurveTo(w, -h, w, -h + q); pr.lineTo(w, h - .13); pr.quadraticCurveTo(w, h, 0, h + .02); pr.quadraticCurveTo(-w, h, -w, h - .13); pr.lineTo(-w, -h + q); pr.quadraticCurveTo(-w, -h, -w + q, -h); }
  const prancha = poe(pinta(new T.ExtrudeGeometry(pr, { depth: .022, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 4, curveSegments: 18 }).translate(0, 0, -.011).rotateX(-Math.PI / 2), AZUL), mat(.3, 1));

  /* nadador: visto de cima, nadando crawl. Partes lisas que se encaixam nas juntas. */
  const mC = mat(.35, 0), mT = mat(1, 0), v = new T.Vector3();
  const criaNadador = ({ pele, touca, roupa, lateral }) => { const PELE = cor(pele), MARINHO = cor(roupa), CLARO = cor(lateral), AMARELO = cor(touca), corpo = new T.Group(); corpo.visible = false; cena.add(corpo);
  const parte = (g, c, m, pai) => { const o = new T.Mesh(pinta(g, c), m); o.frustumCulled = false; o.layers.enable(1); pai.add(o); return o; };
  const perfil = (pts, seg = 48) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(p[1], p[0]))).getPoints(72), seg).rotateZ(-Math.PI / 2);
  const tronco = new T.Group(); corpo.add(tronco);
  /* o corpo aponta para +x: quadril em -0.62, ombros em 0 */
  parte(perfil([[-.74, .001], [-.72, .09], [-.6, .155], [-.42, .135], [-.2, .15], [-.04, .165], [.06, .12], [.13, .062], [.2, .055]]).scale(1, .72, 1.16), p => p.x > .02 || (p.x > -.1 && Math.abs(p.z) > .13 - (p.x + .1) * .3) ? PELE : Math.abs(p.z) > .125 ? CLARO : MARINHO, mC, tronco);
  const cabeca = new T.Group(); cabeca.position.set(.27, .01, 0); tronco.add(cabeca);
  parte(new T.SphereGeometry(.105, 32, 24).scale(1.18, 1.02, .9), p => p.y < -.03 - p.x * .15 ? PELE : AMARELO, mT, cabeca);
  const osso = (c, r1, r2) => perfil([[-r1 * .7, .001], [-r1 * .4, r1 * .8], [0, r1], [c * .5, (r1 + r2) * .53], [c, r2], [c + r2 * .5, r2 * .78], [c + r2 * .8, .001]], 18);
  const braco = l => { const o = new T.Group(); o.position.set(.0, .0, .165 * l); tronco.add(o); const a = new T.Group(); o.add(a); parte(osso(.29, .058, .042), PELE, mC, a); const f = new T.Group(); f.position.x = .29; a.add(f); parte(osso(.25, .043, .028), PELE, mC, f); const m = new T.Group(); m.position.x = .27; f.add(m); parte(perfil([[-.03, .02], [.03, .042], [.1, .044], [.17, .02], [.19, .001]], 16).scale(1, .42, 1), PELE, mC, m); return { o, a, f, m, l }; };
  const perna = l => { const o = new T.Group(); o.position.set(-.64, 0, .085 * l); tronco.add(o); const a = new T.Group(); o.add(a); parte(osso(.4, .084, .056).rotateY(Math.PI), p => p.x > -.2 ? MARINHO : PELE, mC, a); const f = new T.Group(); f.position.x = -.4; a.add(f); parte(osso(.38, .055, .034).rotateY(Math.PI), PELE, mC, f); const p = new T.Group(); p.position.x = -.4; f.add(p); parte(osso(.17, .036, .022).rotateY(Math.PI).scale(1, .6, 1.2), PELE, mC, p); return { a, f, p, l }; };
  const bracos = [braco(1), braco(-1)], pernas = [perna(1), perna(-1)];
  corpo.nada = (t, agua) => {
    const f = t * 4.1, rola = Math.sin(f) * .5; tronco.rotation.x = -rola; tronco.position.y = -.085 + Math.sin(f * 2) * .008;
    cabeca.rotation.x = rola * .85 + Math.max(0, Math.sin(f)) * .55 * 0; cabeca.rotation.z = -.12;
    for (const b of bracos) { const q = f + (b.l > 0 ? 0 : Math.PI), s = Math.sin(q), c = Math.cos(q); /* roda: entra na frente, puxa por baixo, volta por cima */
      const ang = q + .35 * Math.sin(q); b.o.rotation.set(0, -b.l * (.12 + .28 * Math.max(0, s)), 0); b.a.rotation.set(0, 0, 0); b.a.rotation.z = ang; b.f.rotation.set(0, 0, 0); b.f.rotation.z = s > 0 ? -.95 * s : .5 * s; b.f.rotation.y = b.l * .25 * Math.max(0, s); b.m.rotation.z = -.15 * s;
      const alto = b.alto; b.m.getWorldPosition(v); b.alto = v.y > .02; if (alto && !b.alto) { agua.gota(v.x, v.z, .22, -.055); agua.gota(v.x + .1, v.z, .13, .05); } else if (!b.alto) agua.gota(v.x, v.z, .16, .006 * Math.max(0, -s)); }
    for (const p of pernas) { const q = f * 3 + (p.l > 0 ? 0 : Math.PI); p.a.rotation.z = Math.sin(q) * .2; p.f.rotation.z = Math.max(0, Math.sin(q - 1)) * .38 * -1 * 1; p.p.rotation.z = Math.sin(q - 1.6) * .3; p.p.getWorldPosition(v); if (Math.sin(q) > .6) agua.gota(v.x + (Math.random() - .5) * .22, v.z + (Math.random() - .5) * .2, .12, .034 * (Math.random() > .5 ? 1 : -1)); }
    cabeca.getWorldPosition(v); agua.gota(v.x + .1, v.z, .2, .007); agua.gota(v.x - .35, v.z, .26, -.005);
  }; return corpo; };
  const nadadores = [criaNadador({ pele: '#b9794f', touca: '#ffcb05', roupa: '#20407f', lateral: '#0095dd' }), criaNadador({ pele: '#6f4329', touca: '#ffffff', roupa: '#0e2352', lateral: '#ff7a1a' })];

  /* bolhas: pontos com casca de brilho */
  const NB = 420, pos = new Float32Array(NB * 3), tam = new Float32Array(NB), vida = new Float32Array(NB), vel = new Float32Array(NB * 3), gB = new T.BufferGeometry(); pos.fill(-99); gB.setAttribute('position', new T.BufferAttribute(pos, 3)); gB.setAttribute('tam', new T.BufferAttribute(tam, 1)); let prox = 0;
  const bolhas = new T.Points(gB, new T.ShaderMaterial({ uniforms: { ...U, alt: { value: 800 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: BASE + 'attribute float tam; uniform float alt; varying vec3 vP; varying float vT; void main(){ vP = position; vec4 m = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; vT = tam * alt / max(-m.z, .1); gl_PointSize = clamp(vT, 1.5, 220.); }',
    fragmentShader: COMUM + 'varying vec3 vP; varying float vT; void main(){ if (modo > .5 || !olhoDentro(vP)) discard; vec2 q = gl_PointCoord * 2. - 1.; float r = length(q); if (r > 1.) discard; float z = sqrt(1. - r * r), casca = pow(1. - z, 1.7); float b = smoothstep(.34, .0, length(q - vec2(-.34, -.42))) * 1.7 + smoothstep(.3, .0, length(q - vec2(.36, .5))) * .5; vec3 c = vec3(.55, .9, 1.) * casca * 1.5 + vec3(1.) * b; float a = clamp(casca * .75 + b * .8 + .05, 0., 1.) * smoothstep(1., .93, r); float d = distance(vP, cameraPosition); a *= exp(-d * .09); gl_FragColor = vec4(c * a, a); }' })); bolhas.frustumCulled = false; bolhas.renderOrder = 6; cena.add(bolhas);
  bolhas.solta = (x, y, z, n = 1, esp = .1, tm = .03, sobe = .5) => { for (let i = 0; i < n; i++) { const k = prox = (prox + 1) % NB; pos.set([x + (Math.random() - .5) * esp * 2, y + (Math.random() - .5) * esp * 2, z + (Math.random() - .5) * esp * 2], k * 3); tam[k] = tm * (.35 + Math.pow(Math.random(), 2.4) * 1.6); vida[k] = 1; vel.set([(Math.random() - .5) * .2, sobe * (.6 + Math.random() * .8), (Math.random() - .5) * .2], k * 3); } };
  bolhas.passo = (t, dt) => { for (let k = 0; k < NB; k++) { if (vida[k] <= 0) continue; pos[k * 3] += (vel[k * 3] + Math.sin(t * 5 + k) * .12) * dt; pos[k * 3 + 1] += vel[k * 3 + 1] * dt; pos[k * 3 + 2] += vel[k * 3 + 2] * dt; if (pos[k * 3 + 1] > -.02) { vida[k] = 0; pos[k * 3 + 1] = -99; } } gB.attributes.position.needsUpdate = true; gB.attributes.tam.needsUpdate = true; };
  return { halteres, espaguetes, prancha, nadadores, bolhas };
}
