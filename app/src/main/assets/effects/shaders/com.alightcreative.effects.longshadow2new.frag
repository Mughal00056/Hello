#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float size;
uniform float angle;
uniform float alpha;
uniform float solidity;
uniform float fill;
uniform float fade;
uniform int fadeType;
uniform vec4 color1;
uniform vec4 color2;
uniform int gradType;
uniform vec2 position;
uniform float scale;
uniform float angleg;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerCenterNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    
       mat2 rot2m(float a){
        
	float s = sin(a);
	float c = cos(a);
	
	return mat2(c, -s, s, c);
        }

        float projectAndClampDist(vec2 a, vec2 b) {
            return clamp(dot(a,b)/dot(b,b),0.0,1.0);
        }

        void acEffectMain() {
        
        vec2 syamjaidtz;
        syamjaidtz = acScreenNorm; 

        syamjaidtz /= scale;
        syamjaidtz *= rot2m((0.0+angleg)*0.0174533);
        syamjaidtz += vec2((0.0+position.x), (0.0+position.y))*vec2(-1.,1.)/500.;

            float t;
            if( gradType == 0 ) {
                t = syamjaidtz.x;
            } else if ( gradType == 1 ) {
                t = length( syamjaidtz - 0.5 ) * 2.0;
            } else if ( gradType == 2 ) {
                vec2 xy = syamjaidtz - 0.5;
                vec2 zw = vec2(0,1.0);
                float a = atan(xy.x, xy.y);
                float b = atan(zw.x, zw.y);
                t = mod(((a-b)+6.28),6.28)/6.28;
            } else {
                t = syamjaidtz.x;
            }

            t = clamp(t,0.0,1.0);
            vec4 color = mix(color1, color2, t);
        
            vec2 texelSize = 1.0 / getTexSize(vec2(textureSize(inputImg,0)));
            float rad = angle * 0.0174533;
            vec2 velocity = vec2(cos(rad)*size,-sin(rad)*size);
            //velocity *= acPreviewSize*texelSize;
            if( acScreenSize.y > acScreenSize.x ) {
                velocity.y *= acScreenSize.x / acScreenSize.y;
            } else {
                velocity.x *= acScreenSize.y / acScreenSize.x;
            }
            float speed = length(velocity / texelSize);
            int nSamples = int(clamp(speed, 1.01, 500.01));
            float maxAlpha = 0.0;
            float accumAlpha = 0.0;
            int minDist = nSamples;
            vec4 baseColor = texture(inputImg,acScreenNorm.st);
            for(int i=1; i<nSamples; i++ ) {
                vec2 offset = velocity * (float(i) / float(nSamples - 1));
                vec2 sampleCoord = acScreenNorm.st-offset;
                float insideTexture = step(0.0,sampleCoord.x) * step(sampleCoord.x,1.0) * step(0.0,sampleCoord.y) * step(sampleCoord.y,1.0);
                float sampAlpha = texture(inputImg, sampleCoord).a * insideTexture;
                maxAlpha = max(maxAlpha, sampAlpha);
                if( sampAlpha > 0.5 ) {
                    minDist = min(minDist,i);
                }
                float adjAlpha = sampAlpha*solidity*0.25;
                accumAlpha = adjAlpha + accumAlpha*(1.0-adjAlpha);
            }
            float resultAlpha = mix(accumAlpha,maxAlpha,solidity);
            float dist = 0.0;
            if( fadeType==0 ) {
                dist = float(minDist)/float(nSamples);
            } else if( fadeType==1 ) {
                dist = projectAndClampDist(acScreenNorm-acLayerCenterNorm,velocity);
            } else if( fadeType==2 ) {
                dist = abs((acScreenNorm-acLayerCenterNorm).x) / abs(velocity.x);
            } else if( fadeType==3 ) {
                dist = abs((acScreenNorm-acLayerCenterNorm).y) / abs(velocity.y);
            }
            //acFragColor = mix(mix(color * alpha * (1.0-dist*fade) * resultAlpha, baseColor, baseColor.a * fill),vec4(1.0,0.0,0.0,1.0),abs(sin(dist*25.0)));
            acFragColor = mix(color * alpha * (1.0-dist*fade) * resultAlpha, baseColor, baseColor.a * fill);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerCenterNorm = vec2(0.5);
  acEffectMain();
}
