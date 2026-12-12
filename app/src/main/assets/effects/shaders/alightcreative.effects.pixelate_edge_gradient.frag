#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float pixelSize;
uniform vec4 color1;
uniform vec4 color2;
uniform vec4 color3;
uniform float edgeThresh;
uniform float gradientBias;
vec2 acScreenNorm;

        // Pixelate Edge Detection with 3-Color Gradient
        vec3 rgb2gray(vec3 c) { return vec3(dot(c, vec3(0.299, 0.587, 0.114))); }
        void acEffectMain() {
            vec2 uv = acScreenNorm;
            float p = pixelSize;
            vec2 pixUV = floor(uv / p) * p + 0.5 * p;
            // Pixelate acSample
            vec4 pixCol = texture(inputImg, pixUV);

            // Sobel edge detection (on pixelated image)
            float s = p * 1.0;
            float gx = 0.0;
            float gy = 0.0;
            float k[9];
            k[0] = -1.0; k[1] = 0.0; k[2] = 1.0;
            k[3] = -2.0; k[4] = 0.0; k[5] = 2.0;
            k[6] = -1.0; k[7] = 0.0; k[8] = 1.0;
            float l[9];
            l[0] = -1.0; l[1] = -2.0; l[2] = -1.0;
            l[3] = 0.0;  l[4] = 0.0;  l[5] = 0.0;
            l[6] = 1.0;  l[7] = 2.0;  l[8] = 1.0;
            int idx = 0;
            for (int y = -1; y <= 1; ++y) {
                for (int x = -1; x <= 1; ++x) {
                    vec2 o = vec2(float(x), float(y)) * s;
                    float gray = rgb2gray(texture(inputImg, pixUV + o).rgb).r;
                    gx += gray * k[idx];
                    gy += gray * l[idx];
                    idx++;
                }
            }
            float edge = sqrt(gx * gx + gy * gy);
            edge = smoothstep(edgeThresh, 1.0, edge);

            // 3-color gradient mapping
            float gradBias = gradientBias;
            vec3 gradCol = mix(color1.rgb, color2.rgb, smoothstep(0.0, gradBias, edge));
            gradCol = mix(gradCol, color3.rgb, smoothstep(gradBias, 1.0, edge));

            acFragColor = vec4(gradCol, 1.0);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
