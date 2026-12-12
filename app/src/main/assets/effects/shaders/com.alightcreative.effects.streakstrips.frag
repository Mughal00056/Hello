#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float amount;
uniform float angle;
uniform float phase;
uniform bool maskToLayer;
uniform float alpha;
vec2 acScreenNorm;
vec2 acLayerNorm;
mat4 acLayerToScreen;


        vec2 l2s( vec2 v ) {
            return (vec4(v,0.,1.)*acLayerToScreen).xy;
        }
        
        mat2 rot2d( float a ) {
            return mat2(
                cos(a), -sin(a),
                sin(a), cos(a)
            );
        }

        void acEffectMain() {
        
            vec2 st = acLayerNorm;
            
            float a = angle * 0.0174533;
            
            st -= 0.5;
            st *= rot2d(a);
            st += 0.5;
            
            st.y = floor((st.y + phase / 10.) * amount) / amount - phase / 10.;
            
            st -= 0.5;
            st *= rot2d(-a);
            st += 0.5;
            
            //st = mod(st + 1000., 1.);

            vec4 baseColor = texture(inputImg,acScreenNorm);
            vec4 texColor = texture(inputImg,l2s(st));
            
            vec4 c = mix(baseColor,texColor,alpha);

            if(maskToLayer) {
                c *= baseColor.a;
                acFragColor = baseColor * (1.-c.a) + c;
            } else {
                acFragColor = c;
            }
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
