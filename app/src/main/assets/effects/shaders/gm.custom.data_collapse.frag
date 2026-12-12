#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float rows;
uniform float shift;
uniform float chance;
uniform float dropouts;
uniform float speed;
uniform float mixAmt;
vec2 acScreenNorm;
float gmHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
void acEffectMain(){
  vec2 baseUv = acScreenNorm;
  vec4 origin = texture(inputImg, baseUv);
  float t = floor(acTime * speed);
  float row = floor(baseUv.y * rows);
  float r1 = gmHash(vec2(row, t));
  float r2 = gmHash(vec2(row * 3.7, t + 5.1));
  float acActive = step(1.0 - chance, r1);
  float dropped = step(1.0 - dropouts * chance, gmHash(vec2(row * 7.3, t + 11.0)));
  vec2 uv = baseUv;
  uv.x += (r2 - 0.5) * 2.0 * shift * acActive * mixAmt;
  float split = shift * 0.10 * acActive * mixAmt;
  vec4 sr = texture(inputImg, uv + vec2(split, 0.0));
  vec4 sg = texture(inputImg, uv);
  vec4 sb = texture(inputImg, uv - vec2(split, 0.0));
  float a = max(sg.a, 1e-4);
  vec3 broken = vec3(sr.r / max(sr.a, 1e-4), sg.g / max(sg.a, 1e-4), sb.b / max(sb.a, 1e-4));
  broken = mix(broken, broken * vec3(1.55, 0.62, 1.28), acActive * 0.72);
  broken *= 1.0 - dropped * 0.70;
  vec4 outSrc = vec4(clamp(broken, 0.0, 1.0) * a, a);
  acFragColor = mix(origin, outSrc, mixAmt);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
