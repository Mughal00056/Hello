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
uniform float amp;
uniform float alpha;
uniform vec4 color2;
uniform vec4 color1;
uniform int blendMode;
uniform bool fix;
uniform bool newMode;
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

            float v = nw * 3. + n * 10. + ne * 3. + sw * -3. + s * -10. + se * -3.;
            float h = nw * -3. + w * -10. + sw * -3. + ne * 3. + e * 10. + se * 3.;

            vec4 texColor = texture(inputImg, acScreenNorm);
            if (fix) { v *= v; h *= h; }
            v *= amp;
            h *= amp;
            
           float g = clamp(sqrt(h*h + v*v)-threshold, 0., 1.);
            
            float edge = sqrt(h*h + v*v);
            vec4 keyColor = vec4(1,1,1,1);
            vec4 colour = vec4(edge*keyColor.r, edge*keyColor.g, edge*keyColor.b, 1.0);

            vec4 edgeLine = clamp(colour-threshold,0.0,1.0)*1.0/(1.0-threshold);

            vec4 edgeNew = vec4(1.-edgeLine.r, 1.-edgeLine.g, 1.-edgeLine.b, edgeLine.a ) * texColor.a;
            vec4 edgeOld;
            vec4 edgeNewFinal;
            // if (mix) {
            // vec4 mixresult = 1.0-(1.0-texColor)*(1.0-edgeLine);
            // edgeNew = mix(texColor,mixresult,1.0) * texColor.a; }
            // else {
            
            const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);
            vec4 edgeFinal;
            float luminance = dot(edgeNew.rgb, luminanceWeighting);
            edgeFinal = mix(color1,color2,luminance)*edgeNew.a;
            vec4 xnxx = edgeFinal;

            if( invert ) {
            edgeNewFinal = vec4( 1.-xnxx.r, 1.-xnxx.g, 1.-xnxx.b, xnxx.a ) * texColor.a;
            edgeOld = vec4(g,g,g,1.) * texColor; }
            else {
            edgeNewFinal = edgeFinal * texColor.a;
            edgeOld = vec4(1.-g,1.-g,1.-g,1.) * texColor.a; }
            
            vec4 factor = newMode? edgeNewFinal : edgeOld;
            
        vec4 resultfinal;
        if( blendMode==0 ) {                // normal
            resultfinal = factor * texColor.a;
        } else if( blendMode==1 ) {         // multiply
            vec4 c = factor + vec4(1.)*(1.-factor.a);
            resultfinal = vec4((texColor.rgb/max(texColor.a,1e-5))*c.rgb,1.0) * texColor.a;
        } else if( blendMode==2 ) {         // screen
            resultfinal = vec4( 1.-((1.-(texColor.rgb/max(texColor.a,1e-5)))*(1.-factor.rgb)),1.0) * texColor.a;
        }
            
    	acFragColor = mix(texColor, resultfinal, alpha);


        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
