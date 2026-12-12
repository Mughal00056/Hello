#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float triggerTime;
uniform float duration;
uniform float frequency;
uniform float damping;
uniform float strength;
uniform float ampPos;
uniform float angle;
uniform float ampRot;
uniform float ampScale;
uniform float pivotX;
uniform float pivotY;
uniform bool mirrorEdges;
uniform float expand;
uniform bool enableRepeat;
uniform float repeatPeriod;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec4 sampleTex(sampler2D t, vec2 uv){ return texture(t, uv); }
    mat2 rot2(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }
    vec2 mirror(vec2 uv){ return abs(fract(uv*0.5+0.5)*2.0-1.0); }

    float envelope(float t, float freq, float damp, float dur){
      if(t < 0.0) return 0.0;
      if(t > dur) return 0.0;
      float w = 6.28318530718 * freq;
      return exp(-damp * t) * sin(w * t);
    }

    float repeatTime(float time, float trig, bool en, float period){
      if(!en) return time - trig;
      float tau = time - trig;
      if(period <= 0.0) return tau;
      float m = floor(tau / period);
      float local = tau - m * period;
      return local;
    }

    void acEffectMain(){
      vec2 uv = acScreenNorm;

      // Time since trigger (with optional repeat)
      float tauBase = repeatTime(acTime, triggerTime, enableRepeat, repeatPeriod);
      float env = envelope(tauBase, frequency, damping, duration) * strength;

      // Directional position delta in pixels
      float ang = radians(angle);
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 posPx = dir * ampPos * env;

      // Rotation (deg) and scale
      float rotDeg = ampRot * env;
      float scl = 1.0 + ampScale * env;

      // Convert pixel translation to UV
      vec2 texSize = getTexSize(vec2(textureSize(inputImg,0)));
      vec2 posUV = posPx / max(texSize, vec2(1.0));

      // Pivot and auto expand
      vec2 pivot = vec2(pivotX, pivotY);
      float autoS = 1.0 + expand;

      // Apply inverse transform to find source uv
      float rot = radians(rotDeg);
      vec2 rel = uv - pivot;
      rel -= posUV;                // undo translation
      rel = rot2(-rot) * rel;      // undo rotation
      rel /= max(scl*autoS, 1e-6); // undo scale
      vec2 srcUV = pivot + rel;

      vec4 col;
      if(mirrorEdges){
        col = sampleTex(inputImg, mirror(srcUV));
      } else {
        if(any(lessThan(srcUV, vec2(0.0))) || any(greaterThan(srcUV, vec2(1.0)))){
          col = vec4(0.0);
        } else {
          col = sampleTex(inputImg, srcUV);
        }
      }

      acFragColor = col;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
