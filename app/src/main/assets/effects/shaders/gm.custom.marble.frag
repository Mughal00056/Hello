#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float veins;
uniform float amount;
uniform vec4 colorA;
uniform vec4 colorB;
uniform float mixAmt;
vec2 acScreenNorm;
float gmHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float gmNoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(gmHash(i), gmHash(i + vec2(1.0, 0.0)), u.x),
             mix(gmHash(i + vec2(0.0, 1.0)), gmHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float gmFbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++){ s += a * gmNoise(p); p *= 2.03; a *= 0.5; }
  return s;
}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float n = gmFbm(uv * scale);
  float m = 0.5 + 0.5 * sin((uv.x + n * 1.6) * veins * 3.14159);
  vec3 marble = mix(colorA.rgb, colorB.rgb, m);
  vec3 col = mix(c, marble, amount * mixAmt);
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
