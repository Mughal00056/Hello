#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float seed;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;


        float rand(vec2 co)
        {
            float a = 719.310;
            float b = 178.233;
            float c = 33758.5453;
            float dt= dot(co.xy ,vec2(a,b));
            float sn= mod(dt,3.14);
            return fract(sin(sn) * c);
        }

        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec2 st = floor((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/acLayerSize;
            //float c = overshoot; //clampRange? 1.0 : 2.0;
            float t = seed*3197.3791;
            t = mod(t,2.8)+2.7;
            float r = rand( st*t );
            r = step(amount,r);
            acFragColor = texColor*r;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acEffectMain();
}
