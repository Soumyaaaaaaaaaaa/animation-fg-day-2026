import { Vector3, Color } from "three";

// ─────────────────────────────────────────────────────────────
//  Iris Shader (Procedural Biological -> Neural Transformation)
// ─────────────────────────────────────────────────────────────

export const irisVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const irisFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uTransformProgress; // 0 = Biological, 1 = Neural
  uniform float uPupilDilation; // 0 = normal, 1 = full infinite dilation
  uniform vec3 uColor1; // Inner color
  uniform vec3 uColor2; // Outer color
  uniform vec3 uNeuralColor; // Glowing neural color
  
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  // 2D Random
  float random (in vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
  }

  // 2D Noise based on Morgan McGuire @morgan3d
  float noise (in vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);

      // Four corners in 2D of a tile
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));

      // Smooth Interpolation
      vec2 u = f*f*(3.0-2.0*f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm (in vec2 st) {
      float value = 0.0;
      float amplitude = .5;
      for (int i = 0; i < 5; i++) {
          value += amplitude * noise(st);
          st *= 2.;
          amplitude *= .5;
      }
      return value;
  }

  void main() {
    // Center UV
    vec2 centeredUv = vUv - 0.5;
    float dist = length(centeredUv);
    
    // Pupil dilation effect (scales the UV space)
    float basePupilRadius = 0.15;
    float currentPupilRadius = mix(basePupilRadius, 1.5, uPupilDilation);
    
    if (dist < currentPupilRadius) {
       gl_FragColor = vec4(0.02, 0.01, 0.02, 1.0); // Deep black/purple pupil
       return;
    }

    // Polar coordinates
    float angle = atan(centeredUv.y, centeredUv.x);
    
    // BIOLOGICAL IRIS FIBERS
    vec2 polar = vec2(angle * 3.0, dist * 10.0);
    float f = fbm(polar + vec2(0.0, uTime * 0.02));
    
    // Radial fibers
    float fiber = noise(vec2(angle * 50.0, dist * 5.0));
    float fiber2 = noise(vec2(angle * 20.0, dist * 15.0));
    float biologicalPattern = mix(fiber, fiber2, 0.5) * f;
    
    // Biological Color Gradient
    float colorMix = smoothstep(currentPupilRadius, 0.5, dist);
    vec3 biologicalColor = mix(uColor1, uColor2, colorMix);
    biologicalColor += biologicalPattern * 0.4;
    
    // Shadow near the edge (limbus)
    biologicalColor *= smoothstep(0.5, 0.45, dist);

    // NEURAL TRANSFORMATION
    // Glowing veins/synapses that pulse
    vec2 neuralPolar = vec2(angle * 2.0, dist * 5.0 - uTime * 0.5);
    float neuralNoise = fbm(neuralPolar * 3.0);
    float synapsePulse = sin(dist * 20.0 - uTime * 3.0 + angle * 10.0) * 0.5 + 0.5;
    
    float neuralPattern = smoothstep(0.6, 0.9, neuralNoise) * synapsePulse;
    vec3 neuralGlow = uNeuralColor * neuralPattern * 3.0;
    
    // Mix based on transformation progress
    vec3 finalColor = mix(biologicalColor, biologicalColor * 0.2 + neuralGlow, uTransformProgress);
    
    // Vignette for depth
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = dot(vNormal, viewDir);
    finalColor *= pow(ndotv, 0.5);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const defaultIrisUniforms = {
  uTime: { value: 0 },
  uTransformProgress: { value: 0 },
  uPupilDilation: { value: 0 },
  uColor1: { value: new Color("#c8a060") }, // Warm amber/gold center
  uColor2: { value: new Color("#3b2f2f") }, // Deep brown edge
  uNeuralColor: { value: new Color("#5bb0ff") } // Glowing blue/cyan for neural
};

// ─────────────────────────────────────────────────────────────
//  Sclera Shader (Subsurface scattering, veins)
// ─────────────────────────────────────────────────────────────

export const scleraVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const scleraFragmentShader = /* glsl */ `
  uniform float uTime;
  
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  // Simple noise for veins
  float random (in vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
  }
  float noise (in vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f*f*(3.0-2.0*f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    // Sclera base color
    vec3 baseColor = vec3(0.92, 0.90, 0.91);
    
    // Veins
    float v = noise(vUv * 30.0);
    float v2 = noise(vUv * 50.0 + vec2(uTime * 0.01));
    float veins = smoothstep(0.65, 0.7, v * v2);
    vec3 veinColor = vec3(0.7, 0.2, 0.2);
    
    vec3 color = mix(baseColor, veinColor, veins * 0.5);

    // Basic lighting / Subsurface approximation
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = max(dot(vNormal, viewDir), 0.0);
    
    // Fresnel for edge darkening (simulating eye socket depth)
    float fresnel = pow(1.0 - ndotv, 2.0);
    color *= mix(1.0, 0.4, fresnel);

    gl_FragColor = vec4(color, 1.0);
  }
`;

// ─────────────────────────────────────────────────────────────
//  Cornea Shader (Refraction, Specular, Tear Film)
// ─────────────────────────────────────────────────────────────

export const corneaVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const corneaFragmentShader = /* glsl */ `
  uniform vec3 uLightPos;
  uniform float uTime;
  
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    vec3 normal = normalize(vNormal);
    
    // Specular highlight (fake reflection)
    vec3 lightDir = normalize(uLightPos - vWorldPosition);
    vec3 halfVector = normalize(lightDir + viewDir);
    float specular = max(0.0, dot(normal, halfVector));
    specular = pow(specular, 256.0) * 1.5;
    
    // Fresnel for edge reflection (tear film)
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    
    // Combine
    vec3 color = vec3(1.0) * specular + vec3(1.0) * fresnel * 0.4;
    
    // Add micro-noise for tear film moisture
    float moisture = fract(sin(dot(vWorldPosition.xy, vec2(12.9898,78.233))) * 43758.5453123);
    color += vec3(0.05) * moisture * fresnel;

    gl_FragColor = vec4(color, clamp(specular + fresnel * 0.5, 0.0, 1.0));
  }
`;

export const defaultCorneaUniforms = {
  uLightPos: { value: new Vector3(5, 5, 5) },
  uTime: { value: 0 },
};
