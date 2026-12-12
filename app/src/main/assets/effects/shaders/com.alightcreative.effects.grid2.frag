#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 position;
uniform float spacing;
uniform float width;
uniform vec4 color;
uniform bool punchout;
uniform float smoothing;
uniform bool screenSpace;
vec2 acScreenNorm;
vec2 acLayerNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;
mat4 acLayerToScreen;


        vec2 l2s( vec2 v ) {
            return (vec4(v,0.,1.)*acLayerToScreen).xy;
        }

        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec2 st;
            if(screenSpace) {
                //st = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/length(acLayerSize);
                st = acScreenNorm;
                st.x *= acScreenSize.x/acScreenSize.y;
                st.y = 1. - st.y;
            } else {
                st = acLayerNorm;
                st.x *= acLayerSize.x/acLayerSize.y;
                st.y = 1. - st.y;
            }
            st -= 0.5;
            st -= position/1000.;

            float px = mod( st.x, spacing ) / spacing;
            float py = mod( st.y, spacing ) / spacing;

            px = 1.- abs(px - 0.5)*2.;
            py = 1.- abs(py - 0.5)*2.;

            float w = clamp(width/spacing,0.,1.);
            float s = w*smoothing;

            s = mix(s,max(s,0.5*w),smoothstep(0.012,0.01,width));
            s = mix(s,max(s,w),smoothstep(0.006,0.005,width));

            //px = smoothstep(w,w-s,px)*smoothstep(0.0,s,px);
            //py = smoothstep(w,w-s,py)*smoothstep(0.0,s,py);

            px = smoothstep(1.-w-s, 1.-w+s,px);
            py = smoothstep(1.-w-s, 1.-w+s,py);

            float p = max(px,py);

            vec4 c = color * p;
            if( punchout ) {
                acFragColor = texColor * (1.0-p);
            } else {
                float alpha = c.a*texColor.a;
                acFragColor = c*alpha + (texColor*(1.0-alpha));
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
