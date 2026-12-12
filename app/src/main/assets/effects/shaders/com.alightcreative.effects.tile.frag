#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float scale;
uniform float phase;
uniform bool mirror;
uniform bool vertoffs;
uniform float angle;
vec2 acLayerNorm;
vec2 acLayerSize;
mat4 acLayerToScreen;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {
            vec2 pixelSize = 1.0/getTexSize(vec2(textureSize(inputImg,0)));
            vec2 tiledCoord = acLayerNorm;
            if( vertoffs ) {
                tiledCoord.y += step(1., mod(tiledCoord.x,2.0)) * phase;
            } else {
                tiledCoord.x += step(1., mod(tiledCoord.y,2.0)) * phase;
            }
            if(mirror) {
                tiledCoord = abs(mod(tiledCoord-vec2(1.0,1.0),vec2(2.0,2.0))-vec2(1.0,1.0));
            } else {
                tiledCoord = mod(tiledCoord,vec2(1.0,1.0));
            }
            float a = angle * 0.0174533;
            mat2 rot = mat2(
                cos(a), -sin(a),
                sin(a), cos(a)
            );
            vec2 scaledCoord = tiledCoord;
            scaledCoord -= vec2(0.5,0.5);
            scaledCoord *= vec2(1.0)/(scale+pixelSize*4.0);
            scaledCoord.x *= acLayerSize.x / acLayerSize.y;
            scaledCoord *= rot;
            scaledCoord.x *= acLayerSize.y / acLayerSize.x;
            scaledCoord += vec2(0.5,0.5);

            acFragColor = texture(inputImg,(vec4(scaledCoord,0.0,1.0)*acLayerToScreen).xy);
        }

    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
