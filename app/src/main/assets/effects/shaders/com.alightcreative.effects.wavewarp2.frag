#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float phase;
uniform float a1d;
uniform float m1;
uniform float m2;
uniform float a2d;
uniform float damping;
uniform float dampingSpace;
uniform float dampingOrigin;
uniform bool screenSpace;
vec2 acScreenNorm;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        void acEffectMain() {

            float a1 = a1d * 0.0174533;
            float a2 = (a1d+a2d) * 0.0174533;

            vec2 st;
            if( screenSpace ) {
                st = acScreenNorm;
            } else {
                st = acLayerNorm;
            }

            vec2 raw_v = vec2(cos(a1),-sin(a1));
            float raw_p = dot(st,raw_v);
            float space_damp = 1.0;
            if( dampingSpace < 0.0 ) {
                space_damp = 1.0 - ( clamp(abs(raw_p-dampingOrigin),0.0,1.0) * (0.0-dampingSpace));
            } else if( dampingSpace > 0.0 ) {
                space_damp = 1.0 - ( (1.0 - clamp(abs(raw_p-dampingOrigin),0.0,1.0) ) * dampingSpace);
            }

            float space = m1 * space_damp;

            vec2 v = vec2(cos(a1),-sin(a1)) * space;
            float p = dot(st,v);

            float ddist = abs(p/space);

            float damp = 1.0;
            if( damping < 0.0 ) {
                damp = 1.0 - ( clamp(abs(ddist-dampingOrigin),0.0,1.0) * (0.0-damping));
            } else if( damping > 0.0 ) {
                damp = 1.0 - ( (1.0 - clamp(abs(ddist-dampingOrigin),0.0,1.0) ) * damping);
            }

            vec2 offs = vec2(cos(a2),-sin(a2)) * (m2*damp)/100.0;
            offs *= sin(p+phase*6.28318);

            //if( !screenSpace ) {
            //    st = (vec4(st,0.0,1.0) * acLayerToScreen).xy;
            //}
            vec4 texColor = texture(inputImg, acScreenNorm+offs);
            acFragColor = texColor; //vec4(ddist*texColor.a,texColor.gba);


            //mat2 rot = mat2(
            //    cos(a), -sin(a),
            //    sin(a), cos(a)
            //);
            //
            //vec2 st = acLayerNorm;
            //st += sin((st*rot).y*freq+phase)*mag;
            //acFragColor = texture(inputImg,(vec4(st,0.0,1.0)*acLayerToScreen).xy);

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
