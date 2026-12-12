#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float smoothing;
uniform float threshold;
uniform bool invert;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        void acEffectMain() {

            vec2 st = acScreenNorm;
            vec2 fragSize = vec2(1.)/getTexSize(vec2(textureSize(inputImg,0))) * smoothing;
            float w  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x - fragSize.x, acScreenNorm.y) ).rgb*luminanceWeighting);
            float e  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x + fragSize.x, acScreenNorm.y) ).rgb*luminanceWeighting);
            float n  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x, acScreenNorm.y + fragSize.y) ).rgb*luminanceWeighting);
            float s  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x, acScreenNorm.y - fragSize.y) ).rgb*luminanceWeighting);
            float nw  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x - fragSize.x, acScreenNorm.y + fragSize.y) ).rgb*luminanceWeighting);
            float ne  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x + fragSize.x, acScreenNorm.y + fragSize.y) ).rgb*luminanceWeighting);
            float sw  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x - fragSize.x, acScreenNorm.y - fragSize.y) ).rgb*luminanceWeighting);
            float se  = dot(vec3(1.),texture(inputImg, vec2(acScreenNorm.x + fragSize.x, acScreenNorm.y - fragSize.y) ).rgb*luminanceWeighting);
            //mat3 m = mat3( nw, n, ne,
            //               w, 0., e,
            //               sw, s, se );
            //mat3 v = mat3( 3., 10., 3.,
            //               0., 0., 0.,
            //               -3., -10., -3.);
            //mat3 h = mat3( -3., 0., 3.,
            //               -10., 0., 10.,
            //               -3., 0., 3.);

            float v = nw * 3. + n * 10. + ne * 3. + sw * -3. + s * -10. + se * -3.;
            float h = nw * -3. + w * -10. + sw * -3. + ne * 3. + e * 10. + se * 3.;
            float g = clamp(sqrt(h*h + v*v)-threshold, 0., 1.);

            vec4 texColor = texture(inputImg, acScreenNorm);

            if( invert ) {
                acFragColor = vec4(g,g,g,1.) * texColor;
            } else {
                acFragColor = vec4(1.-g,1.-g,1.-g,1.) * texColor.a;
            }

        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
