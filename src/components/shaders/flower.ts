// ─────────────────────────────────────────────────────────────
//  Flower Shaders — Petal bloom, warm sunlight, pollen
// ─────────────────────────────────────────────────────────────

// ── Petal Bloom — Vertex displacement for organic unfurling ───

export const petalVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBloomProgress;  // 0 = closed bud, 1 = fully open
  uniform float uWindStrength;
  uniform float uPetalIndex;     // which petal (0-15)
  uniform float uLayerIndex;     // which layer (0=inner, 1=mid, 2=outer)

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vEdgeFade;

  void main() {
    vUv = uv;

    // Bloom: rotate petal outward based on progress
    float bloomAngle = uBloomProgress * 1.3 + uLayerIndex * 0.3;
    float stagger = uPetalIndex * 0.08; // each petal blooms slightly later
    float effectiveBloom = clamp(uBloomProgress - stagger, 0.0, 1.0);
    float angle = effectiveBloom * bloomAngle;

    // Rotate around local X axis (unfurl outward)
    float c = cos(angle);
    float s = sin(angle);
    vec3 pos = position;
    float y = pos.y * c - pos.z * s;
    float z = pos.y * s + pos.z * c;
    pos.y = y;
    pos.z = z;

    // Wind displacement
    float wind = sin(uTime * 1.5 + uPetalIndex * 0.7) * uWindStrength;
    pos.x += wind * 0.03 * pos.y;
    pos.z += wind * 0.02 * pos.y;

    // Slight curl at petal tips
    float tipCurl = smoothstep(0.5, 1.0, vUv.y) * 0.1 * effectiveBloom;
    pos.z -= tipCurl;

    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDir = normalize(-mvPos.xyz);

    // Edge fade for translucent petal edges
    vEdgeFade = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const petalFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uTipColor;
  uniform vec3 uVeinColor;
  uniform float uTranslucency;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vEdgeFade;

  void main() {
    // Color gradient: base to tip
    vec3 color = mix(uBaseColor, uTipColor, vUv.y);

    // Petal veins
    float vein = sin(vUv.x * 30.0) * sin(vUv.y * 5.0 + 1.0);
    vein = smoothstep(0.6, 0.8, vein * 0.5 + 0.5) * 0.2;
    color = mix(color, uVeinColor, vein);

    // Subsurface scattering (backlit petals glow warm)
    float sss = pow(max(dot(-vNormal, vViewDir), 0.0), 2.0) * uTranslucency;
    color += vec3(1.0, 0.6, 0.4) * sss * 0.3;

    // Fresnel rim
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.0);
    color += vec3(1.0, 0.8, 0.9) * fresnel * 0.2;

    // Alpha: translucent with edge fade
    float alpha = 0.75 + fresnel * 0.15;
    alpha *= vEdgeFade;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const defaultPetalUniforms = {
  uTime: { value: 0 },
  uBloomProgress: { value: 0 },
  uWindStrength: { value: 0.5 },
  uPetalIndex: { value: 0 },
  uLayerIndex: { value: 0 },
  uBaseColor: { value: [0.95, 0.6, 0.7] },
  uTipColor: { value: [1.0, 0.85, 0.9] },
  uVeinColor: { value: [0.85, 0.45, 0.55] },
  uTranslucency: { value: 0.6 },
};

// ── Pollen Particle Shader ────────────────────────────────────

export const pollenVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;
  attribute float aScale;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Gentle float
    pos.y += sin(uTime * aSpeed * 0.3 + aOffset) * 0.5;
    pos.x += cos(uTime * aSpeed * 0.2 + aOffset * 1.5) * 0.3;
    pos.z += sin(uTime * aSpeed * 0.15 + aOffset * 0.7) * 0.2;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * aScale * (150.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    // Fade by depth
    vAlpha = clamp(1.0 + mvPos.z / 20.0, 0.0, 1.0) * 0.6;
  }
`;

export const pollenFragmentShader = /* glsl */ `
  uniform vec3 uColor;

  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = (0.5 - d) * 2.0;
    glow = pow(glow, 1.5);

    gl_FragColor = vec4(uColor, glow * vAlpha);
  }
`;

export const defaultPollenUniforms = {
  uTime: { value: 0 },
  uSize: { value: 4.0 },
  uColor: { value: [1.0, 0.87, 0.53] },
};
