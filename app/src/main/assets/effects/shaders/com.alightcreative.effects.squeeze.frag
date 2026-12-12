#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        vec2 l2s( vec2 v ) {
            return (vec4(v,0.,1.)*acLayerToScreen).xy;
        }

        void acEffectMain() {
            vec2 st = acLayerNorm;

            float str = strength/2.0;

            st -= 0.5;
            st *= 2.0;

            float xdiv = 1. + (1.-pow(abs(st.y), 2.0))*-str;
            float ydiv = 1. + (1.-pow(abs(st.x), 2.0))*str;
            xdiv = clamp(xdiv, 0., 2. );
            ydiv = clamp(ydiv, 0., 2. );
            st.x /= xdiv;
            st.y /= ydiv;

            st /= 2.0;
            st += 0.5;

            //float inside = step(0.,st.x) * step(st.x,1.) * step(0.,st.y) * step(st.y,1.);

            acFragColor = texture(inputImg,l2s(st));
            //acFragColor = mix(vec4(xdiv,ydiv,0.5,1.0), texture(inputImg,l2s(st)), 0.5);// * inside;
        }

    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
