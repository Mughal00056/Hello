#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float size;
uniform float stretch;
uniform float seed;
uniform float fade;
uniform vec2 offset;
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
            float t = seed*3197.3791;
            t = mod(t,2.8)+2.7;
            float tileSize = min(acLayerSize.x, acLayerSize.y)/size;
            st.x *= acLayerSize.x/acLayerSize.y;
            st -= offset/1000.0;
            st *= tileSize;
            vec2 scaleVec;
            if( stretch < 0.0 ) {
                st.x /= 1.0-stretch;
            } else {
                st.y /= 1.0+stretch;
            }
            st = floor(st);

            // st.x /= stretch;
            // st /= tileSize;
            // st += offset/1000.0;
            // st.x /= acLayerSize.x/acLayerSize.y;

            float r = rand( st*t );
            //r = step(amount,r);
            //float scale = 1.0/(1.0+fade);
            //r = smoothstep(amount*scale, (amount+fade)*scale, r);
            float adjFade = max(fade,0.00001);
            float adjAmount = amount;
            adjAmount -= 0.5;
            adjAmount *= 1.0+(adjFade*2.0);
            adjAmount += 0.5;
            r = smoothstep(adjAmount-adjFade, adjAmount+adjFade, r);
            acFragColor = texColor*r;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acEffectMain();
}
