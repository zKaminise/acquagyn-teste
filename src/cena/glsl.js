/* Luz e água, iguais para tudo o que aparece na cena. 1 unidade = 1 metro; a superfície é y = 0. */
export const LADO_ONDA = 6;
export const Z_FUNDO = -14; // parede do fundo, onde ficam as idades

export const BASE = /* glsl */ `
  uniform sampler2D tOnda, tCaustica, tSim, tSombra;
  uniform vec3 simR;            // centro x, centro z, lado da janela simulada
  uniform mat4 sombraM;
  uniform vec3 sol;             // para onde está o sol, já dentro da água
  uniform vec3 olhoF;           // para onde a câmera aponta
  uniform float modo;           // 0 quadro final · 1 o que está embaixo d'água · 2 sombra
  uniform float agito, tempo;
  uniform float funda;          // 0 rasinho e claro · 1 fundo e azul

  float prof(float x){ return mix(1.5, 3.2, smoothstep(20., 27., x)); }

  /* altura (x) e inclinação (yz) da água: ondas contínuas + ondas do mouse e das boias */
  vec3 simula(vec2 p){
    vec2 q = (p - simR.xy) / simR.z + .5;
    vec2 b = smoothstep(vec2(0.), vec2(.06), q) * smoothstep(vec2(0.), vec2(.06), 1. - q);
    float k = b.x * b.y; if (k <= 0.) return vec3(0.);
    float e = 1. / float(textureSize(tSim, 0).x), m = simR.z * e * 2.;
    float l = textureLod(tSim, q - vec2(e, 0.), 0.).r, r = textureLod(tSim, q + vec2(e, 0.), 0.).r;
    float d = textureLod(tSim, q - vec2(0., e), 0.).r, u = textureLod(tSim, q + vec2(0., e), 0.).r;
    return vec3(textureLod(tSim, q, 0.).r, (r - l) / m, (u - d) / m) * k;
  }
  vec3 agua(vec2 p){ return texture2D(tOnda, p / ${LADO_ONDA}.).xyz * agito + simula(p); }
  float alturaAgua(vec2 p){ return textureLod(tOnda, p / ${LADO_ONDA}., 0.).x * agito + simula(p).x; }

  float espumaDe(vec2 p){ vec2 q = (p - simR.xy) / simR.z + .5; if (q.x < .03 || q.y < .03 || q.x > .97 || q.y > .97) return 0.; return textureLod(tSim, q, 0.).b; }

  /* rede de luz que a água desenha em tudo que está embaixo dela */
  vec3 caustica(vec3 P){
    float d = max(-P.y, 0.);
    vec2 p = P.xz + sol.xz / sol.y * d, q = p / ${LADO_ONDA}.;
    float lod = mix(5., 0., smoothstep(.0, 1.1, d));
    vec2 o = vec2(.0011, .0007) * d;
    vec3 c = vec3(textureLod(tCaustica, q - o, lod).r, textureLod(tCaustica, q, lod).r, textureLod(tCaustica, q + o, lod).r);
    vec2 s = (p - simR.xy) / simR.z + .5;
    if (s.x > .02 && s.y > .02 && s.x < .98 && s.y < .98) {
      float e = 2.2 / float(textureSize(tSim, 0).x), h = textureLod(tSim, s, 0.).r;
      float l = textureLod(tSim, s + vec2(e, 0.), 0.).r + textureLod(tSim, s - vec2(e, 0.), 0.).r + textureLod(tSim, s + vec2(0., e), 0.).r + textureLod(tSim, s - vec2(0., e), 0.).r - 4. * h;
      c *= clamp(1. - l * min(d, 1.6) * .34 / (e * e * simR.z * simR.z), .35, 3.2);
    }
    return c;
  }
  float sombraDe(vec3 P){
    vec4 s = sombraM * vec4(P, 1.); vec2 q = s.xy * .5 + .5;
    if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
    return textureLod(tSombra, q, 2.2).r * .55 + textureLod(tSombra, q, 4.).r * .45;
  }

  /* a água come primeiro o vermelho: é isso que deixa a piscina azul */
  const vec3 ABS = vec3(.42, .05, .022), AZUL = vec3(.012, .30, .46);
  vec3 nevoa(vec3 c, float d){ return c * exp(-ABS * d * (1. + funda * vec3(.2, .9, .5))) + mix(AZUL, vec3(.004, .115, .30), funda) * (1. - exp(-vec3(.16, .115, .1) * d * (1. + funda * .5))); }

  /* este ponto da tela está com o olho dentro da água? (a linha d'água atravessa a tela no mergulho) */
  bool olhoDentro(vec3 P){
    vec3 d = normalize(P - cameraPosition); vec3 n = cameraPosition + d * (.16 / max(dot(d, olhoF), .2));
    if (n.y > .25) return false; if (n.y < -.25) return true;
    return n.y < alturaAgua(n.xz) * 1.6;
  }

  /* galpão da piscina: paredes azuis, telhado metálico e telhas translúcidas por onde entra a luz */
  vec3 galpao(vec3 P, vec3 d){
    float tt = (4.6 - P.y) / max(d.y, 1e-3); vec2 q = P.xz + d.xz * tt;
    float tz = (d.z < 0. ? (-17.5 - P.z) : (9. - P.z)) / d.z; vec3 w = P + d * tz;
    vec3 parede = mix(vec3(.62, .74, .84), vec3(.34, .47, .62), smoothstep(1.2, 1.3, w.y)) * (.75 + .12 * w.y);
    if (d.z < 0.) { /* azulejo branco e bandeirinhas, como na piscina da escola */
      vec2 az = abs(fract(w.xy / .42) - .5); float junta = smoothstep(.475, .49, max(az.x, az.y)) * exp(-tz * .06);
      parede = mix(mix(vec3(.90, .90, .87), vec3(.70, .69, .66), junta) * (.82 + .1 * w.y), parede, step(1.26, w.y));
      float vao = fract(w.x / 5.6) - .5, corda = 2.05 + 1.5 * vao * vao, bx = w.x / .4, u = abs(fract(bx) - .5) / .40, v = (corda - w.y) / .36, k = mod(floor(bx), 5.);
      vec3 pano = k < 1. ? vec3(.86, .20, .20) : k < 2. ? vec3(.98, .76, .08) : k < 3. ? vec3(.10, .55, .34) : k < 4. ? vec3(.04, .46, .82) : vec3(.96, .47, .10);
      parede = mix(parede, pano * .95, step(0., v) * step(v, .66 + .34 * u) * step(u, 1.)); parede = mix(parede, vec3(.95), step(abs(corda - w.y), .012)); }
    if (d.y < .001 || (tz > 0. && tz < tt)) return parede;
    float tel = .5 + .5 * sin(q.x * 26.); vec3 c = vec3(.2, .27, .33) * (.8 + .3 * tel);
    vec2 f = vec2(abs(fract(q.x / 5.2) - .5) * 5.2, abs(fract(q.y / 6.2 + .25) - .5) * 6.2);
    float luz = smoothstep(1.02, .86, f.x) * smoothstep(2.35, 2.1, f.y);
    c = mix(c, vec3(4.6, 4.9, 5.) * (.82 + .18 * tel), luz);
    float viga = smoothstep(.12, .07, abs(fract(q.x / 5.2) - .02) * 5.2) + smoothstep(.09, .05, abs(fract(q.y / 3.1) - .5) * 3.1);
    return mix(c, vec3(.1, .13, .16), clamp(viga, 0., 1.) * .85);
  }

  /* a mesma luz do telhado, borrada: para o brilho macio do plástico das boias */
  float claraboia(vec3 d){ vec2 q = d.xz / max(d.y, .08); vec2 f = vec2(abs(fract(q.x * .42 + .3) - .5), abs(fract(q.y * .36 + .25) - .5)); return smoothstep(.02, .3, d.y) * smoothstep(.30, .12, f.x) * smoothstep(.40, .24, f.y); }

  float rand(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
/* rejunte usa derivadas: só existe no fragmento */
export const COMUM = BASE + `
  float rejunte(vec2 p, float lado, float w){
    vec2 c = p / lado, a = fwidth(c) * .75 + .002, f = abs(fract(c) - .5), g = smoothstep(.5 - w - a, .5 - w + a, f);
    return mix(max(g.x, g.y), w * 3.4, clamp(max(a.x, a.y) * 2.4 - .25, 0., 1.));
  }
`;
