#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float levels;
uniform bool color;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
float bayer(vec2 p){
  vec2 f = floor(mod(p, 4.0));
  float m = 0.0;
  if (f.y < 0.5){ m = f.x < 0.5 ? 0.0 : 2.0; }
  else { m = f.x < 0.5 ? 3.0 : 1.0; }
  return (m + 0.5) / 4.0;
}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float th = bayer(uv * acScreenSize / max(scale, 1.0)) - 0.5;
  float n = max(levels, 2.0) - 1.0;
  vec3 q;
  if (color) q = floor(c * n + 0.5 + th) / n;
  else { float l = floor(gmLum(c) * n + 0.5 + th) / n; q = vec3(l); }
  vec3 col = mix(c, clamp(q, 0.0, 1.0), mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
