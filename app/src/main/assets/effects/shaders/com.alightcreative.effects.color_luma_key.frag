#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 keyColor;
uniform float tolerance;
uniform float softness;
uniform float lumaWeight;
uniform bool invertKey;
uniform float despill;
uniform float alpha;
vec2 acScreenNorm;

    // Color-Luma Key (official AM style)
    // - Only AM builtins
    // - No dynamic loops/derivatives

    const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

    // Simple YUV-like chroma for distance that's less sensitive to brightness
    vec2 chroma(vec3 c){
      float y = dot(c, LUMA);
      return vec2(c.b - y, c.r - y);
    }

    void acEffectMain(){
      vec2 uv = acScreenNorm;
      vec4 src = texture(inputImg, uv);
      vec3 c = src.rgb;

      // Key color chroma and luma
      vec3 k = keyColor.rgb;
      float y  = dot(c, LUMA);
      float yk = dot(k, LUMA);
      vec2 cc = chroma(c);
      vec2 ck = chroma(k);

      float chromaDist = length(cc - ck);          // 0..~1
      float lumaDist   = abs(y - yk);              // 0..1

      // Combined distance (scaled by lumaWeight)
      float d = chromaDist + lumaWeight * lumaDist;

      // Soft thresholding to build matte
      float t = tolerance;
      float s = max(softness, 1e-5);
      float matte = 1.0 - smoothstep(t - s, t + s, d); // 1 where color matches key
      if(invertKey) matte = 1.0 - matte;

      // Despill: reduce contribution of keyed color on remaining pixels
      // Simple projection toward neutral luma
      float match = matte; // 1 near key
      vec3 neutral = vec3(y);
      vec3 cDespill = mix(c, mix(c, neutral, 0.6), despill * match);

      // Compose: attenuate alpha where key matched
      float aOut = src.a * (1.0 - matte) * alpha;
      acFragColor = vec4(cDespill, 1.0) * aOut;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
