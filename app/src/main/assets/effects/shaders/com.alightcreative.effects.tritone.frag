#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 highlights;
uniform vec4 midtones;
uniform vec4 shadows;
uniform float blend;
vec2 acScreenNorm;

    void acEffectMain() {
        vec2 uv = acScreenNorm;
        vec4 src = texture(inputImg, uv);
        
        // 1. Calculate Luminance (standard weights for grayscale)
        float lum = dot(src.rgb, vec3(0.299, 0.587, 0.114));
        
        // 2. Map colors based on luminance
        vec3 tritoneCol;
        if (lum < 0.5) {
            // Map Shadows to Midtones
            tritoneCol = mix(shadows.rgb, midtones.rgb, lum * 2.0);
        } else {
            // Map Midtones to Highlights
            tritoneCol = mix(midtones.rgb, highlights.rgb, (lum - 0.5) * 2.0);
        }
        
        // 3. Blend with original
        vec3 finalCol = mix(tritoneCol, src.rgb, blend);
        
        // 4. Output with original alpha
        acFragColor = vec4(finalCol, 1.0) * src.a;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
