#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float ampPosX;
uniform float ampPosY;
uniform float ampRot;
uniform float ampScale;
uniform float frequency;
uniform float octaves;
uniform float roughness;
uniform float seed;
uniform float strength;
uniform float pivotX;
uniform float pivotY;
uniform bool mirrorEdges;
uniform float expand;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec4 sampleTex(sampler2D t, vec2 uv){ return texture(t, uv); }

    // Hash and value noise
    float hash(float n){ return fract(sin(n)*43758.5453123); }
    float noise1(float x){
      float i = floor(x), f = fract(x);
      float u = f*f*(3.0-2.0*f);
      return mix(hash(i+seed), hash(i+1.0+seed), u);
    }
    // Fractal brownian motion
    float fbm(float x, float oct, float rough){
      float a = 1.0, f = 1.0, sum = 0.0, norm = 0.0;
      for(int i=0;i<8;i++){
        if(float(i) >= oct) break;
        sum += noise1(x*f) * a;
        norm += a;
        a *= clamp(rough, 0.0, 1.0);
        f *= 2.0;
      }
      return (norm>0.0)? sum/norm : 0.0;
    }

    mat2 rot2(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }

    // Mirror-edge UV helper
    vec2 mirror(vec2 uv){ return abs(fract(uv*0.5+0.5)*2.0-1.0); }

    void acEffectMain(){
      vec2 uv = acScreenNorm;

      // Noise timebase
      float t = acTime * frequency;
      float oct = clamp(octaves, 1.0, 6.0);

      // Generate 3 channels of fbm for x,y,rot,scale using offsets
      float nX = fbm(t + 37.17, oct, roughness) * 2.0 - 1.0;
      float nY = fbm(t + 91.73, oct, roughness) * 2.0 - 1.0;
      float nR = fbm(t + 153.11, oct, roughness) * 2.0 - 1.0;
      float nS = fbm(t + 241.57, oct, roughness) * 2.0 - 1.0;

      // Amplitudes
      vec2 posPx = vec2(ampPosX*nX, ampPosY*nY) * strength;
      float rotDeg = ampRot * nR * strength;
      float scl = 1.0 + ampScale * nS * strength;

      // Convert pixel translation to UV
      vec2 texSize = getTexSize(vec2(textureSize(inputImg,0)));
      vec2 posUV = posPx / max(texSize, vec2(1.0));

      // Pivot
      vec2 pivot = vec2(pivotX, pivotY);

      // Auto expand to hide borders (scale up slightly)
      float autoS = 1.0 + expand;

      // For each screen uv, compute source uv by applying inverse transform
      // Forward T: scale*scl -> rotate(rot) -> translate(posUV), also autoS
      // Inverse: undo translate, then rotate(-rot), then scale by 1/(scl*autoS)
      float rot = radians(rotDeg);
      vec2 rel = uv - pivot;
      rel -= posUV;                // undo translation
      rel = rot2(-rot) * rel;      // undo rotation
      rel /= max(scl*autoS, 1e-6); // undo scale
      vec2 srcUV = pivot + rel;

      // Edge handling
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
