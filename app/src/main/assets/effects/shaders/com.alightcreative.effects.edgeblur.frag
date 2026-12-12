#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float edgeThreshold;
uniform float edgeGain;
uniform float blurRadius;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {
            vec2 uv = acScreenNorm;
            
            // 1. Setup
            // Aspect correct pixel size for sampling
            vec2 texel = vec2(1.0) / getTexSize(vec2(textureSize(inputImg,0)));
            
            // --- 2. Edge Detection (Sobel Operator) ---
            float gx = 0.0;
            float gy = 0.0;
            
            // Iterate over 3x3 kernel
            for(int i = -1; i <= 1; i++){
                for(int j = -1; j <= 1; j++){
                    // Sample neighbor pixel
                    vec3 s = texture(inputImg, uv + vec2(float(i), float(j)) * texel).rgb;
                    // Convert to grayscale intensity (Luma)
                    float intensity = dot(s, vec3(0.299, 0.587, 0.114));
                    
                    // Sobel X Kernel: 
                    // -1  0  1
                    // -2  0  2
                    // -1  0  1
                    if(i != 0) gx += intensity * float(i) * ((j == 0) ? 2.0 : 1.0);
                    
                    // Sobel Y Kernel:
                    // -1 -2 -1
                    //  0  0  0
                    //  1  2  1
                    if(j != 0) gy += intensity * float(j) * ((i == 0) ? 2.0 : 1.0);
                }
            }
            
            // Calculate gradient magnitude
            float edge = sqrt(gx*gx + gy*gy);
            
            // Create a smooth mask based on threshold and gain
            // 0.0 = Flat area, 1.0 = Edge
            float mask = smoothstep(edgeThreshold, edgeThreshold + 0.1, edge * edgeGain);
            mask = clamp(mask, 0.0, 1.0);

            // --- 3. Blur Calculation ---
            // We calculate a blurred color for the current pixel
            vec3 blurCol = vec3(0.0);
            float total = 0.0;
            
            // Fixed loop for consistent performance
            // We simulate a larger radius by spreading the samples
            const int R = 4; 
            
            // Adjust acSample spacing based on the blurRadius uniform
            vec2 blurStep = texel * (blurRadius / float(R)); 
            
            for(int x = -R; x <= R; x++) {
                for(int y = -R; y <= R; y++) {
                    blurCol += texture(inputImg, uv + vec2(float(x), float(y)) * blurStep).rgb;
                    total += 1.0;
                }
            }
            blurCol /= total;
            
            // --- 4. Composite ---
            vec4 original = texture(inputImg, uv);
            
            // Mix the original image with the blurred version using the edge mask
            // The edges become blurred, while non-edges stay sharp.
            vec3 col = mix(original.rgb, blurCol, mask);
            
            // Output
            acFragColor = vec4(col, original.a);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
