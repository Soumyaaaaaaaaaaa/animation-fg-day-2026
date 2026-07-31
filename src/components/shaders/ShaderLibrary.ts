// ─────────────────────────────────────────────────────────────
//  Shader Library — Central export of all GLSL shaders
// ─────────────────────────────────────────────────────────────

export {
  fresnelVertexShader,
  fresnelFragmentShader,
  defaultFresnelUniforms,
} from "./fresnel";

export {
  crowdVertexShader,
  crowdFragmentShader,
  defaultCrowdUniforms,
} from "./crowd";

export {
  neuronVertexShader,
  neuronFragmentShader,
  defaultNeuronUniforms,
  impulseVertexShader,
  impulseFragmentShader,
  defaultImpulseUniforms,
  fogVertexShader,
  fogFragmentShader,
  defaultFogUniforms,
} from "./neural";

export {
  heartVertexShader,
  heartFragmentShader,
  defaultHeartUniforms,
  waveVertexShader,
  waveFragmentShader,
  defaultWaveUniforms,
} from "./heart";

export {
  petalVertexShader,
  petalFragmentShader,
  defaultPetalUniforms,
  pollenVertexShader,
  pollenFragmentShader,
  defaultPollenUniforms,
} from "./flower";

export {
  atmosphereVertexShader,
  atmosphereFragmentShader,
  defaultAtmosphereUniforms,
  earthSurfaceVertexShader,
  earthSurfaceFragmentShader,
  defaultEarthSurfaceUniforms,
  cloudVertexShader,
  cloudFragmentShader,
  defaultCloudUniforms,
} from "./earth";

export {
  starfieldVertexShader,
  starfieldFragmentShader,
  defaultStarfieldUniforms,
  nebulaVertexShader,
  nebulaFragmentShader,
  defaultNebulaUniforms,
  galaxyVertexShader,
  galaxyFragmentShader,
  defaultGalaxyUniforms,
} from "./space";

export {
  paperVertexShader,
  paperFragmentShader,
  defaultPaperUniforms,
  ambientParticleVertexShader,
  ambientParticleFragmentShader,
  defaultAmbientParticleUniforms,
} from "./letter";

// ── Dust Particle Shader ───────────────────────────────────────

export const dustVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;

  varying float vAlpha;

  void main() {
    // Gentle float animation per particle
    vec3 pos = position;
    pos.y += sin(uTime * aSpeed + aOffset) * 0.3;
    pos.x += cos(uTime * aSpeed * 0.7 + aOffset) * 0.15;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (300.0 / -mvPos.z);
    gl_Position  = projectionMatrix * mvPos;

    // Fade by depth
    vAlpha = clamp(1.0 + mvPos.z / 40.0, 0.0, 1.0);
  }
`;

export const dustFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    // Circular soft particle
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = (0.5 - d) * 2.0 * vAlpha * 0.35;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

// ── Vignette / Color Grade Post Shader ────────────────────────
// Used as overlay canvas — not a post-processing pass directly
export const vignetteFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uIntensity;
  uniform float uOffset;

  varying vec2 vUv;

  void main() {
    vec4 color = texture2D(tDiffuse, vUv);

    // Vignette
    vec2 uv = vUv * (1.0 - vUv);
    float vignette = uv.x * uv.y * 15.0;
    vignette = pow(vignette, uIntensity);
    vignette = clamp(vignette, 0.0, 1.0);

    // Cold color grade shift on crowd
    vec3 graded = color.rgb;
    graded.b *= 1.08;  // slight blue push
    graded.r *= 0.95;  // reduce red for cool tone

    gl_FragColor = vec4(graded * vignette, color.a);
  }
`;
