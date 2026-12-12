#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float TIME_SPEED;
uniform float ITER;
uniform float ROT;
uniform float S0;
uniform float S_GROW;
uniform vec4 COLOR_MUL;
uniform float ADD_BIAS;
uniform float POST_SUB_D;
uniform float GAMMA;
vec2 acScreenNorm;
vec2 acScreenSize;

// Cosine Web (Zozuar) - AM single pass, GLES-safe loops

mat2 rotate2D(float r){ return mat2(cos(r), sin(r), -sin(r), cos(r)); }

void acEffectMain(){
    vec2 R = acScreenSize;
    vec2 uv = (acScreenNorm * R - 0.5 * R) / max(R.y, 1.0);
    vec3 col = vec3(0.0);
    float t = acTime * TIME_SPEED;

    vec2 n = vec2(0.0);
    vec2 q = vec2(0.0);
    vec2 p = uv;
    float d = dot(p, p);
    float S = S0;
    float aAcc = 0.0;
    mat2 m = rotate2D(ROT);

    int iters = int(clamp(ITER, 1.0, 64.0));
    const int MAX_IT = 64;
    for (int j = 0; j < MAX_IT; j++){
        if (j >= iters) break;
        p = m * p;
        n = m * n;
        q = p * S + t * 4.0 + sin(t * 4.0 - d * 6.0) * 0.8 + float(j) + n;
        aAcc += dot(cos(q) / S, vec2(0.2));
        n -= sin(q);
        S *= S_GROW;
    }

    vec3 cm = COLOR_MUL.rgb;
    col = cm * (aAcc + ADD_BIAS) + aAcc + aAcc - d * POST_SUB_D;

    col = pow(max(col, 0.0), vec3(GAMMA));
    acFragColor = vec4(col, 1.0);
}
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
