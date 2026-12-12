#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float angle;
uniform float contrast;
uniform bool mono;
uniform float mixAmt;
vec2 acScreenNorm;
float gmLum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  vec3 base = mono ? vec3(gmLum(c)) : c;
  base = clamp((base - 0.5) * contrast + 0.5, 0.0, 1.0);
  float rad = radians(angle);
  vec2 rp = vec2(uv.x * cos(rad) - uv.y * sin(rad), uv.x * sin(rad) + uv.y * cos(rad));
  vec2 cell = fract(rp * scale) - 0.5;
  float d = length(cell);
  vec3 dots;
  dots.r = step(d, sqrt(base.r) * 0.5);
  dots.g = step(d, sqrt(base.g) * 0.5);
  dots.b = step(d, sqrt(base.b) * 0.5);
  vec3 col = mix(c, dots, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
