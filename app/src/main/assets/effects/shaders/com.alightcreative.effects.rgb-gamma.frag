#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float redGamma;
uniform float greenGamma;
uniform float blueGamma;
vec2 acScreenNorm;



        void acEffectMain() {
        
            vec4 texColor = texture(inputImg,acScreenNorm);
            texColor.rgb = pow(texColor.rgb,vec3(1.0/redGamma,1.0/greenGamma,1.0/blueGamma));
            acFragColor = texColor;
        
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
