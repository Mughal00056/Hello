#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float roundness;
uniform float feather;
uniform float strength;
uniform float tint;
uniform vec4 overlaycolor;
uniform bool punchout;
vec2 acScreenNorm;
vec2 acLayerNorm;


        void acEffectMain() {

            vec2 st = acLayerNorm;
            st -= vec2(0.5,0.5);
            st *= 2.;
            st /= (scale+(feather/4.0));

            float n = roundness+1.;
            float d = pow(abs(st.x),n)+pow(abs(st.y),n);
            float p = smoothstep(1.-feather,1.,d);

            vec4 color = texture(inputImg,acScreenNorm.st);
            vec4 darkColor = color;
            darkColor.rgb *= darkColor.rgb;
            darkColor.rgb = mix(darkColor.rgb,overlaycolor.rgb*color.a,tint);
            if(punchout) {
                acFragColor = mix(color,vec4(0.),p*strength);
            } else {
                acFragColor = mix(color,darkColor,p*strength);
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
