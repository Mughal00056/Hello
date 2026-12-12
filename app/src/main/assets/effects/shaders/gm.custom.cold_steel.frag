#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float coolness;
uniform float contrast;
uniform float shadowTint;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float l = gmLum(c);
  vec3 cold = vec3(0.86, 1.00, 1.14);
  vec3 g = c * mix(vec3(1.0), cold, coolness);
  float sh = 1.0 - smoothstep(0.0, 0.5, l);
  g = mix(g, g * vec3(0.85, 0.98, 1.15), sh * shadowTint);
  g = clamp((g - 0.5) * contrast + 0.5, 0.0, 1.0);
  vec3 col = mix(c, g, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
