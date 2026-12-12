#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float redGamma;
uniform float greenGamma;
uniform float blueGamma;
uniform float masterContrast;
vec2 acScreenNorm;

        void acEffectMain() {
            vec4 texColor = texture(inputImg, acScreenNorm);
            vec3 col = texColor.rgb;

            // Apply Gamma Curve per channel
            col.r = pow(max(col.r, 0.0), redGamma);
            col.g = pow(max(col.g, 0.0), greenGamma);
            col.b = pow(max(col.b, 0.0), blueGamma);

            // Apply Master Contrast
            col = (col - 0.5) * masterContrast + 0.5;

            // Clamp values
            col = clamp(col, 0.0, 1.0);

            acFragColor = vec4(col, texColor.a);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
