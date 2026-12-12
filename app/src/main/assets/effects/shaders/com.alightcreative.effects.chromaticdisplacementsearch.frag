#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 beamCenter;
uniform float beamWidth;
uniform float beamFeather;
uniform float dispDist;
uniform float angle;
uniform float beamIntensity;
vec2 acScreenNorm;

        // Chromatic Displacement Search
        // Single-pass RGB displacement with soft-edged scanning beam

        void acEffectMain() {
            vec2 uv = acScreenNorm;

            // Beam mask (horizontal band by default)
            vec2 d = uv - beamCenter;
            float halfW = beamWidth * 0.5;
            float mask = smoothstep(halfW + beamFeather, halfW - beamFeather, abs(d.x));
            float weight = mask * beamIntensity;

            // Displacement vector
            vec2 offset = vec2(cos(angle), sin(angle)) * dispDist * weight;

            // Sample shifted channels
            vec4 colR = texture(inputImg, uv + offset);
            vec4 colG = texture(inputImg, uv);
            vec4 colB = texture(inputImg, uv - offset);

            // Assemble RGB from displaced samples
            vec4 displaced = vec4(colR.r, colG.g, colB.b, colG.a);

            // Original acSample
            vec4 original = texture(inputImg, uv);

            // Blend original and displaced inside the beam
            acFragColor = mix(original, displaced, weight);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
