#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float distortion;
uniform float spread;
uniform float chromaMix;
uniform float scale;
uniform float speed;
uniform float blurStrength;
uniform vec4 highlights;
uniform vec4 midtones;
uniform vec4 shadows;
vec2 acLayerNorm;
vec2 acLayerSize;

        // Simple 2D Hash function
        vec2 hash2(vec2 p) {
            p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
            return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
        }

        // 2D Gradient Noise
        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);

            vec2 u = f * f * (3.0 - 2.0 * f);

            return mix(mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
                           dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
                       mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                           dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
        }

        void acEffectMain() {
            // Normalized pixel coordinates (from 0 to 1)
            vec2 uv = acLayerNorm.xy;
            
            // Fix aspect ratio for noise generation so it looks uniform
            vec2 noiseUV = uv;
            noiseUV.x *= acLayerSize.x / acLayerSize.y;
            
            // Calculate Noise field for displacement
            float n = noise(noiseUV * scale + acTime * speed);
            float n2 = noise(noiseUV * scale + acTime * speed + vec2(17.3, 2.9));
            
            // Base displacement vector centered around 0
            vec2 disp = vec2(n, n2) * distortion;
            
            // --- Warp Blur & Chromatic Aberration Logic ---
            
            vec3 accumulatedColor = vec3(0.0);
            float totalWeight = 0.0;
            float accumulatedAlpha = 0.0;
            
            // Number of samples for the blur
            const int samples = 16;
            
            // Loop to accumulate samples along the displacement vector
            for (int i = 0; i < samples; i++) {
                // Normalized progress from 0.0 to 1.0
                float t = float(i) / float(samples - 1);
                
                // Calculate a blur offset relative to the main displacement
                // Centered around 0.5
                vec2 blurOffset = disp * (t - 0.5) * blurStrength;
                
                // The total offset for this specific acSample
                vec2 currentDisp = disp + blurOffset;
                
                // Calculate Chromatic coordinates based on spread
                vec2 uvR = uv + currentDisp * (1.0 + spread * 5.0);
                vec2 uvG = uv + currentDisp;
                vec2 uvB = uv + currentDisp * (1.0 - spread * 5.0);
                
                // Sample the channels and multiply by specific colors
                float r = texture(inputImg, uvR).r * highlights.r;
                float g = texture(inputImg, uvG).g * midtones.g;
                float b = texture(inputImg, uvB).b * shadows.b;
                float a = texture(inputImg, uvG).a;
                
                vec3 col = vec3(r, g, b);
                float w = 1.0; // Box blur weight
                
                accumulatedColor += col * w;
                accumulatedAlpha += a * w;
                totalWeight += w;
            }
            
            // Average the samples
            vec3 chromaticBlurred = accumulatedColor / totalWeight;
            float finalAlpha = accumulatedAlpha / totalWeight;
            
            // Calculate standard non-chromatic, non-blurred center for mixing
            vec2 centerUV = uv + disp;
            vec3 standardColor = texture(inputImg, centerUV).rgb;
            
            // Mix based on user control 'chromaMix'
            vec3 finalColor = mix(standardColor, chromaticBlurred, chromaMix);

            // Output to screen
            acFragColor = vec4(finalColor, finalAlpha);
        }
    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acEffectMain();
}
