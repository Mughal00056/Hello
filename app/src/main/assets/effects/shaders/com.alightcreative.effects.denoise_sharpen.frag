#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float noiseStrength;
uniform float sharpenStrength;
uniform int viewMode;
uniform float alpha;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    // Advanced Denoise + Sharpen (Bilateral + Unsharp)
    // Port adapted to Alight Motion shader API

    void acEffectMain(){
      vec2 uv = acScreenNorm;
      vec2 texel = 1.0 / getTexSize(vec2(textureSize(inputImg,0)));

      vec3 centerColor = texture(inputImg, uv).rgb;

      // Bilateral 5x5
      vec3 accum = vec3(0.0);
      float wsum = 0.0;
      for(int j=-2;j<=2;j++){
        for(int i=-2;i<=2;i++){
          vec2 off = vec2(float(i), float(j));
          vec3 nc = texture(inputImg, uv + off * texel).rgb;
          float spatial = exp(-(off.x*off.x + off.y*off.y) / 8.0);
          float cd = length(centerColor - nc);
          float range = exp(-(cd*cd) / (2.0 * noiseStrength * noiseStrength + 1e-6));
          float w = spatial * range;
          accum += nc * w;
          wsum += w;
        }
      }

      vec3 denoised = accum / max(wsum, 1e-6);

      // Unsharp mask using denoised as base to avoid boosting noise
      vec3 detail = centerColor - denoised;
      vec3 finalSharpened = centerColor + detail * sharpenStrength;

      // View selection
      vec3 outRGB = finalSharpened;
      if(int(viewMode)==0) outRGB = denoised;
      else if(int(viewMode)==1) outRGB = centerColor;

      float a = texture(inputImg, uv).a * alpha;
      acFragColor = vec4(clamp(outRGB, 0.0, 1.0), 1.0) * a;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
