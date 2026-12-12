#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float sharpenAmp;
uniform float sharpenWidth;
uniform float edgeThreshold;
uniform float scaleTiny;
uniform float scaleSmall;
uniform float scaleMedium;
uniform float scaleLarge;
uniform float sharpenLuma;
uniform float sharpenChroma;
uniform float sharpenR;
uniform float sharpenG;
uniform float sharpenB;
vec2 acScreenNorm;
vec2 acScreenSize;

        // S_Sharpen - Multi-Frequency Detail Restoration
        
        const float SmallDetailSize = 0.1;

        float getLuma(vec3 rgb) {
            return dot(rgb, vec3(0.299, 0.587, 0.114));
        }

        // Gaussian 5x5 approximation
        vec3 blur(vec2 uv, float radius) {
            vec2 res = acScreenSize;
            vec3 col = vec3(0.0);
            float total = 0.0;
            
            for(float x = -2.0; x <= 2.0; x++) {
                for(float y = -2.0; y <= 2.0; y++) {
                    float weight = exp(-(x*x + y*y) / (2.0 * radius * radius + 0.0001));
                    col += texture(inputImg, uv + vec2(x, y) / res * radius).rgb * weight;
                    total += weight;
                }
            }
            return col / total;
        }

        void acEffectMain() {
            vec2 uv = acScreenNorm;
            vec4 src = texture(inputImg, uv);
            vec3 source = src.rgb;
            
            // Define frequency radii
            float baseR = sharpenWidth * 100.0;
            float rTiny   = SmallDetailSize * 0.5 * baseR;
            float rSmall  = SmallDetailSize * 1.0 * baseR;
            float rMedium = SmallDetailSize * 2.0 * baseR;
            float rLarge  = SmallDetailSize * 4.0 * baseR;
            
            // Frequency Separation
            vec3 blurT = blur(uv, rTiny);
            vec3 blurS = blur(uv, rSmall);
            vec3 blurM = blur(uv, rMedium);
            vec3 blurL = blur(uv, rLarge);
            
            vec3 tinyFreq   = source - blurT;
            vec3 smallFreq  = blurT - blurS;
            vec3 mediumFreq = blurS - blurM;
            vec3 largeFreq  = blurM - blurL;
            
            // Combine detail layers
            vec3 details = (tinyFreq   * scaleTiny) +
                           (smallFreq  * scaleSmall) +
                           (mediumFreq * scaleMedium) +
                           (largeFreq  * scaleLarge);
            
            details *= sharpenAmp;
            
            // Coring / Edge Thresholding
            float diffLuma = getLuma(abs(details));
            float edgeMask = smoothstep(edgeThreshold + 0.1, edgeThreshold, diffLuma);
            details *= edgeMask;
            
            // Luma/Chroma Separation
            float sourceLuma = getLuma(source);
            vec3 sourceChroma = source - sourceLuma;
            
            float detailLuma = getLuma(details);
            vec3 detailChroma = details - detailLuma;
            
            // Assemble results
            vec3 resLuma   = vec3(sourceLuma + (detailLuma * sharpenLuma));
            vec3 resChroma = sourceChroma + (detailChroma * sharpenChroma);
            
            vec3 finalRGB = resLuma + resChroma;
            
            // Individual RGB logic
            finalRGB.r = mix(source.r, finalRGB.r, sharpenR);
            finalRGB.g = mix(source.g, finalRGB.g, sharpenG);
            finalRGB.b = mix(source.b, finalRGB.b, sharpenB);

            acFragColor = vec4(finalRGB, src.a);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
