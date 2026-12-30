/* Palco: junta água, piscina e boias e desenha cada quadro em três passadas (sombra, embaixo d'água, quadro final). */
import * as T from 'three';
import { COMUM } from './glsl.js';
import { criaAgua } from './agua.js';
import { criaPiscina, criaRaias } from './piscina.js';
import { criaBoias, enche } from './boias.js';
import { criaObjetos } from './objetos.js';

export async function criaPalco(tela, { leve = false, mascotes, idades }) {
  const r = new T.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance', alpha: false });
  r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = true;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 400), agua = criaAgua(r, { leve });
  const sol = new T.Vector3(.227, 1, -.297).normalize();
  const U = { tOnda: { value: agua.onda }, tCaustica: { value: agua.caustica }, tSim: { value: agua.sim }, simR: { value: agua.simR }, tSombra: { value: null }, sombraM: { value: new T.Matrix4() }, sol: { value: sol }, olhoF: { value: new T.Vector3() }, modo: { value: 0 }, agito: { value: 1 }, tempo: { value: 0 }, funda: { value: 0 } };
  const piscina = criaPiscina(cena, U, { idades });
  const raias = criaRaias(cena, U, [2.3, -2.3, -6.9, -11.5].map(z => ({ z, x0: 8.5 })));
  const boias = criaBoias(cena, U, await enche(mascotes));
  const obj = criaObjetos(cena, U);
  raias.layers.enable(1);

  const alvo = (amostras) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: amostras, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const dentro = alvo(0), final = alvo(2), sombra = new T.WebGLRenderTarget(512, 512, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true });
  U.tDentro.value = dentro.texture; U.tSombra.value = sombra.texture;
  const camS = new T.OrthographicCamera(-8, 8, 8, -8, .1, 30); camS.layers.set(1);

  /* acabamento: raios de luz dentro d'água, tom e leve vinheta */
  const fsq = new T.Mesh(new T.PlaneGeometry(2, 2)), palcoF = new T.Scene(), camF = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); fsq.frustumCulled = false; palcoF.add(fsq);
  const acaba = new T.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { PASSOS: leve ? 7 : 14 }, uniforms: { ...U, img: { value: final.texture }, inv: { value: new T.Matrix4() }, raios: { value: 1 }, claro: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: COMUM + /* glsl */ `varying vec2 u; uniform sampler2D img; uniform mat4 inv; uniform float raios, claro;
      void main(){ vec3 c = texture2D(img, u).rgb;
        vec4 w = inv * vec4(u * 2. - 1., .5, 1.); vec3 d = normalize(w.xyz / w.w - cameraPosition), P0 = cameraPosition + d * .2;
        if (raios > 0. && olhoDentro(P0)) { float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0., longe = texture2D(img, u).a, fim = d.y > 0. ? min(8., -cameraPosition.y / d.y) : min(8., (cameraPosition.y + 3.2) / max(-d.y, 1e-3));
          fim = min(fim, longe); for (int i = 0; i < PASSOS; i++) { float t = (float(i) + .25 + j * .5) / float(PASSOS) * fim; vec3 P = cameraPosition + d * t; float dy = max(-P.y, 0.); vec2 q = (P.xz + sol.xz / sol.y * dy) / 6.; s += smoothstep(.95, 2.6, textureLod(tCaustica, q, 2.8).r * 1.15) * exp(-t * .16) * exp(-dy * .42); }
          c += vec3(.30, .78, .88) * s * fim / float(PASSOS) * .24 * raios; }
        c *= 1. + claro; vec2 v = u - .5; c *= 1. - dot(v, v) * .22;
        /* tom: protege os brancos sem lavar as cores dos mascotes */
        float p = max(c.r, max(c.g, c.b)), s0 = .72; if (p > s0) { float n = 1. - (1. - s0) * (1. - s0) / (p + 1. - 2. * s0); c *= n / p; c = mix(c, vec3(n), 1. - 1. / (.12 * (p - n) + 1.)); }
        c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
        gl_FragColor = vec4(c + (rand(gl_FragCoord.xy + fract(tempo) * 61.) - .5) / 255., 1.); }` });
  fsq.material = acaba;

  let W = 0, H = 0;
    const mostra = (l, v) => l.forEach(o => { o.visible = v; });
  return {
    T, r, cena, cam, U, agua, piscina, raias, boias, obj, acaba, final,
    tamanho(w, h, dpr) { if (w === W && h === H && r.getPixelRatio() === dpr) return; W = w; H = h; r.setPixelRatio(dpr); r.setSize(w, h, false); final.setSize(w * dpr, h * dpr); dentro.setSize(w * dpr * .75, h * dpr * .75); cam.aspect = w / h; obj.bolhas.material.uniforms.alt.value = h * dpr; },
    /* foco: ponto da água que a câmera olha (centro da simulação e da sombra) */
    quadro(t, dt, foco) {
      U.tempo.value = t; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.getWorldDirection(U.olhoF.value);
      agua.passo(t, dt, foco.x, foco.z); obj.bolhas.passo(t, dt); U.tSim.value = agua.sim;
      U.vista.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); acaba.uniforms.inv.value.copy(U.vista.value).invert();
      const { superficie, seco, molhado } = piscina, dentroAgua = cam.position.y < -.35, vis = raias.visible;
      /* sombra das boias no fundo */
      camS.position.copy(foco).addScaledVector(sol, 12); camS.position.y = 12 * sol.y; camS.up.set(0, 0, -1); camS.lookAt(camS.position.x - sol.x * 12, 0, camS.position.z - sol.z * 12); camS.updateMatrixWorld(); camS.updateProjectionMatrix();
      U.sombraM.value.multiplyMatrices(camS.projectionMatrix, camS.matrixWorldInverse); U.modo.value = 2; r.setRenderTarget(sombra); r.setClearColor(0, 1); r.render(cena, camS);
      if (!dentroAgua) { U.modo.value = 1; superficie.visible = false; mostra(seco, false); mostra(molhado, false); r.setRenderTarget(dentro); r.setClearColor(0, -10); r.render(cena, cam); r.setClearColor(0, 1); superficie.visible = true; mostra(seco, true); mostra(molhado, true); }
      U.modo.value = 0; superficie.renderOrder = dentroAgua ? 1 : -1; r.setRenderTarget(final); r.render(cena, cam);
      r.setRenderTarget(null); r.render(palcoF, camF);
    },
  };
}
