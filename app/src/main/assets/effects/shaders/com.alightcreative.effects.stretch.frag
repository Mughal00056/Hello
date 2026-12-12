#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float angle;
uniform bool contentOnly;
vec2 acScreenNorm;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        void acEffectMain() {
            float rad = angle * 0.0174533;
            mat2 rot = mat2(cos(rad),-sin(rad),sin(rad),cos(rad));
            mat2 invrot = mat2(cos(-rad),-sin(-rad),sin(-rad),cos(-rad));
            vec2 sampleCoord = ((((acLayerNorm - 0.5) * rot) * vec2((1.0/scale), 1.0)) * invrot) + 0.5;
            sampleCoord = (vec4(sampleCoord,0.0,1.0) * acLayerToScreen).xy;
            if( contentOnly ) {
                vec4 texColor = texture(inputImg,acScreenNorm);
                vec4 newColor = texture(inputImg,sampleCoord) * texColor.a;
                acFragColor = newColor + (texColor * (1.0-newColor.a));
            } else {
                acFragColor = texture(inputImg,sampleCoord);
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
