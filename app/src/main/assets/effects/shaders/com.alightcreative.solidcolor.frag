#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 color;
uniform float alpha;
uniform int blendMode;
vec2 acScreenNorm;


        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec4 result;
            if( blendMode==1 ) {
                result = vec4((texColor.rgb/max(texColor.a,1e-5))*color.rgb,1.0) * texColor.a;
            } else if( blendMode==2 ) {
                result = vec4( 1.-((1.-(texColor.rgb/max(texColor.a,1e-5)))*(1.-color.rgb)),1.0) * texColor.a;
            } else {
                result = vec4(color.rgb,1.0)*texColor.a;
            }
            acFragColor = mix(texColor,result,alpha);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
