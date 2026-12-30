/* A piscina: azulejo, letreiro no fundo, idades na parede, raias, borda e a superfície da água. */
import * as T from 'three';
import { BASE, COMUM, Z_FUNDO } from './glsl.js';

const VS = `varying vec3 vP; varying vec3 vN; varying vec2 vU; void main(){ vU = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }`;
export const X0 = -14, X1 = 116, Z1 = 4.2;
const prof = x => { const k = Math.min(1, Math.max(0, (x - 20) / 7)); return 1.5 + 1.7 * k * k * (3 - 2 * k); };

/* desenho em azulejo: letreiro (fundo) e números (parede) */
export function letreiro(linhas, { larg = 2048, alt = 1152, fonte = 'Gabarito', peso = 900 } = {}) {
  const c = document.createElement('canvas'); c.width = larg; c.height = alt; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, larg, alt); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const cabe = () => { let t = 1200; for (; t > 60; t -= 6) { x.font = `${peso} ${t}px ${fonte}, Arial Black, sans-serif`; if (Math.max(...linhas.map(l => x.measureText(l).width)) <= larg * .97 && t * .98 * (linhas.length - 1) + t * .92 <= alt * .98) break; } return t; };
  if ('letterSpacing' in x) x.letterSpacing = '-4px'; const t = cabe(), passo = t * .98, h = passo * (linhas.length - 1) + t * .7; linhas.forEach((l, i) => x.fillText(l, larg / 2, (alt - h) / 2 + t * .7 + passo * i + t * .05));
  const tx = new T.CanvasTexture(c); tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter; tx.anisotropy = 8; return tx;
}

/* uma célula por idade, lado a lado */
export function numeros(lista, { fonte = 'Gabarito', peso = 900, lado = 512 } = {}) {
  const c = document.createElement('canvas'); c.width = lado * lista.length; c.height = lado; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, lado); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `${peso} ${lado * 1.26}px ${fonte}, Arial Black, sans-serif`;
  lista.forEach((n, i) => x.fillText(n, lado * (i + .5), lado * .94)); const tx = new T.CanvasTexture(c); tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter; tx.anisotropy = 8; return tx;
}

