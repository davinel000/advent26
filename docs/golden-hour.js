// Paste this function into a Hydra sketch, or call installGoldenHour() from the page.
function installGoldenHour() {
  setFunction({
    name: 'goldenSky',
    type: 'src',
    inputs: [
      {name:'seed', type:'float', default:0},
      {name:'drift', type:'float', default:0.035},
      {name:'warp', type:'float', default:0.09},
      {name:'horizon', type:'float', default:0.24}
    ],
    glsl: `
      vec2 uv = _st;
      float t = time * drift + seed;
      // Three scales: large air masses, cloud streaks, fine texture.
      float n1 = _noise(vec3(uv * vec2(2.2, 4.5), t));
      float n2 = _noise(vec3(uv * vec2(5.5, 15.0) + n1 * 0.6, t * 0.8));
      float n3 = _noise(vec3(uv * vec2(22.0, 48.0), t * 0.5));
      float y = uv.y + warp * (n1 + 0.35 * n2);
      vec3 night = vec3(0.025, 0.035, 0.065);
      vec3 amber = vec3(1.0, 0.37, 0.075);
      vec3 peach = vec3(0.99, 0.65, 0.43);
      vec3 slate = vec3(0.32, 0.43, 0.54);
      // A narrow warm horizon, fading into cool twilight.
      vec3 sky = mix(amber, peach, smoothstep(horizon, horizon + 0.22, y));
      sky = mix(sky, slate, smoothstep(horizon + 0.10, 0.94, y));
      float cloud = smoothstep(-0.02, 0.47, n2 + n1 * 0.45);
      vec3 shade = mix(vec3(0.72, 0.29, 0.20), vec3(0.15, 0.20, 0.31),
                       smoothstep(horizon + 0.06, 0.85, y));
      sky = mix(sky, shade, cloud * 0.62);
      sky += n3 * 0.022;
      // Keep the horizon almost flat, with a quiet dark foreground.
      float line = horizon + 0.003 * n1;
      return vec4(clamp(mix(night, sky, smoothstep(line - 0.012, line + 0.016, uv.y)), 0.0, 1.0), 1.0);
    `
  });
}
