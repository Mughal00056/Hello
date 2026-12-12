#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float size;
uniform bool animate;
uniform float shadowBias;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
float gmHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float t = animate ? floor(acTime * 24.0) : 0.0;
  vec2 gp = floor(uv * acScreenSize / max(size, 0.5)) + t * 13.0;
  float n = gmHash(gp) - 0.5;
  float l = gmLum(c);
  float resp = mix(1.0, 1.0 - l, shadowBias);
  vec3 col = c + n * amount * resp * mixAmt;
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
