#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float depth;
uniform bool swap;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = src.a;
  float l = gmLum(src.rgb / max(a, 1e-4));
  float o = depth * (l - 0.5) * 2.0 * mixAmt;
  if (swap) o = -o;
  float r = texture(inputImg, uv + vec2(o, 0.0)).r;
  float gb = texture(inputImg, uv - vec2(o, 0.0)).g;
  float bb = texture(inputImg, uv - vec2(o, 0.0)).b;
  acFragColor = vec4(r, gb, bb, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
