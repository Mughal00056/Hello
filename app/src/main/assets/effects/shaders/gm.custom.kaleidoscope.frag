#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float segments;
uniform float angle;
uniform float centerX;
uniform float centerY;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
const float PI = 3.14159265;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  float ar = acScreenSize.x / max(acScreenSize.y, 1.0);
  vec2 p = (uv - vec2(centerX, centerY)) * vec2(ar, 1.0);
  float r = length(p);
  float a = atan(p.y, p.x) + radians(angle);
  float seg = PI / max(segments, 2.0);
  a = mod(a, seg * 2.0);
  a = abs(a - seg);
  vec2 q = vec2(cos(a), sin(a)) * r;
  uv = q / vec2(ar, 1.0) + vec2(centerX, centerY);
  vec4 k = texture(inputImg, uv);
  acFragColor = mix(texture(inputImg, acScreenNorm), k, mixAmt);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
