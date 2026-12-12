#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float cells;
uniform float grout;
uniform vec4 groutColor;
uniform float mixAmt;
vec2 acScreenNorm;
vec2 acScreenSize;
float gmHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
void acEffectMain(){
  vec2 uv = acScreenNorm;
  vec4 src = texture(inputImg, uv);
  float a = max(src.a, 1e-4);
  vec3 c = src.rgb / a;
  float ar = acScreenSize.x / max(acScreenSize.y, 1.0);
  vec2 p = uv * vec2(ar, 1.0) * cells;
  vec2 g = floor(p);
  float d1 = 8.0, d2 = 8.0;
  vec2 best = vec2(0.5);
  for (int y = -1; y <= 1; y++){
    for (int x = -1; x <= 1; x++){
      vec2 o = vec2(float(x), float(y));
      vec2 pt = o + 0.5;
      float d = length(pt - fract(p));
      if (d < d1){ d2 = d1; d1 = d; best = (g + o + 0.5) / (vec2(ar, 1.0) * cells); }
      else if (d < d2){ d2 = d; }
    }
  }
  vec3 fill = texture(inputImg, best).rgb / max(texture(inputImg, best).a, 1e-4);
  float edge = smoothstep(0.0, grout, d2 - d1);
  vec3 col = mix(groutColor.rgb, fill, edge);
  col = mix(c, col, mixAmt);
  acFragColor = vec4(col * a, a);
}

void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
