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
uniform float blackWeight;
uniform float angle;
uniform float phase;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerCenterNorm;


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        float halftone(float a, vec4 mask) {

            float rad = a * 0.0174533;
            mat2 rot = mat2(cos(rad),-sin(rad),sin(rad),cos(rad));
            mat2 invrot = mat2(cos(-rad),-sin(-rad),sin(-rad),cos(-rad));

            vec2 st = acScreenNorm;

            st -= acLayerCenterNorm;
            st.y *= (acScreenSize.y/acScreenSize.x);
            st *= rot;

            // Y Distance

            float distY = mod(st.y*amount,1.);

            if( distY < 0.5 ) {
                distY = -distY;
            } else {
                distY = 1.0-distY;
            }

            float absDistY = abs(distY);

            distY /= amount;

            // X Distance

            float xoffs = step(1.,mod(st.y*amount+0.5,2.)) * phase;

            float distX = mod(st.x*amount+xoffs,1.);

            if( distX < 0.5 ) {
                distX = -distX;
            } else {
                distX = 1.0-distX;
            }

            float absDistX = abs(distX);

            distX /= amount;

            // Sampling

            st.y += distY;
            st.x += distX;

            st *= invrot;
            st.y /= (acScreenSize.y/acScreenSize.x);
            st += acLayerCenterNorm;

            vec4 samp = texture(inputImg,st);

            // CMYK

            float k = min(1.-samp.r, min(1.-samp.g, 1.-samp.b)) * blackWeight;
            float c = k>=1.0 ? 0.0 : ((1.0 - samp.r) - k) / (1.0-k);
            float m = k>=1.0 ? 0.0 : ((1.0 - samp.g) - k) / (1.0-k);
            float y = k>=1.0 ? 0.0 : ((1.0 - samp.b) - k) / (1.0-k);

            vec4 cmyk = vec4(c,m,y,k);

            float lum = length(cmyk*mask) / length(mask);

            float dist = length(vec2(absDistX,absDistY));
            float radius = strength*2.0;

            float mag = max(0., radius-dist);

            float p = smoothstep( 0.4,0.6, mag*lum) * samp.a;

            return p;
        }

        void acEffectMain() {

            float c = halftone(angle+15., vec4(1., 0., 0., 0.));
            float m = halftone(angle+75., vec4(0., 1., 0., 0.));
            float y = halftone(angle+0., vec4(0., 0., 1., 0.));
            float k = halftone(angle+45., vec4(0., 0., 0., 1.));

            vec4 texColor = texture(inputImg,acScreenNorm);

            vec4 outColor = vec4(1.-c-k, 1.-m-k, 1.-y-k, 1.) * texColor.a;

            acFragColor = outColor;

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
