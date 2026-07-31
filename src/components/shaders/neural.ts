// ─────────────────────────────────────────────────────────────
//  Neural Shaders — Neuron body, impulse propagation, fog
// ─────────────────────────────────────────────────────────────

// ── Neuron Soma / Dendrite Emissive Material ──────────────────

export const neuronVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPulsePhase;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vPulse;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Organic breathing — subtle vertex displacement
    float breathe = sin(uTime * 0.4 + position.y * 2.0) * 0.02;
    vec3 pos = position + normal * breathe;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDir = normalize(-mvPos.xyz);

    // Pulse intensity based on distance from soma center
    float dist = length(position);
    vPulse = sin(uTime * 2.0 - dist * 3.0 + uPulsePhase) * 0.5 + 0.5;

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const neuronFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  uniform float uEmissiveIntensity;
  uniform float uSyncProgress; // 0 = random, 1 = synchronized beating

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vPulse;

  void main() {
    // Fresnel rim glow
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.0);

    // Core subsurface glow
    float core = 0.3 + vPulse * 0.7;

    // Emissive color blending
    vec3 color = mix(uCoreColor, uGlowColor, fresnel * 0.8);
    color += uGlowColor * core * uEmissiveIntensity * 0.5;
    color += vec3(0.3, 0.6, 1.0) * fresnel * 0.8;

    // Overall alpha with fresnel-based transparency
    float alpha = 0.4 + fresnel * 0.6 + core * 0.2;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

export const defaultNeuronUniforms = {
  uTime: { value: 0 },
  uPulsePhase: { value: 0 },
  uCoreColor: { value: [0.1, 0.2, 0.5] },
  uGlowColor: { value: [0.2, 0.5, 1.0] },
  uEmissiveIntensity: { value: 1.5 },
  uSyncProgress: { value: 0 },
};

// ── Impulse Shader (travelling light along dendrites) ─────────

export const impulseVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;
  attribute float aBranchId;

  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec3 pos = position;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

    // Point size with distance attenuation
    gl_PointSize = uSize * (200.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    // Travelling pulse alpha
    float travel = fract(uTime * aSpeed + aOffset);
    vGlow = smoothstep(0.0, 0.1, travel) * smoothstep(0.4, 0.1, travel);
    vAlpha = vGlow * 0.9;
  }
`;

export const impulseFragmentShader = /* glsl */ `
  uniform vec3 uColor;

  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing sphere
    float softness = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = softness * softness;

    vec3 color = uColor * (1.0 + vGlow * 2.0);
    float alpha = glow * vAlpha;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const defaultImpulseUniforms = {
  uTime: { value: 0 },
  uSize: { value: 3.0 },
  uColor: { value: [0.4, 0.7, 1.0] },
};

// ── Volumetric Fog Shader ─────────────────────────────────────

export const fogVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const fogFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFogColor;
  uniform float uDensity;

  varying vec2 vUv;
  varying float vDepth;

  // Simple 2D noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p *= 2.0;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    uv.x += uTime * 0.02;
    uv.y += uTime * 0.01;

    float f = fbm(uv * 3.0);
    float fog = f * uDensity;

    // Depth-based fade
    float depthFade = smoothstep(5.0, 30.0, vDepth);

    vec3 color = uFogColor;
    float alpha = fog * depthFade * 0.3;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const defaultFogUniforms = {
  uTime: { value: 0 },
  uFogColor: { value: [0.04, 0.08, 0.16] },
  uDensity: { value: 0.8 },
};
