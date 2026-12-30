/* Os 8 mascotes oficiais viram boias: o desenho é o mesmo, com volume calculado a partir do contorno. */
import * as T from 'three';
import { BASE, COMUM } from './glsl.js';

export const NOMES = ['stellinha', 'bibi', 'acquinha', 'tuquinha', 'delfi', 'luminha', 'pitoco', 'hipinho'];
const M = 128;

/* enche cada contorno como uma boia: resolve a pressão (Poisson) e tira a raiz */
export async function enche(url) {
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = M * 4; c.height = M * 2; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, M * 4, M * 2);
  const A = x.getImageData(0, 0, M * 4, M * 2).data, W = M * 4, saida = new Float32Array(W * M * 2);
  for (let k = 0; k < 8; k++) {
    const ox = (k % 4) * M, oy = (k >> 2) * M, u = new Float32Array(M * M), dentro = new Uint8Array(M * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) dentro[j * M + i] = A[((oy + j) * W + ox + i) * 4 + 3] > 120 && i && j && i < M - 1 && j < M - 1 ? 1 : 0;
    for (let v = 0; v < 190; v++) for (let cor = 0; cor < 2; cor++) for (let j = 1; j < M - 1; j++) for (let i = 1 + ((j + cor) & 1); i < M - 1; i += 2) { const q = j * M + i; if (dentro[q]) u[q] += 1.9 * ((u[q - 1] + u[q + 1] + u[q - M] + u[q + M] + 1) * .25 - u[q]); }
    let mx = 0; for (const q of u) if (q > mx) mx = q;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) saida[(oy + j) * W + ox + i] = Math.pow(u[j * M + i] / mx, .56);
    if (k % 2) await new Promise(r => setTimeout(r));
  }
  /* uma suavizada de leve, para a luz correr sem degraus */
  const s2 = saida.slice(); for (let j = 1; j < M * 2 - 1; j++) for (let i = 1; i < W - 1; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += saida[(j + b) * W + i + a] * (a ? 1 : 2) * (b ? 1 : 2); s2[j * W + i] = s / 16; }
  const meia = new Uint16Array(s2.length); for (let i = 0; i < s2.length; i++) meia[i] = T.DataUtils.toHalfFloat(s2[i]);
  const alt = new T.DataTexture(meia, W, M * 2, T.RedFormat, T.HalfFloatType); alt.minFilter = alt.magFilter = T.LinearFilter; alt.needsUpdate = true;
  const cor = new T.Texture(im); cor.colorSpace = T.SRGBColorSpace; cor.flipY = false; cor.generateMipmaps = true; cor.minFilter = T.LinearMipmapLinearFilter; cor.anisotropy = 4; cor.needsUpdate = true;
  return { alt, cor };
}

