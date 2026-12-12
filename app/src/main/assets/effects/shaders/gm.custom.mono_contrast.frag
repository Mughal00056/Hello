#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float contrast;
uniform float gamma;
uniform float brightness;
uniform vec4 tint;
uniform float tintAmt;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float l = gmLum(c);
  l = clamp((l - 0.5) * contrast + 0.5 + brightness, 0.0, 1.0);
  l = pow(l, 1.0 / max(gamma, 0.05));
  vec3 col = mix(vec3(l), vec3(l) * tint.rgb, tintAmt);
  col = mix(c, col, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
