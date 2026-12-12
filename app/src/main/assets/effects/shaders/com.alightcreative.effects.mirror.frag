#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int type;
uniform int blendMode;
uniform float alpha;
uniform float offset;
vec2 acScreenNorm;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        vec2 l2s( vec2 v ) {
            return (vec4(v,0.,1.)*acLayerToScreen).xy;
        }

        void acEffectMain() {
            vec2 st = acLayerNorm;

            vec4 texColor = texture(inputImg,acScreenNorm);

            if( type==1 ) {
                st.y = 1.-st.y;
                st.y += offset;
            } else {
                st.x = 1.-st.x;
                st.x += offset;
            }

            vec4 color = texture(inputImg,l2s(st));

            vec4 result;
            if( blendMode==1 ) {
                result = vec4((texColor.rgb/max(texColor.a,1e-5))*color.rgb,1.0) * texColor.a;
            } else if( blendMode==2 ) {
                result = vec4( 1.-((1.-(texColor.rgb/max(texColor.a,1e-5)))*(1.-color.rgb)),1.0) * texColor.a;
            } else if( blendMode==3 ) {
                result = texColor * (1.-color.a) + color;
            } else if( blendMode==4 ) {
                result = color * (1.-texColor.a) + texColor;
            } else {
                result = color;
            }

            acFragColor = mix(texColor,result,alpha);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
