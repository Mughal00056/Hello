#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float threshold;
uniform float intensity;
uniform float radius;
uniform vec4 halColor;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
const int TAPS = 12;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < TAPS; i++){
    float ang = float(i) * 6.2831853 / float(TAPS);
    vec4 s = texture(inputImg, uv + vec2(cos(ang), sin(ang)) * radius);
    vec3 sc = s.rgb / max(s.a, 1e-4);
    acc += sc * smoothstep(threshold, 1.0, gmLum(sc));
  }
  acc /= float(TAPS);
  vec3 col = vec3(1.0) - (vec3(1.0) - c) * (vec3(1.0) - acc * halColor.rgb * intensity * mixAmt);
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
