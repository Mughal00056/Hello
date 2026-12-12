#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float stripeDirDeg;
uniform float stripeMag;
uniform float phaseStart;
uniform float phaseSpeed;
uniform float offset;
uniform float freqColors;
uniform float freqRed;
uniform float freqGreen;
uniform float freqBlue;
uniform float phaseRed;
uniform float phaseGreen;
uniform float phaseBlue;
uniform float brightness;
uniform vec4 tintColor;
uniform float saturation;
uniform float edgeAmt;
uniform float edgeWarp;
uniform float edgeWidth;
uniform bool edgeInvert;
uniform float mixWithSource;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec2 getResolution(){
      vec2 s = getTexSize(vec2(textureSize(inputImg,0)));
      if (s.x <= 0.0 || s.y <= 0.0) s = vec2(1920.0, 1080.0);
      return s;
    }
    float gray(vec4 c){ return dot(c.rgb, vec3(0.299,0.587,0.114)); }
    mat2 rot2(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

    float getLuma(vec2 uv) {
      return gray(texture(inputImg, uv));
    }

    float sobel(vec2 uv, vec2 pixel, float w) {
      vec2 p = pixel * w;
      float t00 = getLuma(uv + p * vec2(-1, -1));
      float t10 = getLuma(uv + p * vec2( 0, -1));
      float t20 = getLuma(uv + p * vec2( 1, -1));
      float t01 = getLuma(uv + p * vec2(-1,  0));
      float t21 = getLuma(uv + p * vec2( 1,  0));
      float t02 = getLuma(uv + p * vec2(-1,  1));
      float t12 = getLuma(uv + p * vec2( 0,  1));
      float t22 = getLuma(uv + p * vec2( 1,  1));
      float gx = t00 + 2.0 * t01 + t02 - (t20 + 2.0 * t21 + t22);
      float gy = t00 + 2.0 * t10 + t20 - (t02 + 2.0 * t12 + t22);
      return length(vec2(gx, gy));
    }

    void acEffectMain(){
      vec2 res = getResolution();
      vec2 uv = acScreenNorm;
      vec2 pixel = 1.0 / res;

      float ang = radians(stripeDirDeg);
      vec2 dir = rot2(ang) * vec2(1.0, 0.0);

      // Edge detection
      float edge = sobel(uv, pixel, edgeWidth) * edgeAmt;
      float maskEdge = clamp(edge, 0.0, 1.0);
      if(edgeInvert) maskEdge = 1.0 - maskEdge;

      vec4 s0 = texture(inputImg, uv);
      float amp = gray(s0);

      float basePhase = phaseStart + acTime * phaseSpeed + offset;
      float mag = stripeMag;
      
      // Distort wave based on edges and original luminance
      float wave = dot(uv - 0.5, dir) * mag + basePhase;
      wave += edge * edgeWarp;
      wave += amp * edgeWarp * 0.5;

      float fBase = freqColors;
      float rC = 0.5 + 0.5 * sin(wave * fBase * freqRed + phaseRed);
      float gC = 0.5 + 0.5 * sin(wave * fBase * freqGreen + phaseGreen);
      float bC = 0.5 + 0.5 * sin(wave * fBase * freqBlue + phaseBlue);
      vec3 colS = vec3(rC, gC, bC);

      vec3 tint = tintColor.rgb;
      vec3 colT = colS * tint;
      
      // Apply "Find Edges" look: dark boundaries or glowing lines
      if(!edgeInvert) {
          colT *= (1.0 - maskEdge * 0.8); // Darken edges
      } else {
          colT += maskEdge * 0.5; // Glow edges
      }

      float g = dot(colT, vec3(0.299,0.587,0.114));
      vec3 colSat = mix(vec3(g), colT, clamp(saturation, 0.0, 2.0));
      colSat *= brightness;

      vec3 srcCol = s0.rgb;
      float aIn = s0.a;
      vec3 stripeBlend = mix(colSat, srcCol, mixWithSource);
      vec3 outCol = mix(srcCol, stripeBlend, aIn);
      
      acFragColor = vec4(outCol, aIn);
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