export function criaPiscina(cena, U, { idades }) {
  const vazio = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); vazio.needsUpdate = true;
  Object.assign(U, { tLetra: { value: vazio }, letraR: { value: new T.Vector4(0, -.4, 9, 5.06) }, tIdade: { value: vazio }, idadeR: { value: new T.Vector3(31, 9, idades.length) }, zBorda: { value: Z1 } });

  const FUNDO = COMUM + /* glsl */ `
   
    uniform sampler2D tLetra, tIdade; uniform vec4 letraR; uniform vec3 idadeR; uniform float zBorda;
    vec3 azulejo(vec2 p, vec2 pint, out float brilho){
      const float L = .1;
      vec2 id = floor(p / L); float a = rand(id), b = rand(id + 41.3);
      vec3 cor = mix(vec3(.63, .83, .88), vec3(.74, .90, .93), a); cor *= .97 + .05 * b;
      vec3 mar = mix(vec3(.012, .045, .19), vec3(.02, .075, .27), a), claro = mix(vec3(.0, .27, .66), vec3(.01, .36, .78), b);
      cor = mix(cor, mar, pint.x); cor = mix(cor, claro, pint.y);
      float r = rejunte(p, L, .035); cor = mix(cor, mix(vec3(.40, .60, .68), vec3(.22, .38, .52), max(pint.x, pint.y)), r * .8); brilho = 1. - r;
      return cor;
    }
    vec3 corFundo(vec3 P, vec3 N){
      vec2 p, pint = vec2(0.);
      if (N.y > .5) { p = P.xz;
        vec2 q = (p - letraR.xy) / letraR.zw + .5; if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) { float m = texture2D(tLetra, vec2(q.x, 1. - q.y)).r; pint.x = smoothstep(.35, .65, m); }
        float cor = smoothstep(9., 9.6, p.x) * (1. - smoothstep(24., 24.4, p.x));
        for (int i = 0; i < 3; i++) { float z = p.y + float(i) * 4.6; pint.x = max(pint.x, cor * smoothstep(.16, .148, abs(z))); }
        float un = smoothstep(27.8, 28., p.x); pint.x = max(pint.x, un * smoothstep(.14, .13, abs(p.y + 9.6)));
      } else if (abs(N.z) > .5) { p = P.xy;
        if (P.x > 26.) { vec2 q = vec2((P.x - idadeR.x) / idadeR.y + .5, (P.y + 3.02) / 2.75); float n = floor(q.x); if (n >= 0. && n < idadeR.z && q.y > 0. && q.y < 1.) { vec2 f = vec2((fract(q.x) - .5) * idadeR.y / 2.75 + .5, q.y); if (f.x > 0. && f.x < 1.) { float m = texture2D(tIdade, vec2((n + f.x) / idadeR.z, f.y)).r; pint.x = smoothstep(.35, .65, m); } } }
        /* faixa da linha d'água */ float fx = smoothstep(-.26, -.25, P.y) * (1. - smoothstep(-.06, -.05, P.y)); pint.y = max(pint.y, fx * step(.5, fract((P.x + .0) / .2))); pint.x = max(pint.x, fx * step(fract(P.x / .2), .5));
      } else p = P.zy;
      float br; vec3 alb = azulejo(p, pint, br);
      vec3 c;
      if (P.y > 0.02 && !olhoDentro(P)) { c = alb * (.75 + .3 * N.y); }
      else {
        vec3 ca = caustica(P); float nl = max(dot(N, sol), 0.) * 1.0 + (N.y > .5 ? 0. : .28), sm = N.y > .5 ? sombraDe(P) : sombraDe(P) * .0;
        float d = -P.y; vec3 luz = exp(-ABS * d * .6);
        c = alb * luz * (vec3(.27, .33, .37) * (1. - sm * .3) + vec3(1.02, .97, .86) * nl * ca * .86 * (1. - sm * .85));
        /* luz que rebate de azulejo em azulejo perto da quina */
        if (N.y > .5) c *= mix(.72, 1., smoothstep(0., 1.1, P.z - (${Z_FUNDO.toFixed(1)}))); else c *= mix(.7, 1., smoothstep(0., 1.4, P.y + prof(P.x)));
      }
      return c;
    }
    /* para onde vai um raio que parte de P na direção D, dentro da piscina */
    vec3 raioNoFundo(vec3 P, vec3 D, out vec3 h, out vec3 n){
      float y = -prof(P.x), a = D.y < -1e-4 ? (y - P.y) / D.y : 1e4, b = abs(D.z) < 1e-4 ? 1e4 : ((D.z < 0. ? ${Z_FUNDO.toFixed(1)} : zBorda) - P.z) / D.z;
      if (a < b) { h = P + D * a; h.y = -prof(h.x); n = vec3(0., 1., 0.); } else { h = P + D * b; n = vec3(0., 0., D.z < 0. ? 1. : -1.); }
      return corFundo(h, n);
    }`;
  const AZULEJO = FUNDO + `varying vec3 vP; varying vec3 vN; varying vec2 vU;
    void main(){ if (modo > .5 || (vP.y > .05 && !olhoDentro(vP))) discard; vec3 c = corFundo(vP, normalize(vN)); float d = distance(vP, cameraPosition); if (olhoDentro(vP)) c = nevoa(c, d); gl_FragColor = vec4(c, d); }`;
  const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: AZULEJO });
  const chaoG = new T.PlaneGeometry(X1 - X0, Z1 - Z_FUNDO + 6, 270, 1).rotateX(-Math.PI / 2); chaoG.translate((X0 + X1) / 2, 0, (Z1 + 6 + Z_FUNDO) / 2);
  { const p = chaoG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -prof(p.getX(i))); chaoG.computeVertexNormals(); }
  const chao = new T.Mesh(chaoG, mat); cena.add(chao);
  const parG = new T.PlaneGeometry(X1 - X0, 4.1); parG.translate((X0 + X1) / 2, -1.4, Z_FUNDO) /* passa um pouco da água: de baixo, a onda nunca mostra o que há atrás */; const parede = new T.Mesh(parG, mat); cena.add(parede);
  const frente = new T.Mesh(new T.PlaneGeometry(X1 - X0, 3.4).rotateY(Math.PI).translate((X0 + X1) / 2, -1.7, 0), mat); cena.add(frente);
  const lado = new T.Mesh(new T.PlaneGeometry(30, 3.4).rotateY(Math.PI / 2).translate(X0, -1.7, 0), mat), lado2 = new T.Mesh(new T.PlaneGeometry(30, 3.4).rotateY(-Math.PI / 2).translate(X1, -1.7, 0), mat); cena.add(lado, lado2);

  /* borda: pedra clara, com canaleta, na frente da câmera na abertura */
  const PEDRA = COMUM + /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec2 vU; uniform float zBorda;
    void main(){ if (modo > .5) discard; vec3 N = normalize(vN); float z = vP.z - zBorda; vec2 p = vP.xz; vec3 c;
      float at = rand(floor(p / .5)); c = mix(vec3(.87, .90, .91), vec3(.93, .95, .955), at);
      if (N.y > .5) { float r = rejunte(p - vec2(0., zBorda), .5, .006); if (z > .3) c = mix(c, vec3(.62, .70, .74), r * .8);
        else { c = vec3(.95, .965, .97); c *= 1. - .35 * smoothstep(.006, .0, abs(z - .29)); float f = fract(p.x / .5); c *= 1. - .22 * smoothstep(.006, .001, abs(f - .5) * .5) ; c = mix(c, vec3(1.02), smoothstep(.05, .0, z)); }
        /* reflexo da luz da água na pedra */ vec3 ca = textureLod(tCaustica, vP.xz * .11 + vec2(tempo * .01, 0.), 2.5).rgb; c *= .9 + .16 * ca * smoothstep(2.6, 0., z);
      } else c *= .72;
      gl_FragColor = vec4(c * .97, 1.); }`;
  const pedra = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: PEDRA });
  const borda = new T.Mesh(new T.BoxGeometry(X1 - X0, .22, 14).translate((X0 + X1) / 2, .0, 7), pedra); cena.add(borda);
  const bordaF = new T.Mesh(new T.BoxGeometry(X1 - X0, .22, 5).translate((X0 + X1) / 2, .0, Z_FUNDO - 2.53), pedra); cena.add(bordaF);

  /* superfície */
  const AGUA_VS = BASE + `varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.); p.y = alturaAgua(p.xz); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
  const AGUA = FUNDO + /* glsl */ `varying vec3 vP; uniform sampler2D tDentro; uniform mat4 vista;
    vec4 amostra(vec3 h){ vec4 s = vista * vec4(h, 1.); vec2 q = clamp(s.xy / s.w * .5 + .5, .001, .999); return textureLod(tDentro, q, 0.); }
    void main(){
      vec3 P = vP, a = agua(P.xz), V = normalize(cameraPosition - P); vec3 N = normalize(vec3(-a.y, 1., -a.z));
      float dist = distance(P, cameraPosition); N = normalize(mix(N, vec3(0., 1., 0.), smoothstep(14., 60., dist) * .7));
      if (!olhoDentro(P)) {
        vec3 T1 = refract(-V, N, 1. / 1.333), h, n; vec3 c = raioNoFundo(P, T1, h, n); float d = distance(P, h);
        /* o que está boiando: parte de baixo vista através da água */
        for (int i = 0; i < 2; i++) { vec4 f = amostra(P + T1 * (i < 1 ? .55 : .22) / -T1.y); if (f.a > -1.4) { float q = clamp((P.y - f.a) / -T1.y, 0., d); if (i > 0 || f.a < -.35) { c = f.rgb; d = q; } } }
        c = c * exp(-ABS * d * 1.5) + AZUL * vec3(.6, 1.08, 1.08) * (1. - exp(-vec3(.12, .19, .22) * d));
        float nv = max(dot(N, V), 0.), F = .02 + .98 * pow(1. - nv, 5.);
        /* o reflexo enxerga ondinhas mais finas que a refração */
        vec2 fino = texture2D(tOnda, P.xz * .47 + vec2(.3, tempo * .013)).yz * .55 + texture2D(tOnda, P.zx * .91 - vec2(tempo * .021, .1)).yz * .4; vec3 Nf = normalize(N + vec3(-fino.x, 0., -fino.y) * agito);
        vec3 R = reflect(-V, Nf); R.y = abs(R.y); vec3 ceu = min(galpao(P, R), vec3(3.4)) * mix(.55, 1., smoothstep(.05, .3, F));
        vec3 S = normalize(vec3(.32, 1., -.42)); float g = max(dot(R, S), 0.); vec3 brilho = vec3(1., .98, .92) * (pow(g, 5200.) * 30. + pow(g, 420.) * .3);
        c = mix(c, ceu, F) + brilho * (.35 + F);
        /* espuma fina na crista das ondas mais fortes */
        float es = espumaDe(P.xz) + smoothstep(.22, .5, length(simula(P.xz).yz)) * .5; if (es > .01) { float r1 = textureLod(tCaustica, P.xz * .62 + a.yz * .1, 0.).r, r2 = textureLod(tCaustica, P.zx * 1.7 + a.zy * .1 + .3, 1.).r; float re = clamp(r1 * .45 + r2 * .4, 0., 1.6); c = mix(c, vec3(.95, .985, 1.), smoothstep(1.02 - es, 1.45 - es, re) * min(1., es * 1.6) * .92); }
        gl_FragColor = vec4(c, 1.);
      } else {
        vec3 n = -N, D = -V; vec3 T2 = refract(D, n, 1.333); float nv = max(dot(n, V), 0.); vec3 c; float F = 1.;
        if (dot(T2, T2) > .5) { float k = 1. - nv; F = clamp(.02 + .98 * pow(clamp(1. - abs(T2.y), 0., 1.), 4.), 0., 1.); }
        vec3 R = reflect(D, n); R.y = min(R.y, -.02);
        vec3 h, nn; vec3 az = raioNoFundo(P, R, h, nn); vec3 refl = nevoa(az, distance(P, h));
        vec3 fora = dot(T2, T2) > .5 ? galpao(P, T2) * .9 + vec3(.12, .2, .22) : vec3(0.);
        c = mix(fora, refl, F); c = nevoa(c, dist); gl_FragColor = vec4(c, dist);
      }
    }`;
  Object.assign(U, { tDentro: { value: vazio }, vista: { value: new T.Matrix4() } });
  const supG = new T.PlaneGeometry(1, 1, 200, 120).rotateX(-Math.PI / 2), superficie = new T.Mesh(supG, new T.ShaderMaterial({ uniforms: U, vertexShader: AGUA_VS, fragmentShader: AGUA, side: T.DoubleSide })); superficie.frustumCulled = false; superficie.renderOrder = -1; cena.add(superficie);

  /* o galpão em volta, para quando o olho está rente à água */
  const sala = new T.Mesh(new T.BoxGeometry(400, 60, 400), new T.ShaderMaterial({ uniforms: U, vertexShader: VS, side: T.BackSide, depthWrite: false, fragmentShader: COMUM + 'varying vec3 vP; void main(){ if (modo > .5) discard; vec3 d = normalize(vP - cameraPosition); vec3 c = olhoDentro(vP) ? nevoa(vec3(0.), 30.) : galpao(cameraPosition, d); gl_FragColor = vec4(c, 20.); }' })); sala.renderOrder = 5; sala.frustumCulled = false; cena.add(sala);

  return {
    chao, parede, borda, superficie, sala, prof, seco: [borda, bordaF, sala], molhado: [chao, parede, frente, lado, lado2],
    borda_(z) { U.zBorda.value = z; borda.position.z = z; frente.position.z = z; },
    /* a malha da água acompanha a câmera: fina perto, sem gastar com o que não aparece */
    cobre(cx, cz, larg, fundo) { const z0 = Math.max(Z_FUNDO, cz - fundo / 2), z1 = Math.min(U.zBorda.value, cz + fundo / 2); superficie.scale.set(larg, 1, z1 - z0); superficie.position.set(cx, 0, (z0 + z1) / 2); },
  };
}

