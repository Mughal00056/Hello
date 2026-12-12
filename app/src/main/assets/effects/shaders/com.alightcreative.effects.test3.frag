#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
vec2 acScreenNorm;


        void acEffectMain() {
            acFragColor = texture(inputImg,acScreenNorm)*((sin(acTime)+1.0)/2.0);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
