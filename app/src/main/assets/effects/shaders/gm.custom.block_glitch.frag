#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float rows;
uniform float amount;
uniform float chance;
uniform float speed;
uniform float tint;
vec2 acScreenNorm;
float gmHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
void acEffectMain(){
  vec2 uv = acScreenNorm;
  float t = floor(acTime * speed);
  float row = floor(uv.y * rows);
  float r1 = gmHash(vec2(row, t));
  float r2 = gmHash(vec2(row * 3.7, t + 5.1));
  float acActive = step(1.0 - chance, r1);
  uv.x += (r2 - 0.5) * 2.0 * amount * acActive;
  vec4 src = texture(inputImg, uv);
  float a = src.a;
  vec3 c = src.rgb / max(a, 1e-4);
  c = mix(c, c * vec3(1.4, 0.8, 1.2), acActive * tint);
  acFragColor = vec4(clamp(c, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
