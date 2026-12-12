#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float xWidth;
uniform float glowRadius;
uniform int blurType;
uniform float triangleIterations;
uniform bool mirrorEdge;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec2 clampMirror(vec2 uv){
      if(mirrorEdge){
        uv = vec2(1.0,1.0) - abs(mod(uv,vec2(2.0,2.0)) - vec2(1.0,1.0));
      } else {
        uv = clamp(uv, vec2(0.0), vec2(1.0));
      }
      return uv;
    }
    vec4 acSample(vec2 uv){ return texture(inputImg, clampMirror(uv)); }
    vec4 blurBox(vec2 uv, float radiusPx){
      if(radiusPx<=0.0) return acSample(uv);
      vec2 texel = 1.0/getTexSize(vec2(textureSize(inputImg,0)));
      int r = int(max(1.0,radiusPx));
      vec4 acc = vec4(0.0); float w = 0.0;
      for(int i=-1024;i<=1024;i++){
        if(i<-r) continue; if(i>r) break;
        vec2 offs = vec2(float(i)*texel.x,0.0);
        acc += acSample(uv+offs);
        w += 1.0;
      }
      return acc/max(1.0,w);
    }
    float gaussW(float x, float sigma){ return exp(-(x*x)/(2.0*sigma*sigma)); }
    vec4 blurGaussian(vec2 uv, float radiusPx){
      if(radiusPx<=0.0) return acSample(uv);
      vec2 texel = 1.0/getTexSize(vec2(textureSize(inputImg,0)));
      int r = int(max(1.0,radiusPx));
      float sigma = radiusPx*0.35;
      vec4 acc = vec4(0.0); float wsum = 0.0;
      for(int i=-1024;i<=1024;i++){
        if(i<-r) continue; if(i>r) break;
        float w = gaussW(float(i), sigma);
        acc += acSample(uv + vec2(float(i)*texel.x,0.0)) * w;
        wsum += w;
      }
      return acc/max(0.0001,wsum);
    }
    vec4 blurTriangle(vec2 uv, float radiusPx, int iterations){
      vec4 c = acSample(uv);
      vec4 outC = c;
      for(int it=0; it<4; it++){
        if(it>=iterations) break;
        outC = blurBox(uv, radiusPx);
      }
      return outC;
    }
    void acEffectMain(){
      float radiusPx = xWidth * (glowRadius/100.0);
      vec2 uv = acScreenNorm;
      vec4 col;
      if(blurType==0){ col = blurTriangle(uv, radiusPx, int(triangleIterations)); }
      else if(blurType==1){ col = blurGaussian(uv, radiusPx); }
      else { col = blurBox(uv, radiusPx); }
      acFragColor = col;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
