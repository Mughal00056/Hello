#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float depth;
uniform float angle;
uniform float grey;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float px = 1.0 / max(acScreenSize.y, 1.0);
  float l = gmLum(c);
  float lx = gmLum(texture(inputImg, uv + vec2(px, 0.0)).rgb) - l;
  float ly = gmLum(texture(inputImg, uv + vec2(0.0, px)).rgb) - l;
  float rad = radians(angle);
  float d = (lx * cos(rad) + ly * sin(rad)) * depth * 20.0;
  vec3 col = vec3(clamp(grey + d, 0.0, 1.0));
  col = mix(c, col, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
