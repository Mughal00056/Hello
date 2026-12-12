#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float cols;
uniform float rows;
uniform float thickness;
uniform vec4 lineColor;
uniform float scroll;
uniform float mixAmt;
vec2 acScreenNorm;
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  vec2 p = uv * vec2(cols, rows) + vec2(0.0, acTime * scroll);
  vec2 g = abs(fract(p) - 0.5);
  vec2 l = smoothstep(0.5 - thickness, 0.5, g);
  float line = max(l.x, l.y);
  vec3 col = mix(c, lineColor.rgb, line * mixAmt);
  acFragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
