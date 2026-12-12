#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float progress;
uniform float crossfadeLength;
uniform float textureZoom;
uniform bool invert;
uniform vec4 bgColor;
uniform float bgStrength;
vec2 acScreenNorm;
vec2 acScreenSize;

        // Crossfade Noise Wipe (manual progress, no auto time)
        // Procedural version: single input and procedural noise

        void acEffectMain(){
            vec2 res = acScreenSize;
            vec2 fragCoord = acScreenNorm * res;
            vec2 uv = fragCoord / res;

            // Progress with crossfade window
            float pr = progress * (1.0 + crossfadeLength) - crossfadeLength;

            // Optionally invert
            if (invert) {
                pr = 1.0 - (progress * (1.0 + crossfadeLength) - crossfadeLength);
            }

            // Mask along X
            float mask = smoothstep(uv.x - crossfadeLength, uv.x, pr);

            // Procedural value noise (cheap hash-based)
            float n = fract(sin(dot(floor(uv * textureZoom * 1024.0), vec2(12.9898,78.233))) * 43758.5453);
            float m = clamp(n * mask + mask, 0.0, 1.0);

            // Input and background color
            vec3 a = texture(inputImg, uv).rgb;
            vec3 b = bgColor.rgb;

            vec3 col = mix(a, b, m * bgStrength);
            acFragColor = vec4(col, 1.0);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
