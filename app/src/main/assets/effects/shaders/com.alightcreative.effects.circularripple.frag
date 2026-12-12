#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 centerPoint;
uniform float frequency;
uniform float strength;
uniform float phase;
uniform float radius;
uniform float feather;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerCenterNorm;


        const float PI = 3.14159;

        void acEffectMain() {

            vec2 st = acScreenNorm;
            vec2 center = centerPoint/1000. * vec2(-1.,1.);

            float featherSize = radius*0.5*feather;
            float innerRadius = max(0.0,radius-featherSize);
            float outerRadius = max(innerRadius+0.00001,radius+featherSize);

            st -= acLayerCenterNorm-center;

            st.y *= (acScreenSize.y/acScreenSize.x);

            float dist = length(st);

            float damping = smoothstep(outerRadius,innerRadius,dist);

            vec2 offset = sin((dist*frequency*PI*2.0)+(phase*PI*2.0))*strength/2.0 * normalize(st) * damping;

            st += offset;

            st.y /= (acScreenSize.y/acScreenSize.x);

            st += acLayerCenterNorm-center;

            acFragColor = texture(inputImg,st);

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
