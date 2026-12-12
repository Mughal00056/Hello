#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 colorA;
uniform vec4 colorB;
uniform float contrast;
uniform float pivot;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float l = gmLum(c);
  float t = clamp((l - pivot) * contrast + 0.5, 0.0, 1.0);
  vec3 col = mix(colorA.rgb, colorB.rgb, t);
  col = mix(c, col, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
