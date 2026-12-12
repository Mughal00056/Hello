#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float f1;
uniform float f2;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        void acEffectMain() {

            vec4 texColor = texture(inputImg,(vec4(mod(acLayerNorm,vec2(1.0,1.0)),0.0,1.0)*acLayerToScreen).xy);
            float p = step(0.0,acLayerNorm.x) * step(acLayerNorm.x,1.0) * step(0.0,acLayerNorm.y) * step(acLayerNorm.y,1.0);
            //vec4 overlay = vec4(1.0,0.5,0.0,1.0) * p;
            vec4 overlay = vec4(acLayerNorm,p,1.0) * 0.5;
            acFragColor = overlay + texColor*(1.0-overlay.a);

        }

    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
