#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int mode;
uniform vec4 fogColor;
uniform float density;
uniform float near;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float d;
  if (mode <= 0) d = 1.0 - gmLum(c);
  else if (mode <= 1) d = 1.0 - uv.y;
  else d = length(uv - 0.5) * 2.0;
  float f = clamp((d - near) * density, 0.0, 1.0) * mixAmt;
  vec3 col = mix(c, fogColor.rgb, f);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
