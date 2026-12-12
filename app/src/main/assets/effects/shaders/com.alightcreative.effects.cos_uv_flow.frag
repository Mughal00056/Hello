#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float speed;
uniform float amount;
uniform float freqX;
uniform float freqY;
uniform float base;
uniform float opacity;
vec2 acScreenNorm;
vec2 acScreenSize;

    void acEffectMain(){
      vec2 fragCoord = acScreenNorm * acScreenSize;
      vec2 iResolution = acScreenSize;
      float iTime = acTime * speed;

      // Shadertoy uv mapping
      vec2 uv = (2.0 * fragCoord - iResolution.xy) / max(iResolution.x, iResolution.y);

      // Fixed 9 iterations like original (1..9)
      for (float i = 1.0; i < 10.0; i += 1.0) {
        uv.x += amount / i * cos(i * freqX * uv.y + iTime);
        uv.y += amount / i * cos(i * freqY * uv.x + iTime);
      }

      vec3 col = vec3(base) / max(abs(sin(iTime - uv.y - uv.x)), 1e-4);
      vec4 gen = vec4(col, 1.0);

      // Composite over input layer
      vec4 baseCol = texture(inputImg, acScreenNorm);
      vec4 outC = gen * opacity;
      outC = baseCol * (1.0 - outC.a) + outC;
      acFragColor = outC;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
