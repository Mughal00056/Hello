#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float falloff;
uniform float mixAmt;
vec2 acScreenNorm;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec2 dir = uv - 0.5;
  float r = length(dir) * falloff;
  vec2 o = dir * r * amount * mixAmt;
  vec4 src = texture(inputImg, uv);
  float a = src.a;
  float cr = texture(inputImg, uv + o).r;
  float cg = src.g;
  float cb = texture(inputImg, uv - o).b;
  acFragColor = vec4(cr, cg, cb, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
