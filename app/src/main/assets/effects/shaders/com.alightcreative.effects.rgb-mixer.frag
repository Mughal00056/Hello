#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 rmix;
uniform vec4 gmix;
uniform vec4 bmix;
uniform float gamma;
uniform float offset;
vec2 acScreenNorm;
#define saturate(x) clamp((x),0.0,1.0)



        void acEffectMain() {
        
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec3 rgb = texColor.rgb / max(texColor.a,0.00001);
            vec4 result = rgb.r * rmix + rgb.g * gmix + rgb.b * bmix;
            result.rgb = pow(result.rgb,vec3(1.0/gamma));
            result.rgb += offset;
            acFragColor = vec4(saturate(result.rgb),1.)*texColor.a;
        
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
