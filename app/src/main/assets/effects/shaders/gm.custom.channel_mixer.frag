#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float rR;
uniform float rG;
uniform float rB;
uniform float gR;
uniform float gG;
uniform float gB;
uniform float bR;
uniform float bG;
uniform float bB;
uniform float mixAmt;
vec2 acScreenNorm;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  vec3 g;
  g.r = c.r * rR + c.g * rG + c.b * rB;
  g.g = c.r * gR + c.g * gG + c.b * gB;
  g.b = c.r * bR + c.g * bG + c.b * bB;
  vec3 col = mix(c, clamp(g, 0.0, 1.0), mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
