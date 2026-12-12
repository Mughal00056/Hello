#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float position;
uniform float width;
uniform float angle;
uniform float intensity;
uniform vec4 sweepColor;
uniform float mixAmt;
vec2 acScreenNorm;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float rad = radians(angle);
  vec2 dir = vec2(cos(rad), sin(rad));
  float d = dot(uv - 0.5, dir) + 0.5;
  float band = 1.0 - smoothstep(0.0, width, abs(d - position));
  band = band * band;
  vec3 col = c + sweepColor.rgb * band * intensity * mixAmt;
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
