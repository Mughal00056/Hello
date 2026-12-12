#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform float scale;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  float ar = acScreenSize.x / max(acScreenSize.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(ar, 1.0) * scale;
  float r2 = dot(p, p);
  p *= (1.0 + strength * r2 * mixAmt);
  uv = p / vec2(ar, 1.0) + 0.5;
  acFragColor = texture(inputImg, uv);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
