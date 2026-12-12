#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float ledSizeX;
uniform float ledSizeY;
uniform float dotSize;
uniform float antialias;
uniform int ledShape;
uniform vec4 tintColor;
uniform float tintAmount;
uniform float flickerSpeed;
uniform float flickerAmount;
uniform float glowAlpha;
uniform float glowSize;
uniform float glowBrightness;
uniform float brightness;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec2 getResolution(){
      vec2 s = getTexSize(vec2(textureSize(inputImg,0)));
      if (s.x <= 0.0 || s.y <= 0.0) s = vec2(1920.0, 1080.0);
      return s;
    }
    float rand(vec2 co){ return fract(sin(dot(co.xy, vec2(12.9898,78.233))) * 43758.5453); }

    void acEffectMain(){
      vec2 res = getResolution();
      vec2 fragCoord = acScreenNorm * res;
      vec2 uv = acScreenNorm;

      float cellW = res.x / max(ledSizeX, 1.0);
      float cellH = res.y / max(ledSizeY, 1.0);
      vec2 cellSize = vec2(cellW, cellH);

      vec2 cellIndex = floor(fragCoord / cellSize);
      vec2 cellCenterPos = (cellIndex + 0.5) * cellSize;
      vec2 cellUVn = (fragCoord - cellCenterPos) / cellSize; // normalized -0.5..0.5 both axes

      vec2 textureUV = cellCenterPos / res;
      vec3 baseCol = texture(inputImg, textureUV).rgb;
      baseCol = mix(baseCol, tintColor.rgb, tintAmount);

      float tBlock = floor(acTime * max(flickerSpeed, 0.0));
      float flickerRnd = rand(cellIndex + vec2(tBlock, tBlock*0.37));
      float flicker = mix(1.0 - flickerAmount, 1.0, flickerRnd);

      float dMask;
      if (int(ledShape) == 0){
        float dist = length(cellUVn);
        dMask = smoothstep(dotSize, dotSize - antialias, dist);
      } else {
        float m = max(abs(cellUVn.x), abs(cellUVn.y));
        dMask = smoothstep(dotSize, dotSize - antialias, m);
      }

      float glowMask;
      if (int(ledShape) == 0){
        float dist = length(cellUVn);
        glowMask = smoothstep(dotSize + glowSize, dotSize + glowSize - antialias, dist);
      } else {
        float m = max(abs(cellUVn.x), abs(cellUVn.y));
        glowMask = smoothstep(dotSize + glowSize, dotSize + glowSize - antialias, m);
      }

      vec3 col = baseCol * dMask * flicker;
      col += baseCol * glowBrightness * glowMask * glowAlpha;
      col *= brightness;

      float outA = max(dMask, glowAlpha * glowMask);
      acFragColor = vec4(col, outA);
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
