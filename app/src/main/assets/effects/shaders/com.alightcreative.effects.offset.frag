#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 offset;
uniform float feather;
uniform bool mask;
vec2 acScreenNorm;
vec2 acLayerNorm;
vec2 acLayerSize;
mat4 acLayerToScreen;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        void acEffectMain() {
            //vec2 pixel = vec2(1.,1.)/getTexSize(vec2(textureSize(inputImg,0)));
            //vec2 layerPixel = vec2(1.,1.)/acLayerSize;
            vec2 sampleCoord = mod(acLayerNorm + (offset * vec2(-1.,1.))/1000.0, 1.);
            vec2 featherDist = (0.5-abs(mod(offset/1000.0,1.)-0.5)) * 2.0 * feather;
            vec2 featherAmount = feather<0.0001 ? vec2(1.,1.) : smoothstep(vec2(0.,0.),featherDist,min(sampleCoord, vec2(1.,1.)-sampleCoord));
            sampleCoord = (vec4(sampleCoord,0.0,1.0) * acLayerToScreen).xy;
            vec4 texColor = texture(inputImg,acScreenNorm);
            float maskFactor;
            if( mask ) {
                maskFactor = texColor.a;
            } else {
                vec2 s = step(vec2(0.,0.), acLayerNorm) - step(vec2(1.,1.), acLayerNorm);
                maskFactor = s.x * s.y;
            }
            vec4 overColor = texColor * (1.-(featherAmount.x * featherAmount.y));
            //sampleCoord += pixel/2.;
            acFragColor = overColor + (texture(inputImg,sampleCoord) * maskFactor * (1. - overColor.a));
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
