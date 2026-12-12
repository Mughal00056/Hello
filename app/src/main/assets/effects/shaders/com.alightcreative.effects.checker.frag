#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 position;
uniform float amount;
uniform float stretch;
uniform vec4 color;
uniform bool punchout;
uniform float angle;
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
                st -= (position/1200.0);
            } else {
                st = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/length(acLayerSize)-(position/1200.0);
            }
            
            //st.y *= stretch;
            float a = angle * 0.0174533;
            st *= mat2(
                sin(a), -cos(a),
                cos(a), sin(a)
            );
            float px = floor(st.x*amount);
            float py = floor(st.y*amount/stretch);
            float p = step(mod(px+py,2.0),0.5);
            //p = smoothstep(0.5+smoothing/2.0,0.5,p)*smoothstep(0.0,smoothing/0.2,p);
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
