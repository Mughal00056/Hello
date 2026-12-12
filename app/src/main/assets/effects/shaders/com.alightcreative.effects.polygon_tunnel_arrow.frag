#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform float SPEED;
uniform float TWIST_K;
uniform float TWIST_FREQ;
uniform float PHASE;
uniform float GRID_SCALE;
uniform float GRID_PHASE;
uniform float PREWARP_AMP;
uniform float PREWARP_FREQ;
uniform float ROT;
uniform float RECT_SIZE;
uniform float TRI_SIZE;
uniform float RECT_OFF_Y;
uniform vec2 TRI_OFFSET;
uniform float COLOR_GAIN;
uniform float OUTER_BIAS;
uniform float GAMMA;
vec2 acScreenNorm;
vec2 acScreenSize;

// Polygon Tunnel Arrow - AM single pass
#define PI 3.141592653589793
#define TAU 6.283185307179586

float polygon(vec2 p, float vertices, float size){
    float a = atan(p.x, p.y) + 0.2;
    float b = TAU / max(vertices, 1.0);
    return cos(floor(0.5 + a / b) * b - a) * length(p) - size;
}

mat2 rot2(float r){ return mat2(cos(r), sin(r), -sin(r), cos(r)); }

void acEffectMain(){
    float time = acTime * SPEED;
    vec2 R = acScreenSize;
    vec2 frag = acScreenNorm * R;

    // Normalized coordinates (-1..1 vertically)
    vec2 p = (-R + 2.0 * frag) / max(R.y, 1.0);
    vec2 uvOrig = p;

    // Twist
    float rotZ = 1.0 - TWIST_K * sin(TWIST_FREQ * sin(length(p * 1.5)));
    p *= rot2(rotZ);

    // Tunnel mapping (iq technique)
    float a = atan(p.y, p.x);
    float rSquare = pow(pow(p.x*p.x, 4.0) + pow(p.y*p.y, 4.0), 1.0/8.0);
    float rRound = length(p);
    float r = mix(rSquare, rRound, 0.5 + 0.5 * sin(time * PHASE));
    vec2 uv = vec2(0.3 / max(r, 1e-4) + time, a / PI);

    // Grid warps
    uv += vec2(0.0, PREWARP_AMP * sin(time + uv.x * PREWARP_FREQ));
    vec2 uvDraw = fract(uv * GRID_SCALE + GRID_PHASE * sin(time)) - 0.5;

    // Rotate drawing coords
    uvDraw *= rot2(ROT);

    float antialias = 8.0 / max(R.y, 1.0);
    float col = 0.0;

    // Rect (as polygon with 4 verts)
    vec2 rectPos = uvDraw + vec2(0.0, RECT_OFF_Y);
    col = max(col, smoothstep(antialias, 0.0, polygon(rectPos, 4.0, RECT_SIZE)));

    // Triangle
    vec2 triPos = uvDraw + TRI_OFFSET;
    col = max(col, smoothstep(antialias, 0.0, polygon(triPos, 3.0, TRI_SIZE)));

    // Shading
    col = col * r * COLOR_GAIN;
    col += OUTER_BIAS * length(uvOrig);

    vec3 outc = vec3(col);
    outc = pow(max(outc, 0.0), vec3(GAMMA));
    acFragColor = vec4(outc, 1.0);
}
    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
