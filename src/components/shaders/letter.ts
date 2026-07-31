// ─────────────────────────────────────────────────────────────
//  Letter Shaders — Paper material, handwriting reveal
// ─────────────────────────────────────────────────────────────

// ── Paper Material ────────────────────────────────────────────

export const paperVertexShader = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Subtle paper breathing
    vec3 pos = position;
    pos.z += sin(uTime * 0.3 + position.x * 2.0) * 0.003;
    pos.z += cos(uTime * 0.2 + position.y * 3.0) * 0.002;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const paperFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPaperColor;
  uniform vec3 uLightDir;
  uniform float uGrainIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 color = uPaperColor;

    // Paper grain texture
    float grain = hash(vUv * 500.0 + uTime * 0.01);
    color += (grain - 0.5) * uGrainIntensity;

    // Subtle fiber lines
    float fiber = sin(vUv.x * 200.0) * sin(vUv.y * 150.0);
    fiber = smoothstep(0.7, 0.8, fiber * 0.5 + 0.5) * 0.03;
    color -= fiber;

    // Soft lighting
    float diffuse = max(dot(vNormal, uLightDir), 0.0);
    float ambient = 0.6;
    color *= (ambient + diffuse * 0.4);

    // Subtle warm edge vignette
    vec2 centered = vUv - 0.5;
    float vignette = 1.0 - dot(centered, centered) * 0.5;
    color *= vignette;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const defaultPaperUniforms = {
  uTime: { value: 0 },
  uPaperColor: { value: [0.95, 0.92, 0.87] },
  uLightDir: { value: [0.3, 0.8, 0.5] },
  uGrainIntensity: { value: 0.04 },
};

// ── Ambient Particle Shader (soft floating particles) ─────────

export const ambientParticleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * aSpeed * 0.2 + aOffset) * 0.4;
    pos.x += cos(uTime * aSpeed * 0.15 + aOffset * 1.3) * 0.3;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (100.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = 0.2 + sin(uTime * aSpeed + aOffset) * 0.1;
  }
`;

export const ambientParticleFragmentShader = /* glsl */ `
  uniform vec3 uColor;

  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = (0.5 - d) * 2.0;
    glow = glow * glow;

    gl_FragColor = vec4(uColor, glow * vAlpha);
  }
`;

export const defaultAmbientParticleUniforms = {
  uTime: { value: 0 },
  uSize: { value: 3.0 },
  uColor: { value: [0.9, 0.85, 0.75] },
};
