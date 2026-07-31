// ─────────────────────────────────────────────────────────────
//  Earth Shaders — Atmospheric scattering, clouds, oceans
// ─────────────────────────────────────────────────────────────

// ── Atmosphere Scattering Shader ──────────────────────────────

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uAtmColor;
  uniform vec3 uSunsetColor;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Fresnel-based atmosphere glow
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 4.0);

    // Sun-side glow (Rayleigh approximation)
    float sunDot = max(dot(vNormal, uSunDir), 0.0);
    float rayleigh = pow(sunDot, 2.0) * 0.5;

    // Sunset color at the terminator
    float terminator = pow(1.0 - abs(dot(vNormal, uSunDir)), 8.0);

    vec3 color = uAtmColor * (fresnel + rayleigh);
    color += uSunsetColor * terminator * 0.3;
    color *= uIntensity;

    float alpha = fresnel * 0.8;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const defaultAtmosphereUniforms = {
  uSunDir: { value: [1.0, 0.3, 0.5] },
  uAtmColor: { value: [0.4, 0.6, 1.0] },
  uSunsetColor: { value: [1.0, 0.4, 0.2] },
  uIntensity: { value: 1.5 },
};

// ── Earth Surface Shader ──────────────────────────────────────

export const earthSurfaceVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const earthSurfaceFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uOceanColor;
  uniform vec3 uLandColor;
  uniform vec3 uIceColor;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  // Simple noise for continents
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
    // Generate procedural continents
    vec2 sphereUv = vUv * vec2(4.0, 2.0);
    float land = fbm(sphereUv * 3.0 + vec2(1.7, 3.2));
    float landMask = smoothstep(0.45, 0.55, land);

    // Ice caps at poles
    float latitude = abs(vWorldNormal.y);
    float iceMask = smoothstep(0.75, 0.85, latitude);

    // Base color
    vec3 color = mix(uOceanColor, uLandColor, landMask);
    color = mix(color, uIceColor, iceMask);

    // Ocean specular
    float specular = pow(max(dot(reflect(-uSunDir, vNormal), vViewDir), 0.0), 64.0);
    color += vec3(1.0) * specular * (1.0 - landMask) * 0.5;

    // Diffuse lighting
    float diffuse = max(dot(vNormal, uSunDir), 0.0);
    float ambient = 0.08;
    color *= (ambient + diffuse * 0.92);

    // Night side city lights (subtle orange dots)
    float nightMask = smoothstep(0.05, -0.1, dot(vNormal, uSunDir));
    float cityNoise = noise(sphereUv * 30.0);
    float cities = smoothstep(0.7, 0.75, cityNoise) * landMask * nightMask;
    color += vec3(1.0, 0.7, 0.3) * cities * 0.4;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const defaultEarthSurfaceUniforms = {
  uTime: { value: 0 },
  uSunDir: { value: [1.0, 0.3, 0.5] },
  uOceanColor: { value: [0.05, 0.15, 0.4] },
  uLandColor: { value: [0.15, 0.35, 0.12] },
  uIceColor: { value: [0.85, 0.9, 0.95] },
};

// ── Cloud Layer Shader ────────────────────────────────────────

export const cloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cloudFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vNormal;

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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv * vec2(4.0, 2.0);
    uv.x += uTime * 0.005; // slow cloud drift

    float clouds = fbm(uv * 4.0);
    clouds = smoothstep(0.4, 0.7, clouds);

    // Lighting
    float diffuse = max(dot(vNormal, uSunDir), 0.0);
    vec3 color = vec3(1.0) * (0.6 + diffuse * 0.4);

    gl_FragColor = vec4(color, clouds * 0.6);
  }
`;

export const defaultCloudUniforms = {
  uTime: { value: 0 },
  uSunDir: { value: [1.0, 0.3, 0.5] },
};
