#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform float angle;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {
            vec2 texelSize = 1.0 / getTexSize(vec2(textureSize(inputImg,0)));
            float rad = angle * 0.0174533;
            vec2 velocity = vec2(cos(rad)*strength,-sin(rad)*strength);
            //velocity *= acPreviewSize * texelSize;
            velocity.x *= acScreenSize.y / acScreenSize.x;
            float speed = length(velocity / texelSize);
            int nSamples = int(clamp(speed, 1.01, 100.01));
            vec4 outColor = texture(inputImg,acScreenNorm.st);
            for(int i=1; i<nSamples; i++ ) {
                vec2 offset = velocity * (float(i) / float(nSamples - 1) - 0.5);
                vec2 sampleCoord = acScreenNorm.st-offset;
                float insideTexture = step(0.0,sampleCoord.x) * step(sampleCoord.x,1.0) * step(0.0,sampleCoord.y) * step(sampleCoord.y,1.0);
                outColor += texture(inputImg, sampleCoord) * insideTexture;
            }
            acFragColor = outColor/float(nSamples);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
