#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float stepCount;
uniform float offset;
vec2 acScreenNorm;


        void acEffectMain() {
            float actualOffset = offset + 0.05;
            vec4 texColor = texture(inputImg,acScreenNorm);
            texColor.rgb *= stepCount;
            texColor.rgb += actualOffset;
            texColor.rgb = floor(texColor.rgb);
            texColor.rgb -= actualOffset;
            texColor.rgb /= stepCount;
            acFragColor = texColor;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
