#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float sharpenAmp;
uniform float edgeThreshold;
uniform float smallDetailSize;
uniform float scaleTiny;
uniform float scaleSmall;
uniform float scaleMedium;
uniform float scaleLarge;
uniform float sharpenLuma;
uniform float sharpenChroma;
uniform float sharpenRed;
uniform float sharpenGreen;
uniform float sharpenBlue;
vec2 acScreenNorm;
vec2 acScreenSize;

    // Color space conversion tools
    const vec3 kY = vec3(0.299, 0.587, 0.114);
    const vec3 kI = vec3(0.596, -0.275, -0.321);
    const vec3 kQ = vec3(0.212, -0.523, 0.311);

    vec3 rgb2yiq(vec3 rgb) {
        return vec3(dot(rgb, kY), dot(rgb, kI), dot(rgb, kQ));
    }

    vec3 yiq2rgb(vec3 yiq) {
        vec3 rgb;
        rgb.r = yiq.x + 0.956 * yiq.y + 0.621 * yiq.z;
        rgb.g = yiq.x - 0.272 * yiq.y - 0.647 * yiq.z;
        rgb.b = yiq.x - 1.105 * yiq.y + 1.702 * yiq.z;
        return rgb;
    }

    // Simple 4-tap blur for performance
    vec3 getBlur(vec2 uv, float radius) {
        vec2 off = vec2(radius) / acScreenSize;
        vec3 acc = texture(inputImg, uv + vec2(-off.x, -off.y)).rgb;
        acc += texture(inputImg, uv + vec2( off.x, -off.y)).rgb;
        acc += texture(inputImg, uv + vec2(-off.x,  off.y)).rgb;
        acc += texture(inputImg, uv + vec2( off.x,  off.y)).rgb;
        return acc * 0.25;
    }

    void acEffectMain() {
        vec2 uv = acScreenNorm;
        
        // Base image
        vec3 c0 = texture(inputImg, uv).rgb;
        
        // --- MULTI-SCALE BANDPASS CALCULATION ---
        float s = smallDetailSize;
        
        // Generate blurred layers
        vec3 bTiny  = getBlur(uv, s * 0.5);
        vec3 bSmall = getBlur(uv, s * 1.0);
        vec3 bMed   = getBlur(uv, s * 2.0);
        vec3 bLarge = getBlur(uv, s * 4.0);
        
        // Isolate frequency bands (Difference of Gaussians approx)
        vec3 dTiny  = c0 - bTiny;
        vec3 dSmall = bTiny - bSmall;
        vec3 dMed   = bSmall - bMed;
        vec3 dLarge = bMed - bLarge;
        
        // Combine bands with user weights
        vec3 detail = dTiny * scaleTiny 
                    + dSmall * scaleSmall 
                    + dMed * scaleMedium 
                    + dLarge * scaleLarge;
                    
        // --- THRESHOLDING ---
        float detailLuma = dot(abs(detail), kY);
        float gate = smoothstep(edgeThreshold, edgeThreshold + 0.05, detailLuma);
        detail *= gate;

        // --- LUMA / CHROMA SEPARATION ---
        vec3 detailYIQ = rgb2yiq(detail);
        detailYIQ.x *= sharpenLuma;      // Y (Luma)
        detailYIQ.y *= sharpenChroma;    // I (Chroma)
        detailYIQ.z *= sharpenChroma;    // Q (Chroma)
        detail = yiq2rgb(detailYIQ);
        
        // --- RGB CHANNELS ---
        detail *= vec3(sharpenRed, sharpenGreen, sharpenBlue);
        
        // --- FINAL COMPOSITION ---
        vec3 result = c0 + detail * sharpenAmp;
        
        acFragColor = vec4(result, 1.0);
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
