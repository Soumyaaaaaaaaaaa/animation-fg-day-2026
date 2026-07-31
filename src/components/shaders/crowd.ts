// ─────────────────────────────────────────────────────────────
//  Crowd Figure Shader
//  Animated instanced crowd with breathing and wind
// ─────────────────────────────────────────────────────────────

export const crowdVertexShader = /* glsl */ `
  attribute float aAnimOffset;
  attribute float aWindPhase;

  uniform float uTime;
  uniform float uWindStrength;

  varying float vBreathHeight;
  varying float vDepth;
  varying vec3  vNormal;

  void main() {
    // Breathing: subtle Y oscillation per instance
    float breathe = sin(uTime * 0.9 + aAnimOffset) * 0.012;

    // Wind sway: gentle X lean, more at top
    float windSway = sin(uTime * 0.55 + aWindPhase) * uWindStrength;
    float heightFactor = clamp(position.y / 1.75, 0.0, 1.0);
    float sway = windSway * heightFactor;

    // Apply animation to vertex
    vec3 pos = position;
    pos.y *= (1.0 + breathe);
    pos.x += sway;

    vBreathHeight = clamp(pos.y / 1.75, 0.0, 1.0);
    vNormal = normalize(normalMatrix * normal);

    vec4 mvPos = modelViewMatrix * (instanceMatrix * vec4(pos, 1.0));
    vDepth = -mvPos.z; // depth for atmospheric fade

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const crowdFragmentShader = /* glsl */ `
  uniform vec3  uBaseColor;
  uniform vec3  uRimColor;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec3  uFogColor;

  varying float vBreathHeight;
  varying float vDepth;
  varying vec3  vNormal;

  void main() {
    // Vertical gradient: darker at feet, slightly lighter at shoulders
    float heightGrad = smoothstep(0.0, 1.0, vBreathHeight);
    vec3 baseColor = mix(uBaseColor * 0.6, uBaseColor, heightGrad);

    // Subtle rim from ambient scene light
    float rimFactor = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    vec3 color = baseColor + uRimColor * rimFactor * 0.06;

    // Atmospheric depth fade into fog
    float fogFactor = smoothstep(uFogNear, uFogFar, vDepth);
    color = mix(color, uFogColor, fogFactor);

    // Opacity also fades with depth for soft disappearance
    float opacity = 1.0 - smoothstep(uFogNear * 0.5, uFogFar, vDepth);

    gl_FragColor = vec4(color, opacity);
  }
`;

export const defaultCrowdUniforms = {
  uTime:         { value: 0 },
  uWindStrength: { value: 0.04 },
  uBaseColor:    { value: [0.10, 0.10, 0.18] },
  uRimColor:     { value: [0.40, 0.50, 0.70] },
  uFogNear:      { value: 15 },
  uFogFar:       { value: 50 },
  uFogColor:     { value: [0.04, 0.04, 0.08] },
};
