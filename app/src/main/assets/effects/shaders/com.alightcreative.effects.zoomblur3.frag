#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 centerPoint;
uniform float strength;
uniform bool adaptive;
vec2 acScreenNorm;
vec2 acLayerNorm;
vec2 acScreenSize;
mat4 acLayerToScreen;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {
            vec2 texelSize = 1.0 / getTexSize(vec2(textureSize(inputImg,0)));
            vec2 center = vec2(0.5 + centerPoint.x/500., 0.5 - centerPoint.y/500.);
            vec2 v = acScreenNorm.st - (vec4(center,0.0,1.0) * acLayerToScreen).xy;
            float speed = length(strength / 2.0 / texelSize);
            if(adaptive)
                speed *= length( acLayerNorm.st - center );
            else
                speed *= smoothstep( 0.0, length(texelSize)*5.0, length( acLayerNorm.st - center ));
            int nSamples = int(clamp(speed, 1.01, 100.01));
            vec4 outColor = texture(inputImg,acScreenNorm.st);
            vec2 vnorm = normalize(v)*texelSize*speed;
            vec2 offsetScale = vec2(1., 1.);
            if( acScreenSize.y > acScreenSize.x ) {
                offsetScale.x *= acScreenSize.x / acScreenSize.y;
            } else {
                offsetScale.y *= acScreenSize.y / acScreenSize.x;
            }

            for(int i=1; i<nSamples; i++ ) {
                vec2 offset = vnorm * (float(i) / float(nSamples - 1) - 0.5);
                offset *= offsetScale;

                outColor += texture(inputImg, acScreenNorm.st-offset);
            }
            acFragColor = outColor/float(nSamples);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
