#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float yspace;
uniform float yamp;
uniform float xspace;
uniform float xamp;
uniform float phase;
vec2 acScreenNorm;
vec2 acScreenSize;


        void acEffectMain() {

            vec2 st = acScreenNorm.xy*acScreenSize;
            vec2 offs = vec2(
                sin((st.y+phase)/yspace)*yamp,
                sin((st.x+phase)/xspace)*xamp
            );
            acFragColor = texture(inputImg,(st+offs)/acScreenSize);

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
