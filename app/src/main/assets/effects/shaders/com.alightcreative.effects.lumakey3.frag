#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float lowThreshold;
uniform float highThreshold;
uniform float feather;
uniform bool invert;
uniform bool weighted;
vec2 acScreenNorm;


        const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);
        const vec3 uniformWeighting = vec3(0.3333, 0.3334, 0.3333);

        void acEffectMain() {
            vec4 texColor = texture(inputImg,acScreenNorm);
            float luma = dot(texColor.rgb, weighted ? luminanceWeighting : uniformWeighting);

            float lowThresholdB = (lowThreshold*(1.0+feather))-0.001;
            float lowThresholdA = lowThresholdB-max(feather,0.00001);
            float highThresholdA = (highThreshold*(1.0+feather)-feather)+0.001;
            float highThresholdB = highThresholdA+max(feather,0.00001);

            float lowBlend = smoothstep( lowThresholdA, lowThresholdB, luma );
            float highBlend = 1. - smoothstep( highThresholdA, highThresholdB, luma );
            float alpha = min(lowBlend,highBlend);
            if(invert) alpha = 1.-alpha;
            acFragColor = texColor*alpha;
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
