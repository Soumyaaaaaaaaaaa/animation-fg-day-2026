// ─────────────────────────────────────────────────────────────
//  Fresnel Rim Lighting Shader
//  Creates elegant edge glow for the main character
// ─────────────────────────────────────────────────────────────

export const fresnelVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    // View direction in view space
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const fresnelFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFresnelBias;
  uniform float uFresnelScale;
  uniform float uFresnelPower;
  uniform vec3  uGlowColor;
  uniform float uHeartbeatIntensity;
  uniform float uOpacity;
  uniform vec3  uBaseColor;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    // Fresnel term: 1 at grazing angles, 0 at face-on
    float fresnel = uFresnelBias + uFresnelScale
      * pow(1.0 - dot(vNormal, vViewDir), uFresnelPower);
    fresnel = clamp(fresnel, 0.0, 1.0);

    // Heartbeat pulse: gentle sine oscillation
    float heartbeat = sin(uTime * 1.25) * 0.5 + 0.5; // 0 → 1
    heartbeat = 0.75 + heartbeat * 0.25;              // 0.75 → 1.0

    // Soft secondary pulse (slower, deeper)
    float breathe = sin(uTime * 0.35) * 0.12 + 1.0;

    float intensity = fresnel * heartbeat * breathe * uHeartbeatIntensity;

    // Warm golden-white glow at rim, subtle base tint on body
    vec3 color = mix(uBaseColor, uGlowColor, intensity);

    gl_FragColor = vec4(color, uOpacity * (0.2 + intensity * 0.8));
  }
`;

/**
 * Default uniforms for the Fresnel material.
 * These values produce an elegant, non-artificial-looking glow.
 */
export const defaultFresnelUniforms = {
  uTime:               { value: 0 },
  uFresnelBias:        { value: 0.02 },
  uFresnelScale:       { value: 1.0 },
  uFresnelPower:       { value: 2.8 },
  uGlowColor:          { value: [0.96, 0.84, 0.54] },   // warm gold
  uHeartbeatIntensity: { value: 1.0 },
  uOpacity:            { value: 1.0 },
  uBaseColor:          { value: [0.08, 0.07, 0.09] },   // very dark silhouette
};