const VS = BASE + /* glsl */ `
  uniform sampler2D tAlt; uniform vec2 cel; uniform float gordo, fase, vigor, qual; varying vec2 vU; varying vec3 vP; varying mat3 vM; varying float vLado;
  attribute float lado;
  void main(){
    vec2 q = uv; vU = (cel + q) / vec2(4., 2.); vLado = lado;
    float h = textureLod(tAlt, vU, 0.).r; vec3 p = vec3(q.x - .5, .5 - q.y, h * gordo * lado);
    /* cada um nada do seu jeito: braços, barbatanas, tentáculos e cauda */
    float t = tempo * 2.4 + fase, ax = abs(p.x), sx = sign(p.x);
    if (qual < .5) { float a = sin(t * .8) * .10 * smoothstep(.1, .4, length(p.xy)); p.xy += normalize(p.xy + 1e-4) * a * .35; p.z += sin(t + ax * 6.) * .05 * smoothstep(.15, .4, ax); }
    else if (qual < 1.5) { float k = smoothstep(.2, .46, ax); p.z += sin(t * 2.4) * k * .16; p.x -= sx * k * (.5 + .5 * sin(t * 2.4)) * .035; p.x += sin(t * 1.2 + p.y * 5.) * .018; }
    else if (qual < 2.5) { float e = sin(t * 1.3); p.y *= 1. + e * .035; p.x *= 1. - e * .03; float k = smoothstep(.27, .4, ax) * smoothstep(-.12, .05, p.y + .1); p.y += k * sin(t * 2.2 + sx) * .05; p.x += smoothstep(.2, .5, p.y) * sin(t * 1.1) * .05; }
    else if (qual < 3.5) { float k = smoothstep(.08, .2, ax) * smoothstep(-.12, -.32, p.y); p.x += sx * k * (.5 + .5 * sin(t * 1.5)) * .07; p.y += k * sin(t * 1.5 + 1.) * .045; p.x += smoothstep(.1, .5, p.y) * sin(t * .7) * .02; }
    else if (qual < 4.5) { float k = smoothstep(.16, .42, ax) * smoothstep(.12, -.1, p.y); p.y += k * sin(t * 1.9) * .075; p.z += k * cos(t * 1.9) * .1; float c = smoothstep(-.12, -.48, p.y); p.x += c * sin(t * 1.9 + p.y * 4.) * .06; }
    else if (qual < 5.5) { float k = smoothstep(.0, -.4, p.y - .02); p.x += k * sin(t * 1.5 + p.y * 9. + p.x * 5.) * .055; p.z += k * cos(t * 1.3 + p.x * 11.) * .09; p.y += k * sin(t * 1.5 + ax * 8.) * .03; p.y -= smoothstep(0., .5, p.y) * 0.; }
    else if (qual < 6.5) { float k = smoothstep(.16, .36, ax) * smoothstep(-.05, .2, p.y); p.y += k * sin(t * 1.6 + sx * .8) * .05; p.x += sx * k * sin(t * 1.6) * .03; float b = smoothstep(-.3, -.46, p.y); p.x += b * sin(t * 3. + sx) * .02; }
    else { float k = smoothstep(.1, -.45, p.y); p.x += k * k * sin(t * 1.4 + p.y * 5.) * .075; p.z += k * cos(t * 1.4) * .05; }
    p.z *= vigor;
    vM = mat3(modelMatrix); vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FS = COMUM + /* glsl */ `
  uniform sampler2D tCor, tAlt; uniform float gordo, clarao, some; varying vec2 vU; varying vec3 vP; varying mat3 vM; varying float vLado;
  void main(){
    vec4 c = texture2D(tCor, vU); float a = smoothstep(.22, .72, c.a); if (a < .04) discard; if (modo > .5 && a < .5) discard; if (some > .001 && rand(floor(gl_FragCoord.xy)) < some) discard;
    if (modo > 1.5) { gl_FragColor = vec4(1.); return; }
    if (modo > .5 && vP.y > alturaAgua(vP.xz) + .02) discard;
    vec2 e = vec2(1. / 512., 1. / 256.); float hx = texture2D(tAlt, vU + vec2(e.x, 0.)).r - texture2D(tAlt, vU - vec2(e.x, 0.)).r, hy = texture2D(tAlt, vU + vec2(0., e.y)).r - texture2D(tAlt, vU - vec2(0., e.y)).r;
    vec3 n = normalize(vec3(-hx * 64. * gordo, hy * 64. * gordo, 1.)); n.z *= vLado; vec3 N = normalize(vM * n), V = normalize(cameraPosition - vP);
    bool molhado = vP.y < alturaAgua(vP.xz); vec3 alb = c.rgb / max(c.a, .5), k; float nv = max(dot(N, V), 0.), fr = pow(1. - nv, 4.);
    if (molhado) {
      vec3 ca = caustica(vP + vec3(N.x, 0., N.z) * .1); float nl = max(dot(N, sol), 0.); vec3 luz = exp(-ABS * -vP.y * .16);
      k = alb * luz * (vec3(.52, .60, .64) * (.66 + .34 * N.y) + vec3(1., .96, .88) * (nl * .8 + .2) * (.35 + ca * .55)) * 1.22;
      vec3 R = reflect(-V, N); float j = smoothstep(.62, .86, R.y); k += vec3(.55, .85, .95) * j * (.05 + .5 * fr) + vec3(.1, .4, .5) * fr * .5;
    } else {
      vec3 S = normalize(vec3(.32, 1., -.42)); float nl = clamp(dot(N, S) * .75 + .25, 0., 1.); k = alb * (vec3(.40, .44, .48) + vec3(.74, .71, .66) * nl);
      vec3 R = reflect(-V, N); k += vec3(.95, 1., 1.) * claraboia(R) * (.10 + .75 * fr) + vec3(.30, .42, .52) * fr * .35; k += pow(max(dot(R, S), 0.), 260.) * 1.5;
      /* luz da água subindo na boia */ k += alb * vec3(.1, .28, .32) * max(-N.y * .5 + .3, 0.) ;
    }
    k *= 1. + clarao;
    if (modo > .5) { gl_FragColor = vec4(k, vP.y); return; }
    if (olhoDentro(vP)) k = nevoa(k, distance(vP, cameraPosition) * .12);
    gl_FragColor = vec4(k * a, a);
  }`;

export function criaBoias(cena, U, { alt, cor }) {
  /* malha dos dois lados, fechada no contorno */
  const S = 72, f = new T.PlaneGeometry(1, 1, S, S), n = f.attributes.position.count, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), lado = new Float32Array(n * 2), idx = [];
  for (let i = 0; i < n; i++) for (let l = 0; l < 2; l++) { const q = i + l * n; pos.set([f.attributes.position.getX(i), f.attributes.position.getY(i), 0], q * 3); uv.set([f.attributes.uv.getX(i), 1 - f.attributes.uv.getY(i)], q * 2); lado[q] = l ? -1 : 1; }
  for (let l = 0; l < 2; l++) for (let i = 0; i < f.index.count; i++) idx.push(f.index.getX(i) + l * n);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('lado', new T.BufferAttribute(lado, 1)); g.setIndex(idx);
  return NOMES.map((nome, i) => {
    const u = { ...U, tAlt: { value: alt }, tCor: { value: cor }, cel: { value: new T.Vector2(i % 4, i >> 2) }, gordo: { value: .17 }, fase: { value: i * 1.7 }, vigor: { value: 1 }, qual: { value: i }, clarao: { value: 0 }, some: { value: 0 } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); m.renderOrder = 4; m.frustumCulled = false; m.visible = false; m.name = nome; m.u = u; m.layers.enable(1); cena.add(m); return m;
  });
}
