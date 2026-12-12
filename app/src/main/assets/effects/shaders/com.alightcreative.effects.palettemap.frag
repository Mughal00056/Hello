#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform int palette;
uniform float alpha;
uniform vec4 color1;
uniform vec4 color2;
uniform vec4 color3;
uniform vec4 color4;
uniform vec4 color5;
uniform vec4 color6;
uniform vec4 color7;
uniform vec4 color8;
uniform bool shades;
vec2 acScreenNorm;


        void acEffectMain() {

            // 0xFF = 255 = 1.000
            // 0x55 =  85 = 0.333
            // 0xAA = 170 = 0.667

            vec4 texColor = texture(inputImg,acScreenNorm);
            float a = texColor.a;
            vec3 rgb = texColor.rgb / max(0.0001,a);

            vec3 c[16];
            int ncolors;

            if( palette == 0 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.333, 1.000, 0.333);
                c[2] = vec3(1.000, 0.333, 0.333);
                c[3] = vec3(1.000, 1.000, 0.333);
                ncolors = 4;
            } else if( palette == 1 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.333, 1.000, 1.000);
                c[2] = vec3(1.000, 0.333, 1.000);
                c[3] = vec3(1.000, 1.000, 1.000);
                ncolors = 4;
            } else if( palette == 10 ) {
                c[0] = vec3(0.333, 0.333, 1.000);
                c[1] = vec3(0.333, 1.000, 1.000);
                c[2] = vec3(1.000, 0.333, 1.000);
                c[3] = vec3(1.000, 1.000, 1.000);
                ncolors = 4;
            } else if( palette == 2 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.000, 0.000, 0.667);
                c[2] = vec3(0.000, 0.667, 0.000);
                c[3] = vec3(0.000, 0.667, 0.667);
                c[4] = vec3(0.667, 0.000, 0.000);
                c[5] = vec3(0.667, 0.000, 0.667);
                c[6] = vec3(0.667, 0.333, 0.000);
                c[7] = vec3(0.667, 0.667, 0.667);

                c[8]  = vec3(0.333, 0.333, 0.333);
                c[9]  = vec3(0.333, 0.333, 1.000);
                c[10] = vec3(0.333, 1.000, 0.333);
                c[11] = vec3(0.333, 1.000, 1.000);
                c[12] = vec3(1.000, 0.333, 0.333);
                c[13] = vec3(1.000, 0.333, 1.000);
                c[14] = vec3(1.000, 1.000, 0.333);
                c[15] = vec3(1.000, 1.000, 1.000);
                ncolors = 16;
            } else if( palette == 3 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.000, 0.000, 0.667);
                c[2] = vec3(0.000, 0.667, 0.000);
                c[3] = vec3(0.333, 0.667, 1.000);
                c[4] = vec3(0.667, 0.000, 0.000);
                c[5] = vec3(0.667, 0.000, 0.667);
                c[6] = vec3(0.333, 0.667, 0.000);
                c[7] = vec3(0.667, 0.667, 0.667);

                c[8]  = vec3(0.333, 0.333, 0.333);
                c[9]  = vec3(0.333, 0.333, 1.000);
                c[10] = vec3(0.333, 1.000, 0.333);
                c[11] = vec3(0.333, 1.000, 1.000);
                c[12] = vec3(1.000, 0.333, 0.333);
                c[13] = vec3(1.000, 0.333, 1.000);
                c[14] = vec3(1.000, 1.000, 0.333);
                c[15] = vec3(1.000, 1.000, 1.000);
                ncolors = 16;
            } else if( palette == 4 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.333, 0.333, 1.000);
                c[2] = vec3(0.333, 1.000, 0.333);
                c[3] = vec3(0.333, 1.000, 1.000);
                c[4] = vec3(1.000, 0.333, 0.333);
                c[5] = vec3(1.000, 0.333, 1.000);
                c[6] = vec3(1.000, 1.000, 0.333);
                c[7] = vec3(1.000, 1.000, 1.000);
                ncolors = 8;
            } else if( palette == 5 ) {
                c[0] = vec3(0.000, 0.000, 0.000);
                c[1] = vec3(0.333, 0.333, 0.333);
                c[2] = vec3(0.667, 0.667, 0.667);
                c[3] = vec3(1.000, 1.000, 1.000);
                ncolors = 4;
            } else if( palette == 6 && shades) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[4] = color1.rgb * 0.667;
                c[5] = color2.rgb * 0.667;
                c[6] = color3.rgb * 0.667;
                ncolors = 6;
            } else if( palette == 6 ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                ncolors = 3;
            } else if( palette == 7 && shades ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                c[4] = color1.rgb * 0.667;
                c[5] = color2.rgb * 0.667;
                c[6] = color3.rgb * 0.667;
                c[7] = color4.rgb * 0.667;
                ncolors = 8;
            } else if( palette == 7 ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                ncolors = 4;
            } else if( palette == 8 && shades ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                c[4] = color5.rgb;
                c[5] = color6.rgb;
                c[6] = color1.rgb * 0.667;
                c[7] = color2.rgb * 0.667;
                c[8] = color3.rgb * 0.667;
                c[9] = color4.rgb * 0.667;
                c[10] = color5.rgb * 0.667;
                c[11] = color6.rgb * 0.667;
                ncolors = 12;
            } else if( palette == 8 ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                c[4] = color5.rgb;
                c[5] = color6.rgb;
                ncolors = 6;
            } else if( palette == 9 && shades ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                c[4] = color5.rgb;
                c[5] = color6.rgb;
                c[6] = color7.rgb;
                c[7] = color8.rgb;

                c[8]  = color1.rgb * 0.667;
                c[9]  = color2.rgb * 0.667;
                c[10] = color3.rgb * 0.667;
                c[11] = color4.rgb * 0.667;
                c[12] = color5.rgb * 0.667;
                c[13] = color6.rgb * 0.667;
                c[14] = color7.rgb * 0.667;
                c[15] = color8.rgb * 0.667;
                ncolors = 16;
            } else if( palette == 9 ) {
                c[0] = color1.rgb;
                c[1] = color2.rgb;
                c[2] = color3.rgb;
                c[3] = color4.rgb;
                c[4] = color5.rgb;
                c[5] = color6.rgb;
                c[6] = color7.rgb;
                c[7] = color8.rgb;
                ncolors = 8;
            }

            vec3 bestColor = c[0];
            float bestDist = 100.0;

            for( int i=0; i<ncolors; i++ ) {
                float l = length(c[i] - rgb);
                if( l < bestDist ) {
                    bestDist = l;
                    bestColor = c[i];
                }
            }

            acFragColor = mix(texColor, vec4(bestColor,1.0) * a, alpha);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
