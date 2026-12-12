#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform float radius;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {

            vec2 st = acScreenNorm;
            vec2 fragSize = vec2(1.)/getTexSize(vec2(textureSize(inputImg,0))) * radius;
            vec4 w  = texture(inputImg, vec2(acScreenNorm.x - fragSize.x, acScreenNorm.y) );
            vec4 e  = texture(inputImg, vec2(acScreenNorm.x + fragSize.x, acScreenNorm.y) );
            vec4 n  = texture(inputImg, vec2(acScreenNorm.x, acScreenNorm.y + fragSize.y) );
            vec4 s  = texture(inputImg, vec2(acScreenNorm.x, acScreenNorm.y - fragSize.y) );
            vec4 texColor = texture(inputImg, acScreenNorm);

            float centerWeight = 1. + strength*4.;
            float sideWeight = -strength;

            acFragColor = n*sideWeight + s*sideWeight + e*sideWeight + w*sideWeight + texColor*centerWeight;

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
