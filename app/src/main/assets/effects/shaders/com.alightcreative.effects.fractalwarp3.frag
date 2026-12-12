#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 offs;
uniform vec2 parr;
uniform float mag;
uniform float scale;
uniform float intensity;
uniform bool screenSpace;
uniform float octaves;
vec2 acScreenNorm;
vec2 acLayerNorm;
vec2 acScreenSize;
vec2 acLayerSize;
mat4 acLayerToScreen;



        float random (in vec2 st) {
            return fract(sin(dot(st.xy,
                                 vec2(12.9898,78.233)))*
                43758.5453123);
        }

        // Based on Morgan McGuire @morgan3d
        // https://www.shadertoy.com/view/4dS3Wd
        float noise (vec2 st) {
            vec2 i = floor(st);
            vec2 f = fract(st);

            // Four corners in 2D of a tile
            float a = random(i);
            float b = random(i + vec2(1.0, 0.0));
            float c = random(i + vec2(0.0, 1.0));
            float d = random(i + vec2(1.0, 1.0));

            vec2 u = f * f * (3.0 - 2.0 * f);

            return mix(a, b, u.x) +
                    (c - a)* u.y * (1.0 - u.x) +
                    (d - b) * u.x * u.y;
        }

        float fbm (vec2 st, vec2 parallax, int octaveCount, float intens) {
            // Initial values
            float value = 0.;
            float amplitude = 0.5;
            float frequency = 0.;
            //
            // Loop of octaves
            for (int i = 0; i < octaveCount; i++) {
                value += amplitude * noise(st);
                st *= 2.0;
                st += parallax;
                amplitude *= intens;
            }
            return value;
        }


        void acEffectMain() {

            vec2 st;
            if( screenSpace ) {
                st = acScreenNorm;
                st.x *= acScreenSize.x/acScreenSize.y;
            } else {
                st = acLayerNorm;
                st.x *= acLayerSize.x/acLayerSize.y;
            }

            st += offs/1000. * vec2(-1.,1.); //vec2(offsx,offsy);

            vec2 parallax = parr/200. * vec2(-1.,1.); //vec2(parrx, parry);

            float dx = fbm( (st-vec2(0.5,0.5))*3.0*scale+vec2(0.5,0.5), parallax, int(octaves), intensity);
            float dy = fbm( ((st+vec2(25.3,12.9))-vec2(0.5,0.5))*3.0*scale+vec2(0.5,0.5), parallax, int(octaves), intensity);

            vec2 acSample;
            if( screenSpace ) {
                acSample = acScreenNorm;
            } else {
                acSample = acLayerNorm;
            }
            acSample = acSample + vec2(dx-0.5,dy-0.5) * mag;

            if( !screenSpace ) {
                acSample = (vec4(acSample,0.0,1.0) * acLayerToScreen).st;
            }

            vec4 texColor = texture(inputImg,acSample);

            acFragColor = texColor;

            //vec4 rcolor = mix(color1,color2,);
            //rcolor *= texColor.a;
            //acFragColor = rcolor + texColor*(1.0-rcolor.a);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
