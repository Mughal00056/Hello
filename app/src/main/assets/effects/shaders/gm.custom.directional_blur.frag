#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float angle;
uniform float amount;
uniform float mixAmt;
vec2 acScreenNorm;
const int TAPS = 12;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  float rad = radians(angle);
  vec2 dir = vec2(cos(rad), sin(rad));
  vec4 sum = vec4(0.0);
  for (int i = 0; i < TAPS; i++){
    float t = (float(i) / float(TAPS - 1) - 0.5) * amount * mixAmt;
    sum += texture(inputImg, uv + dir * t);
  }
  acFragColor = sum / float(TAPS);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
