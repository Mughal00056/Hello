#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform bool autoTime;
uniform float duration;
uniform float progress;
uniform float effectWidth;
uniform float fadeInTimeFactor;
uniform float maxTexelOffset;
uniform float centerX;
uniform float centerY;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    // Ring Distortion Fade

    void acEffectMain(){
      vec2 res = acScreenSize;
      vec2 uv = acScreenNorm; // 0..1

      // Time 0..1
      float pr = autoTime ? mod(acTime, duration) / max(0.0001, duration) : clamp(progress, 0.0, 1.0);

      // Convert offset from chosen center to pixel-normalized space (preserving circularity)
      vec2 center = vec2(centerX, centerY);
      float minDim = min(res.x, res.y);
      vec2 offsetFromCenter = (uv - center) * res / max(1.0, minDim);

      // Direction toward center; if zero length, no offset
      float lenO = length(offsetFromCenter);
      vec2 offsetDir = lenO > 1e-6 ? normalize(-offsetFromCenter) : vec2(0.0);

      // Band logic
      float halfWidth = effectWidth * 0.5;
      float lower = 1.0 - smoothstep(pr - halfWidth, pr, lenO);
      float upper = smoothstep(pr, pr + halfWidth, lenO);
      float band = 1.0 - (upper + lower);

      float strength = 1.0 - pr; // fades out over time
      float fadeStrength = smoothstep(0.0, fadeInTimeFactor, pr); // fades in initially
      float distortion = band * strength * fadeStrength;

      // Apply offset in texels, clamp sampling inside valid area
      vec2 texelSize = 1.0 / getTexSize(vec2(textureSize(inputImg,0)));
      vec2 uvOff = uv + texelSize * (offsetDir * maxTexelOffset * distortion);
      vec2 halfTex = texelSize * 0.5;
      uvOff = clamp(uvOff, halfTex, 1.0 - halfTex);

      vec4 col = texture(inputImg, uvOff);
      acFragColor = col;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
