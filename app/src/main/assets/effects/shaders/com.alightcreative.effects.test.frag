#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
vec2 acScreenNorm;


        void acEffectMain() {
            int from = -max(1,int(strength));
            int to = max(1,int(strength));
            vec4 outColor = vec4(0.0);
            for(int i=from; i<to; i++ ) {
                vec4 texColor = texture(inputImg,vec2(acScreenNorm.s + float(i)*(1.0/1280.0),acScreenNorm.t));
                //lowp float r = texColor.r;
                //lowp float g = texColor.g;
                //lowp float b = texColor.b;
                outColor += texColor;
            }
            acFragColor = outColor/(float(to)*2.0);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