/* corda da raia: discos de plástico nas cores da escola */
export function criaRaias(cena, U, linhas) {
  const g = new T.CylinderGeometry(.075, .075, .1, 18, 1).rotateZ(Math.PI / 2), passo = .118, por = 128, total = linhas.length * por;
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: BASE + `attribute float cor; varying float vC; varying vec3 vP, vN; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vec4 o = instanceMatrix * vec4(0., 0., 0., 1.); vec3 a = agua(o.xz); p.y += a.x * 1.1 + .012; p.x -= 0.; vP = p.xyz; vN = normalize(mat3(instanceMatrix) * normal + vec3(-a.y, 0., -a.z) * .5); vC = cor; gl_Position = projectionMatrix * viewMatrix * p; if (modo > 1.5) gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: COMUM + `varying float vC; varying vec3 vP, vN; void main(){ if (modo > 1.5) { gl_FragColor = vec4(1.); return; } if (modo > .5 && vP.y > .02) discard;
      vec3 N = normalize(vN), V = normalize(cameraPosition - vP); vec3 c = vC < .5 ? vec3(.93, .95, .96) : vC < 1.5 ? vec3(.0, .30, .72) : vec3(1., .72, .02);
      vec3 S = normalize(vec3(.32, 1., -.42)); float nl = max(dot(N, S), 0.); vec3 k = c * (.5 + .22 * N.y + .62 * nl); float s = pow(max(dot(reflect(-V, N), S), 0.), 60.); k += s * .9 + .06 * pow(1. - max(dot(N, V), 0.), 3.);
      if (vP.y < 0.) k *= exp(-ABS * 1.5); if (modo > .5) { gl_FragColor = vec4(k, vP.y); return; } if (olhoDentro(vP)) k = nevoa(k * .8, distance(vP, cameraPosition)); gl_FragColor = vec4(k, 1.); }` }), total);
  const cor = new Float32Array(total), M = new T.Matrix4(); let i = 0;
  for (const { z, x0 } of linhas) for (let k = 0; k < por; k++, i++) { M.setPosition(x0 + k * passo, 0, z); m.setMatrixAt(i, M); const b = Math.floor(k / 8) % 4; cor[i] = b === 1 ? 1 : b === 3 ? 2 : 0; }
  g.setAttribute('cor', new T.InstancedBufferAttribute(cor, 1)); m.frustumCulled = false; cena.add(m); return m;
}
