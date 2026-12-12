#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float rotation;
uniform vec2 position;
uniform float amount;
uniform vec2 stretch;
uniform float angle;
uniform float strength;
uniform float seed;
uniform bool screenSpace;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;
mat4 acLayerToScreen;


        #define l2s(v) ((vec4(v,0.,1.)*acLayerToScreen).xy)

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
            float offset = 0.5;
            vec4 texColor = texture(inputImg,acScreenNorm);
            vec2 relPos = (position/1200.0);
            float layerSizeMag = length(acLayerSize);
            vec2 st;
            if(screenSpace) {
                st = acScreenNorm;
                st.y = 1.0  - st.y;
                st -= 0.5;
                st.x *= acScreenSize.x/acScreenSize.y;
                st -= relPos;
            } else {
                st = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/layerSizeMag-relPos;
            }
            
            float a = angle * 0.0174533;
            float ra = rotation * 0.0174533;
            st *= mat2(
                cos(a), -sin(a),
                sin(a), cos(a)
            );
            float px = floor(st.x*amount/stretch.x);
            float py = floor(st.y*amount/stretch.y);
            float rmag = rand(vec2(px,py+3937.7249*seed));
            ra += (rmag-0.5)*2.0*6.28318*strength;
            vec2 pcenter = vec2((px+offset)/(amount/stretch.x),(py+offset)/(amount/stretch.y));
            pcenter *= mat2(
                cos(-a), -sin(-a),
                sin(-a), cos(-a)
            );
            if(screenSpace) {
                pcenter += relPos;
                pcenter *= (acScreenSize.y/acScreenSize.x);
                pcenter += 0.5;
                pcenter.y = 1.0-pcenter.y;
            }
            else {
                pcenter += relPos;
                pcenter *= layerSizeMag;
                pcenter += acLayerCenter;
                pcenter /= acScreenSize;
                pcenter.y = 1.0-pcenter.y;
            }
            
            vec2 sampCoord = acScreenNorm;
            sampCoord -= pcenter;
            sampCoord *= mat2(
                cos(ra), -sin(ra),
                sin(ra), cos(ra)
            );
            sampCoord += pcenter ;
            //float dx = rand(vec2(px,py+3937.7249*seed));
            //float dy = rand(vec2(px+328.7319+432.7249*seed,py-971.382));
            //vec2 dv = (vec2(dx,dy) - 0.5)*2.0;
            //vec2 sampCoord = acScreenNorm+dv*strength;
            sampCoord = abs(mod(sampCoord-1.0,2.0)-1.0);
            vec4 sampColor = texture(inputImg,sampCoord);
            //sampColor.r = length(acScreenNorm-pcenter);
            //sampColor.g = length(acScreenNorm-pcenter);
            acFragColor = sampColor * texColor.a;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
