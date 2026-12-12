#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float warpAmount;
uniform float outlineStr;
uniform float fps;
vec2 acScreenNorm;
vec2 acScreenSize;

        // Simple hash function for noise
        float hash(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
        }

        // 2D Value Noise
        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void acEffectMain() {
            // Normalized pixel coordinates (from 0 to 1)
            vec2 uv = acScreenNorm;

            // --- 1. Hand Drawn Warp Effect ---
            // Quantize time to simulate lower framerate
            float timeSnap = floor(acTime * fps);
            
            // Create random offsets for X and Y using the quantized time
            vec2 noiseOffset = vec2(
                noise(uv * 15.0 + timeSnap),
                noise(uv * 15.0 + timeSnap + 100.0)
            );
            
            // Distort the UVs
            vec2 warpedUV = uv + (noiseOffset - 0.5) * warpAmount;

            // --- 2. Outline Detection ---
            vec2 pixel = 1.0 / acScreenSize;
            
            // Sample the base color at warped coordinates
            vec4 texColorFull = texture(inputImg, warpedUV);
            vec3 texColor = texColorFull.rgb;
            
            // Sample neighbors to detect edges
            vec3 n = texture(inputImg, warpedUV + vec2(0.0, pixel.y)).rgb;
            vec3 e = texture(inputImg, warpedUV + vec2(pixel.x, 0.0)).rgb;
            vec3 s = texture(inputImg, warpedUV - vec2(0.0, pixel.y)).rgb;
            vec3 w = texture(inputImg, warpedUV - vec2(pixel.x, 0.0)).rgb;
            
            // Convert to luminance for edge checking
            vec3 luma = vec3(0.299, 0.587, 0.114);
            float lumC = dot(texColor, luma);
            float lumN = dot(n, luma);
            float lumS = dot(s, luma);
            float lumE = dot(e, luma);
            float lumW = dot(w, luma);
            
            // Calculate edge intensity (gradient magnitude)
            float edge = abs(lumN - lumS) + abs(lumE - lumW);
            float outline = 1.0 - clamp(edge * outlineStr, 0.0, 1.0);

            // --- 3. Final Composite ---
            // Apply the black outline (multiply)
            vec3 finalColor = texColor * outline;

            // Output to screen
            acFragColor = vec4(finalColor, texColorFull.a);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
