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
uniform bool punchout;
uniform bool screenSpace;
vec2 acScreenNorm;
vec2 acLayerNorm;


        void acEffectMain() {
            vec4 frontColor = texture(inputImg,acScreenNorm);
            vec4 backColor = color * alpha;
            if( !screenSpace ) {
                float insideLayer = step(0.0,acLayerNorm.x) * step(acLayerNorm.x,1.0) * step(0.0,acLayerNorm.y) * step(acLayerNorm.y,1.0);
                backColor *= insideLayer;
            }
            if( punchout ) {
                acFragColor = backColor*(1.-frontColor.a);
            } else {
                acFragColor = backColor*(1.-frontColor.a)+frontColor;
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
