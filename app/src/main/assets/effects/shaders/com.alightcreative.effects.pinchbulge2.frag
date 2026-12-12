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
uniform float radius;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerCenterNorm;


        void acEffectMain() {
            vec2 UV = acScreenNorm;
            vec2 center = acLayerCenterNorm-(centerPoint/1000. * vec2(-1.,1.));

            UV -= center;
            UV.x *= acScreenSize.x / acScreenSize.y;
            float dist = length(UV);
            if ( dist < radius ) {
                float p = dist / radius;
                if(strength > 0.) {
                    UV *= mix(1.0, smoothstep(0.0, radius / dist, p), strength * 0.75);
                } else {
                    UV *= mix(1.0, pow(p, 1.0 + strength * 0.75) * radius / dist, 1.0 - p);
                }
            }
            UV.x /= acScreenSize.x / acScreenSize.y;
            UV += center;

            acFragColor = texture(inputImg,UV);

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
