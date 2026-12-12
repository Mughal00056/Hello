#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 color1;
uniform vec4 color2;
vec2 acScreenNorm;


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);

        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            float luminance = dot(texColor.rgb, luminanceWeighting);
            acFragColor = mix(color1,color2,luminance)*texColor.a;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
