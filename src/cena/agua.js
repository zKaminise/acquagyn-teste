/* Superfície: ondas contínuas, cáusticas calculadas de verdade (luz refratada por cada pedacinho de onda) e simulação dos toques. */
import * as T from 'three';
import { LADO_ONDA } from './glsl.js';

const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const N = 26;

export function criaAgua(r, { leve }) {
  const tela = new T.Mesh(new T.PlaneGeometry(2, 2)), palco = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  tela.frustumCulled = false; palco.add(tela);
  const passa = (m, rt) => { tela.material = m; r.setRenderTarget(rt); r.render(palco, cam); };
  const alvo = (n, repete, mip) => new T.WebGLRenderTarget(n, n, {
    type: T.HalfFloatType, depthBuffer: false, generateMipmaps: mip,
    minFilter: mip ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter,
    wrapS: repete ? T.RepeatWrapping : T.ClampToEdgeWrapping, wrapT: repete ? T.RepeatWrapping : T.ClampToEdgeWrapping,
  });
  const material = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false });

  /* ondas que se repetem a cada 6 m, com direções espalhadas */
  let s = 7; const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const ondas = []; const usados = new Set();
  while (ondas.length < N) {
    const k = 1.6 + 12.5 * Math.pow(ondas.length / N, 1.25) + sorte() * 1.4, ang = sorte() * Math.PI * 2;
    const a = Math.round(k * Math.cos(ang)), b = Math.round(k * Math.sin(ang)), id = a + ',' + b; if ((!a && !b) || usados.has(id)) continue; usados.add(id);
    const kk = Math.hypot(a, b), K = kk * 2 * Math.PI / LADO_ONDA;
    ondas.push({ a, b, amp: .030 * Math.pow(kk, -1.32), w: Math.sqrt(9.8 * K) * .62, f: sorte() * 6.283 });
  }
  const on = ondas.map(() => new T.Vector4()), onda = alvo(leve ? 256 : 512, true, true); onda.texture.anisotropy = 4;
  const mOnda = material(`varying vec2 u; uniform vec4 on[${N}];
    void main(){ vec2 p = u * 6.2831853, g = vec2(0.); float h = 0.;
      for (int i = 0; i < ${N}; i++) { float f = dot(on[i].xy, p) + on[i].w, s = sin(f), c = cos(f); h += on[i].z * (s + .22 * (s * s - .5)); g += on[i].z * c * (1. + .44 * s) * on[i].xy; }
      gl_FragColor = vec4(h, g * ${(2 * Math.PI / LADO_ONDA).toFixed(6)}, 1.); }`, { on: { value: on } });

  /* cáusticas: uma malha de luz atravessa a água; onde ela se junta, brilha */
  const G = leve ? 200 : 340, malha = new T.PlaneGeometry(1.3, 1.3, G, G); malha.translate(.5, .5, 0);
  const caustica = alvo(leve ? 512 : 1024, true, true);
  const mCaustica = new T.ShaderMaterial({ depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    uniforms: { tOnda: { value: onda.texture }, foco: { value: .2 }, px: { value: 1 / caustica.width } },
    vertexShader: 'uniform sampler2D tOnda; uniform float foco; varying vec2 antes; void main(){ vec2 p = position.xy; antes = p; vec2 g = textureLod(tOnda, p, 0.).yz; gl_Position = vec4((p - g * foco) * 2. - 1., 0., 1.); }',
    fragmentShader: 'varying vec2 antes; uniform float px; void main(){ vec2 a = dFdx(antes), b = dFdy(antes); float i = abs(a.x * b.y - a.y * b.x) / (px * px); gl_FragColor = vec4(vec3(min(i, 14.)), 1.); }' });
  const luz = new T.Mesh(malha, mCaustica); luz.frustumCulled = false; const palcoLuz = new T.Scene(); palcoLuz.add(luz);

  /* toques: uma janela que anda com a câmera e guarda as ondas */
  const NS = leve ? 256 : 512; let sim = [alvo(NS, false, false), alvo(NS, false, false)];
  const GOTAS = 10, gotas = Array.from({ length: GOTAS }, () => new T.Vector4(0, 0, 1, 0));
  const mSim = material(`varying vec2 u; uniform sampler2D ant; uniform vec2 desl; uniform float e, lado; uniform vec2 centro; uniform vec4 gotas[${GOTAS}]; uniform float perde;
    float H(vec2 q){ return textureLod(ant, clamp(q, 0., 1.), 0.).r; }
    void main(){ vec2 v = u + desl; vec3 d = vec3(0.); if (v.x > 0. && v.y > 0. && v.x < 1. && v.y < 1.) d = textureLod(ant, v, 0.).rgb;
      float m = (H(v + vec2(e, 0.)) + H(v - vec2(e, 0.)) + H(v + vec2(0., e)) + H(v - vec2(0., e))) * .25;
      d.g += (m - d.r) * 1.5; d.g *= perde; d.r = mix((d.r + d.g) * .9966, m, .05); /* um pouco de viscosidade: sem ela sobra um chiado quadriculado */ d.b = max(0., d.b * .985 - .0012);
      vec2 p = centro + (u - .5) * lado;
      for (int i = 0; i < ${GOTAS}; i++) { if (gotas[i].w == 0.) continue; float q = length(p - gotas[i].xy) / gotas[i].z; if (q < 1.) { float k = .5 + .5 * cos(q * 3.14159); d.r += gotas[i].w * k; d.b = min(1., d.b + smoothstep(.014, .05, abs(gotas[i].w)) * k); } }
      gl_FragColor = vec4(clamp(d.rg, -.5, .5), d.b, 1.); }`,
    { ant: { value: null }, desl: { value: new T.Vector2() }, e: { value: 1 / NS }, lado: { value: 13 }, centro: { value: new T.Vector2() }, gotas: { value: gotas }, perde: { value: .9915 } });
  const simR = new T.Vector3(0, 0, 13); let fila = [];

  return {
    onda: onda.texture, caustica: caustica.texture, get sim() { return sim[0].texture; }, simR,
    /* altura das ondas contínuas num ponto, para as boias subirem e descerem junto */
    altura(x, z, agito = 1) { let h = 0; for (let i = 0; i < N; i++) { const o = ondas[i], S = Math.sin((o.a * x + o.b * z) * 2 * Math.PI / LADO_ONDA + on[i].w); h += o.amp * S; } return h * agito; },
    gota(x, z, raio, forca) { if (fila.length < 60) fila.push([x, z, raio, forca]); },
    passo(t, dt, cx, cz) {
      const antes = r.getRenderTarget(), limpa = r.autoClear;
      ondas.forEach((o, i) => on[i].set(o.a, o.b, o.amp, o.f - (o.w * t) % (Math.PI * 2))); passa(mOnda, onda);
      r.setRenderTarget(caustica); r.setClearColor(0, 1); r.clear(); r.autoClear = false; r.render(palcoLuz, cam); r.autoClear = limpa;
      const g = simR.z / NS, nx = Math.round(cx / g) * g, nz = Math.round(cz / g) * g, passos = dt > .026 ? 3 : 2;
      for (let k = 0; k < passos; k++) {
        const U = mSim.uniforms; U.desl.value.set((nx - simR.x) / simR.z, (nz - simR.y) / simR.z); simR.x = nx; simR.y = nz; U.centro.value.set(nx, nz);
        gotas.forEach(v => { const q = fila.shift(); q ? v.set(...q) : v.set(0, 0, 1, 0); });
        U.ant.value = sim[0].texture; passa(mSim, sim[1]); sim.reverse();
      }
      r.setRenderTarget(antes);
    },
  };
}
