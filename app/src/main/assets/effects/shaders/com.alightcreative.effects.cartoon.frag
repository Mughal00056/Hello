#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform vec4 outline_color;
vec2 acScreenNorm;
vec2 acScreenSize;


        #define OUTLINE_BIAS -.5
        #define OUTLINE_POWER 1.
        #define PRECISION 6.

        void acEffectMain()
        {
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec4 p = pow(texColor, vec4(2.2));
            vec4 s = pow(texture(inputImg, acScreenNorm + vec2(0.5, 0.5) / acScreenSize), vec4(2.2));
            float l = clamp(pow(length(p-s),OUTLINE_POWER)*strength+OUTLINE_BIAS,0.,1.);
            p = floor(pow(p,vec4(1./2.2))*(PRECISION+.999))/PRECISION;
            vec4 outColor = mix(p,outline_color,l);
            acFragColor = vec4(outColor.rgb,texColor.a);
        }
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
