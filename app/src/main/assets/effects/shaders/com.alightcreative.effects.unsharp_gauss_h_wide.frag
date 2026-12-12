#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float wideRadius;
uniform int quality;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec4 s(vec2 uv){ return texture(inputImg, uv); }
    float w(float x, float sigma){ return exp(-(x*x)/(2.0*sigma*sigma)); }
    void acEffectMain(){
      vec2 uv = acScreenNorm;
      vec2 texel = 1.0/getTexSize(vec2(textureSize(inputImg,0)));
      float r = wideRadius;
      if(r<=0.0){ acFragColor = s(uv); return; }
      int taps = int(r * (quality==0?2.0:(quality==1?3.0:4.0)));
      float sigma = max(0.0001, r*0.6);
      vec4 acc = vec4(0.0);
      float wsum = 0.0;
      for(int i=-2048;i<=2048;i++){
        if(i<-taps) continue; if(i>taps) break;
        float wi = w(float(i), sigma);
        acc += s(uv + vec2(float(i)*texel.x, 0.0)) * wi;
        wsum += wi;
      }
      acFragColor = acc/max(0.0001,wsum);
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
