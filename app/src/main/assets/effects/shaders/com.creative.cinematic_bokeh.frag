#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int blurShape;
uniform float blurWidth;
uniform float blurHeight;
uniform float blurRadius;
uniform float highlightThreshold;
uniform float highlightGain;
uniform float quality;
vec2 acScreenNorm;
vec2 acScreenSize;

        const float GOLDEN_ANGLE = 2.39996323;
        const float PI = 3.14159265;

        void acEffectMain() {
            vec2 uv = acScreenNorm;
            float aspect = acScreenSize.x / acScreenSize.y;
            
            float r = blurRadius;
            float iterations = float(quality);
            
            vec3 acc = vec3(0.0);
            float tot = 0.0;
            
            // Polygon mapping function
            float sides = float(blurShape);
            
            for (int i = 0; i < 128; i++) 
            {
                if (float(i) >= iterations) break;

                float fi = float(i);
                float theta = fi * GOLDEN_ANGLE;
                float rad = sqrt(fi) / sqrt(iterations);
                
                // Shape modulation
                if (sides > 2.5) {
                    float deg = 2.0 * PI / sides;
                    rad *= 1.0 / cos(mod(theta, deg) - deg * 0.5);
                }

                vec2 off = vec2(cos(theta), sin(theta));
                
                // Anamorphic scaling and aspect correction
                vec2 offset = off * rad * r;
                offset.x *= blurWidth / aspect;
                offset.y *= blurHeight;
                
                vec3 col = texture(inputImg, uv + offset).rgb;
                
                // Professional highlight blooming
                float lum = dot(col, vec3(0.299, 0.587, 0.114));
                float weight = pow(max(0.0, (lum - highlightThreshold) / (1.0 - min(0.99, highlightThreshold))), highlightGain) + 0.01;
                
                acc += col * weight;
                tot += weight;
            }
            
            vec3 finalCol = acc / tot;
            acFragColor = vec4(finalCol, 1.0);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
