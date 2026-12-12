#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int red;
uniform int green;
uniform int blue;
uniform int alpha;
vec2 acScreenNorm;
vec2 acLayerNorm;


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);

            float luminance = dot(texColor.rgb, luminanceWeighting);

            vec2 s = step(vec2(0.,0.), acLayerNorm) - step(vec2(1.,1.), acLayerNorm);
            float maskFactor = s.x * s.y;

            vec4 outColor = vec4(0.0);

            if( texColor.a > 0.0 )
                texColor.rgb /= texColor.a;

            if( red==0 ) {
                outColor.r = texColor.r;
            } else if( red==1 ) {
                outColor.r = texColor.g;
            } else if( red==2 ) {
                outColor.r = texColor.b;
            } else if( red==3 ) {
                outColor.r = texColor.a;
            } else if( red==4 ) {
                outColor.r = luminance;
            } else if( red==5 ) {
                outColor.r = 0.0;
            } else {
                outColor.r = 1.0;
            }

            if( green==0 ) {
                outColor.g = texColor.r;
            } else if( green==1 ) {
                outColor.g = texColor.g;
            } else if( green==2 ) {
                outColor.g = texColor.b;
            } else if( green==3 ) {
                outColor.g = texColor.a;
            } else if( green==4 ) {
                outColor.g = luminance;
            } else if( green==5 ) {
                outColor.g = 0.0;
            } else {
                outColor.g = 1.0;
            }

            if( blue==0 ) {
                outColor.b = texColor.r;
            } else if( blue==1 ) {
                outColor.b = texColor.g;
            } else if( blue==2 ) {
                outColor.b = texColor.b;
            } else if( blue==3 ) {
                outColor.b = texColor.a;
            } else if( blue==4 ) {
                outColor.b = luminance;
            } else if( blue==5 ) {
                outColor.b = 0.0;
            } else {
                outColor.b = 1.0;
            }

            if( alpha==0 ) {
                outColor.a = texColor.r;
            } else if( alpha==1 ) {
                outColor.a = texColor.g;
            } else if( alpha==2 ) {
                outColor.a = texColor.b;
            } else if( alpha==3 ) {
                outColor.a = texColor.a;
            } else if( alpha==4 ) {
                outColor.a = luminance;
            } else if( alpha==5 ) {
                outColor.a = 0.0;
            } else {
                outColor.a = 1.0;
            }

            outColor.rgb *= outColor.a;

            acFragColor = outColor * maskFactor;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
