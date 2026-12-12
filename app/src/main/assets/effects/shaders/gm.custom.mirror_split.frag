#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int mode;
uniform float seam;
uniform float feather;
uniform float mixAmt;
vec2 acScreenNorm;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec2 m = uv;
  if (mode <= 0)      m.x = mix(uv.x, seam - abs(uv.x - seam), step(seam, uv.x));
  else if (mode <= 1) m.x = mix(seam + abs(uv.x - seam), uv.x, step(seam, uv.x));
  else if (mode <= 2) m.y = mix(uv.y, seam - abs(uv.y - seam), step(seam, uv.y));
  else                m.y = mix(seam + abs(uv.y - seam), uv.y, step(seam, uv.y));
  vec4 a = texture(inputImg, uv);
  vec4 b = texture(inputImg, m);
  float edge = smoothstep(0.0, feather + 1e-5, abs((mode <= 1 ? uv.x : uv.y) - seam));
  acFragColor = mix(a, b, edge * mixAmt);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
