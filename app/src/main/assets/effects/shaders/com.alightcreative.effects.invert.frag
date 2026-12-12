#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform bool invertRed;
uniform bool invertGreen;
uniform bool invertBlue;
vec2 acScreenNorm;


        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            lowp float r = texColor.r;
            lowp float g = texColor.g;
            lowp float b = texColor.b;
            lowp float a = texColor.a;
            if(invertRed)   r = a-r;
            if(invertGreen) g = a-g;
            if(invertBlue)  b = a-b;
            acFragColor = vec4(r,g,b,a);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
