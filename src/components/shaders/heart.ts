// ─────────────────────────────────────────────────────────────
//  Heart Shaders — Translucent living light, heartbeat waves
// ─────────────────────────────────────────────────────────────

// ── Heart Body — Translucent SSS + Emissive Glow ──────────────

export const heartVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBeatPhase;
  uniform float uBeatIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vFresnel;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Heartbeat scale pulse
    float beat = sin(uBeatPhase) * 0.5 + 0.5;
    beat = pow(beat, 4.0); // sharp pulse
    float scale = 1.0 + beat * uBeatIntensity * 0.08;

    vec3 pos = position * scale;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    vFresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.5);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const heartFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uBeatPhase;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  uniform vec3 uRimColor;
  uniform float uTranslucency;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vFresnel;

  void main() {
    // Heartbeat pulse
    float beat = sin(uBeatPhase) * 0.5 + 0.5;
    beat = pow(beat, 4.0);

    // Subsurface scattering approximation
    float sss = pow(max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 1.5);
    sss = sss * uTranslucency;

    // Core glow intensifies on beat
    float coreGlow = 0.4 + beat * 0.6;

    // Combine colors
    vec3 core = uCoreColor * coreGlow;
    vec3 rim = uRimColor * vFresnel * 1.5;
    vec3 subsurface = uGlowColor * sss * 0.6;

    vec3 color = core + rim + subsurface;

    // Soft internal veins
    float veins = sin(vUv.y * 20.0 + uTime * 0.5) * sin(vUv.x * 15.0 - uTime * 0.3);
    veins = smoothstep(0.3, 0.5, veins * 0.5 + 0.5) * 0.15;
    color += uGlowColor * veins;

    // Alpha: translucent body with stronger rim
    float alpha = 0.5 + vFresnel * 0.4 + beat * 0.1;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

export const defaultHeartUniforms = {
  uTime: { value: 0 },
  uBeatPhase: { value: 0 },
  uBeatIntensity: { value: 1.0 },
  uCoreColor: { value: [0.8, 0.15, 0.25] },
  uGlowColor: { value: [1.0, 0.3, 0.5] },
  uRimColor: { value: [1.0, 0.6, 0.7] },
  uTranslucency: { value: 0.7 },
};

// ── Heartbeat Wave — Expanding ring of light ──────────────────

export const waveVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uRadius;
  uniform float uThickness;

  varying float vAlpha;

  void main() {
    vec3 pos = position;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // Alpha fades as wave expands
    vAlpha = 1.0 - smoothstep(0.0, uRadius, length(pos.xz));
  }
`;

export const waveFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(uColor, vAlpha * uOpacity);
  }
`;

export const defaultWaveUniforms = {
  uTime: { value: 0 },
  uRadius: { value: 1.0 },
  uThickness: { value: 0.1 },
  uColor: { value: [1.0, 0.4, 0.6] },
  uOpacity: { value: 0.6 },
};
