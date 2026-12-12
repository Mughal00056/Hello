#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float width;
uniform float angle;
uniform float phase;
uniform vec4 color;
uniform bool punchout;
uniform float smoothing;
uniform bool screenSpace;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;


        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec2 st;
            if(screenSpace) {
                st = acScreenNorm;
                st.y = 1.0  - st.y;
                st -= 0.5;
                st.x *= acScreenSize.x/acScreenSize.y;
            } else {
                st = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/length(acLayerSize);
            }
            //st /= st.y;
            //st /= acLayerSize.y;
            float a = angle * 0.0174533;
            st *= mat2(
                sin(a), -cos(a),
                cos(a), sin(a)
            );
            float p = mod(st.x*amount+phase,1.0);
            p = smoothstep(width,width-smoothing,p)*smoothstep(0.0,smoothing,p);
            vec4 c = color * p;
            if( punchout ) {
                acFragColor = texColor * (1.0-p);
            } else {
                c *= texColor.a;
                acFragColor = c + (texColor*(1.0-c.a));
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acEffectMain();
}
