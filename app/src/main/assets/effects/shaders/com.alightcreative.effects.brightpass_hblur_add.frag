#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float THRESH;
uniform float RADIUS;
uniform float SIZEX;
uniform float BLUR_GAIN;
uniform float BASE_GAIN;
uniform float GAMMA;
vec2 acScreenNorm;

// Bright-pass + Horizontal Blur (SCurve weights) + Add

float SCurve(float x){
    x = x * 2.0 - 1.0;
    return -x * abs(x) * 0.5 + x + 0.5;
}

vec4 BlurH(sampler2D source, vec2 uv, float radius, float sizeX){
    if (radius < 1.0) return texture(source, uv);
    float width = 1.0 / max(sizeX, 1.0);
    vec3 C = vec3(0.0);
    float divisor = 0.0;
    const int MAX_R = 128;
    float rad = clamp(radius, 0.0, float(MAX_R));
    for (int i = -MAX_R; i <= MAX_R; i++){
        float x = float(i);
        if (abs(x) > rad) continue;
        float w = SCurve(1.0 - (abs(x) / max(rad, 1e-3)));
        vec2 o = vec2(x * width, 0.0);
        C += texture(source, clamp(uv + o, 0.0, 1.0)).rgb * w;
        divisor += w;
    }
    return vec4(C / max(divisor, 1e-6), 1.0);
}

void acEffectMain(){
    vec2 uv = acScreenNorm;
    vec3 src = texture(inputImg, uv).rgb;

    float thresh = THRESH;
    float b = dot(src, vec3(0.2126, 0.7152, 0.0722));
    vec3 bright = (b > thresh) ? src : vec3(0.0);

    // Blur only the bright-pass by sampling from a virtual texture: mix via mask
    // Since we don't have MRT, approximate by blurring src then masking by bright pass ratios.
    vec4 blurredSrc = BlurH(inputImg, uv, RADIUS, SIZEX);
    // Preserve color where bright, otherwise zero
    vec3 blurredBright = blurredSrc.rgb * step(thresh, b);

    vec3 outc = src * BASE_GAIN + blurredBright * BLUR_GAIN;
    outc = pow(max(outc, 0.0), vec3(GAMMA));

    acFragColor = vec4(outc, 1.0);
}
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
