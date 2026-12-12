#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 color;
uniform float clipLow;
uniform float clipHigh;
uniform float gamma;
uniform bool invert;
vec2 acScreenNorm;
#define saturate(x) clamp((x),0.0,1.0)


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        void acEffectMain() {
        
            vec4 texColor = texture(inputImg,acScreenNorm);
            float luminance = dot(texColor.rgb/max(0.000001,texColor.a), luminanceWeighting);
            float p = saturate((luminance-clipLow)/(max(1.-clipHigh,clipLow+0.0001)-clipLow));
            p = pow(p,1.0/gamma);
            if(invert) p = 1.-p;
            p *= texColor.a;
            acFragColor = color * p;
        
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
