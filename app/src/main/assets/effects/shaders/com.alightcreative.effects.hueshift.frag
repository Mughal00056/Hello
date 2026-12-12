#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float hue;
vec2 acScreenNorm;


        void acEffectMain() {
            highp mat3 rgb2yuv = mat3(
                 0.299,     0.587,    0.114,
                -0.14713,  -0.28886,  0.436,
                 0.615,    -0.51499, -0.10001
            );
            highp mat3 yuv2rgb = mat3(
                1.0,  0.0,      1.13983,
                1.0, -0.39465, -0.58060,
                1.0,  2.03211,  0.0
            );
            float rad = hue * 0.0174533;
            highp mat3 huemat = mat3(
                1.0,  0.0,       0.0,
                0.0,  cos(rad),  sin(rad),
                0.0,  -sin(rad), cos(rad)
            );
            vec4 texColor = texture(inputImg,acScreenNorm);
            highp vec3 rgb = texColor.rgb;
            lowp float a = texColor.a;
            highp vec3 yuv = rgb * rgb2yuv;
            //yuv.yz = yuv.yz * (saturation+1.0);
            yuv = yuv * huemat;
            rgb = yuv * yuv2rgb;
            //rgb = (rgb - 0.5) * (contrast+1.0) + 0.5 + brightness;
            acFragColor = vec4(rgb,a);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
