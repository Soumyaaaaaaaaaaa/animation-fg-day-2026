// ─────────────────────────────────────────────────────────────
//  Space Shaders — Starfield, nebula, galaxy spiral
// ─────────────────────────────────────────────────────────────

// ── Starfield — Instanced points with twinkle ─────────────────

export const starfieldVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aBrightness;
  attribute float aTwinkleSpeed;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 pos = position;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

    // Twinkle
    float twinkle = sin(uTime * aTwinkleSpeed + aOffset * 6.28) * 0.3 + 0.7;

    gl_PointSize = uSize * aBrightness * twinkle * (300.0 / -mvPos.z);
    gl_PointSize = max(gl_PointSize, 0.5);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = aBrightness * twinkle;
    vColor = aColor;
  }
`;

export const starfieldFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Sharp core with soft halo
    float core = smoothstep(0.5, 0.0, d);
    float halo = smoothstep(0.5, 0.1, d) * 0.3;

    float brightness = core + halo;
    gl_FragColor = vec4(vColor * brightness, brightness * vAlpha);
  }
`;

export const defaultStarfieldUniforms = {
  uTime: { value: 0 },
  uSize: { value: 2.0 },
};

// ── Nebula — Volumetric cloud planes ──────────────────────────

export const nebulaVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const nebulaFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uDensity;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    uv += uTime * 0.005;

    float n1 = fbm(uv * 3.0);
    float n2 = fbm(uv * 5.0 + vec2(3.7, 1.2));

    float density = n1 * n2 * uDensity;
    density = smoothstep(0.1, 0.6, density);

    // Color mix based on noise
    vec3 color = mix(uColor1, uColor2, n1);

    // Edge fade (circular)
    vec2 centered = vUv - 0.5;
    float edgeFade = 1.0 - smoothstep(0.3, 0.5, length(centered));

    float alpha = density * edgeFade * uOpacity;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const defaultNebulaUniforms = {
  uTime: { value: 0 },
  uColor1: { value: [0.6, 0.2, 0.5] },
  uColor2: { value: [0.2, 0.3, 0.7] },
  uDensity: { value: 1.0 },
  uOpacity: { value: 0.4 },
};

// ── Galaxy Spiral — Point cloud with spiral arms ──────────────

export const galaxyVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uRotationSpeed;

  attribute float aAngle;
  attribute float aRadius;
  attribute float aBrightness;
  attribute float aArm;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    // Spiral arm position
    float angle = aAngle + uTime * uRotationSpeed + aArm * 1.047; // 60 degree arm separation
    float r = aRadius;

    // Logarithmic spiral
    float spiralAngle = angle + log(r + 0.1) * 2.0;

    vec3 pos = vec3(
      cos(spiralAngle) * r,
      (fract(sin(aAngle * 43758.5453) * 2.0) - 1.0) * 0.1 * r, // slight y spread
      sin(spiralAngle) * r
    );

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * aBrightness * (200.0 / -mvPos.z);
    gl_PointSize = max(gl_PointSize, 0.5);
    gl_Position = projectionMatrix * mvPos;

    // Color: warm core, blue arms
    float coreProximity = 1.0 - smoothstep(0.0, 0.5, r);
    vColor = mix(vec3(0.5, 0.6, 1.0), vec3(1.0, 0.85, 0.5), coreProximity);
    vAlpha = aBrightness * (0.5 + coreProximity * 0.5);
  }
`;

export const galaxyFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export const defaultGalaxyUniforms = {
  uTime: { value: 0 },
  uSize: { value: 2.0 },
  uRotationSpeed: { value: 0.02 },
};
