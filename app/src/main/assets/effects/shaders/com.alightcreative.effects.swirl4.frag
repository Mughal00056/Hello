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
vec2 acLayerSize;
vec2 acLayerCenter;
vec2 acLayerCenterNorm;


        void acEffectMain() {

            // -- layer coordinates boilerplate --
            // This get 0.0~1.0 coordinates inside layer (if layer is not square, one axis will be 1.0 and one will be larger)
            //vec2 st = (acScreenNorm.xy*acScreenSize-acLayerCenter)/acLayerSize;
            //vec2 ctr = acLayerCenter/acScreenSize;
            //vec2 st = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/acLayerSize;
            //st.y*=acLayerSize.y/acLayerSize.x;
            // -- end boilerplate --

            float Radius = radius;
            float T = strength;

            vec2 UV = acScreenNorm; //-acLayerCenterNorm; //acScreenNorm.xy;

            vec2 CENTER = centerPoint*vec2(-1,1);

            //UV /= 2.0;

            vec2 diff1 = acLayerCenter-CENTER;
            diff1.y = acScreenSize.y - diff1.y;
            vec2 diff = diff1 /acScreenSize;

            UV -= diff;
            vec2 convRate = vec2(1,1);
            if(acScreenSize.y > acScreenSize.x)
                convRate.y=(acScreenSize.y/acScreenSize.x);
            else
                convRate.x=(acScreenSize.x/acScreenSize.y);
            UV *= convRate;

            float Dist = length(UV);

            if ( Dist < Radius )
            {
                float Percent = (Radius - Dist) / Radius;
                float A = ( T <= 0.5 ) ? mix( 0.0, 1.0, T/0.5 ) : mix( 1.0, 0.0, (T-0.5)/0.5 );
                float Theta = Percent * Percent * A * 8.0 * 3.14159;
                float S = sin( Theta );
                float C = cos( Theta );
                UV = vec2( dot(UV, vec2(C, -S)), dot(UV, vec2(S, C)) );
            }

            UV /= convRate;
            UV += diff;

            acFragColor = texture(inputImg,UV);

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
