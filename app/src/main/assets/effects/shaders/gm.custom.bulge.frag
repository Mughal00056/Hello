#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float centerX;
uniform float centerY;
uniform float radius;
uniform float amount;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  float ar = acScreenSize.x / max(acScreenSize.y, 1.0);
  vec2 p = (uv - vec2(centerX, centerY)) * vec2(ar, 1.0);
  float r = length(p);
  float t = clamp(r / max(radius, 1e-4), 0.0, 1.0);
  float f = 1.0 - amount * (1.0 - t * t) * mixAmt;
  vec2 q = p * f;
  uv = q / vec2(ar, 1.0) + vec2(centerX, centerY);
  acFragColor = texture(inputImg, uv);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
