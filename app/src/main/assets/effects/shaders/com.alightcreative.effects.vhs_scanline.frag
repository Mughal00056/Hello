#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float blendFactor;
uniform float scanlineHeight;
uniform float scanlineIntensity;
uniform float scrollSpeed;
uniform float scanAngle;
uniform vec4 scanColor;
uniform float progress;
uniform float grainIntensity;
uniform float grainTimeScale;
uniform float glitchProbability;
uniform float glitchIntensityX;
uniform float glitchIntensityY;
uniform float glitchPhase;
uniform float bandSpeed;
uniform float bandHeight;
uniform float bandIntensity;
uniform float bandChoppiness;
uniform float staticAmount;
uniform float warpFactor;
uniform float chromaAmount;
uniform float bandPos;
vec2 acScreenNorm;
vec2 acScreenSize;


        float hash12(vec2 p) {
            return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453);
        }

        void acEffectMain() {
            vec2 res = acScreenSize;
            vec2 uv  = acScreenNorm;

            // ---- Scanline with angle ----
            float ang = radians(scanAngle);
            vec2 dir = vec2(cos(ang), sin(ang));
            float scanCoord = dot(uv * res, dir);

            float scanline = sin((scanCoord - progress * scrollSpeed) / max(scanlineHeight, 1.0));
            vec3 vhsColor = scanColor.rgb * scanline * scanlineIntensity;

            // Grain
            vec2 grainSeed = vec2(12.9898, 78.233) + progress * grainTimeScale;
            float grain = fract(sin(dot((uv * res) * uv, grainSeed)) * 43758.5453);
            vhsColor += vec3(grain) * grainIntensity;

            // Glitch
            vec2 tuv = uv;
            if (glitchPhase < glitchProbability) {
                float gx = (fract(sin(progress * 12.9898) * 43758.5453) - 0.5) * glitchIntensityX;
                float gy = (fract(cos(progress * 78.233) * 43758.5453) - 0.5) * glitchIntensityY;
                tuv += vec2(gx, gy);
            }

            // Vertical band
            float bandNoise = hash12(uv * res);
            vec3 chromaColor = texture(inputImg, tuv).rgb;

            if (abs(uv.y - bandPos) < bandHeight) {
                float rs = bandNoise * bandChoppiness;
                vhsColor += vec3(rs) * staticAmount;

                tuv.x += sin(uv.y * res.y * 10.0 + rs) * warpFactor;

                chromaColor = vec3(
                    texture(inputImg, tuv + vec2(chromaAmount * rs, 0.0)).r,
                    texture(inputImg, tuv).g,
                    texture(inputImg, tuv - vec2(chromaAmount * rs, 0.0)).b
                );

                vhsColor = mix(vhsColor, chromaColor, bandIntensity * (1.0 - rs));
            }

            vec3 originalColor = texture(inputImg, tuv).rgb;
            acFragColor = vec4(mix(originalColor, vhsColor, blendFactor), 1.0);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
