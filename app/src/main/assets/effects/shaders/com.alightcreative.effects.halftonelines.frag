#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float strength;
uniform float angle;
uniform float phase;
uniform vec4 color1;
uniform vec4 color2;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerCenterNorm;


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        void acEffectMain() {

            float rad = angle * 0.0174533;
            mat2 rot = mat2(cos(rad),-sin(rad),sin(rad),cos(rad));
            mat2 invrot = mat2(cos(-rad),-sin(-rad),sin(-rad),cos(-rad));

            vec2 st = acScreenNorm;

            st -= acLayerCenterNorm;
            st.y *= (acScreenSize.y/acScreenSize.x);
            st *= rot;

            float dist = mod(st.y*amount+phase,1.);

            if( dist < 0.5 ) {
                dist = -dist;
            } else {
                dist = 1.0-dist;
            }

            float absDist = abs(dist);

            dist /= amount;

            st.y += dist;

            st *= invrot;
            st.y /= (acScreenSize.y/acScreenSize.x);
            st += acLayerCenterNorm;

            vec4 samp = texture(inputImg,st);
            float lum = dot( samp.rgb, luminanceWeighting );

            float p = smoothstep( 0.4,0.6, lum + (1.-samp.a) + absDist + strength - 0.5);

            vec4 texColor = texture(inputImg,acScreenNorm);

            //vec4 color1 = vec4(0., 0., 0., 1.);
            //vec4 color2 = vec4(1., 1., 1., 1.);

            vec4 outColor = mix( color1, color2, p ) * texColor.a;

            acFragColor = outColor;

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
