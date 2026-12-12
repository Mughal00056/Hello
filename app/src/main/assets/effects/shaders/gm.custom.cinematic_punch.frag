#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float contrast;
uniform float saturation;
uniform float split;
uniform float vignette;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float l = gmLum(c);
  float sh = 1.0 - smoothstep(0.0, 0.58, l);
  float hi = smoothstep(0.40, 1.0, l);
  vec3 grade = c;
  grade = mix(grade, grade * vec3(0.55, 1.05, 1.18) * 1.18, sh * split);
  grade = mix(grade, grade * vec3(1.30, 0.92, 0.62) * 1.16, hi * split);
  grade = clamp((grade - 0.5) * contrast + 0.5, 0.0, 1.0);
  grade = mix(vec3(l), grade, saturation);
  vec2 p = (uv - 0.5) * vec2(acScreenSize.x / acScreenSize.y, 1.0);
  float edge = 1.0 - smoothstep(0.42, 0.82, length(p));
  grade *= mix(1.0, edge, vignette);
  vec3 col = mix(c, grade, mixAmt);
  acFragColor = vec4(clamp(col, 0.0, 1.0) * src.a, src.a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
