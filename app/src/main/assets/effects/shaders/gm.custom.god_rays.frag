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
uniform float intensity;
uniform float decay;
uniform vec4 rayColor;
uniform float mixAmt;
vec2 acScreenNorm;
const int TAPS = 24;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  vec2 light = vec2(centerX, centerY);
  vec2 delta = (uv - light) / float(TAPS);
  vec2 p = uv;
  float w = 1.0;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < TAPS; i++){
    p -= delta;
    vec4 s = texture(inputImg, p);
    acc += (s.rgb / max(s.a, 1e-4)) * w;
    w *= decay;
  }
  acc /= float(TAPS);
  vec3 col = c + acc * rayColor.rgb * intensity * mixAmt;
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
