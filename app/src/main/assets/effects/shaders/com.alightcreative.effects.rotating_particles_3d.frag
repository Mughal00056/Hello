#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputTexture;
uniform float angle_x;
uniform float angle_y;
uniform float angle_z;
uniform float posX;
uniform float posY;
uniform float posZ;
uniform float spread;
uniform float count;
uniform float pSize;
uniform int shapeType;
uniform vec4 colorNear;
uniform vec4 colorFar;
uniform float depthMix;
uniform float hueFreq;
vec2 acLayerNorm;
vec2 acLayerSize;

    // HSV to RGB helper
    vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }

    // RGB to HSV helper
    vec3 rgb2hsv(vec3 c) {
        vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
        vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
        vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
        float d = q.x - min(q.w, q.y);
        float e = 1.0e-10;
        return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
    }

    void acEffectMain() {
        // Normalize coordinates (0 in center), matching Shadertoys logic
        vec2 uv = (acLayerNorm * acLayerSize - 0.5 * acLayerSize) / acLayerSize.y;
        
        vec4 accumulated = vec4(0.0);
        
        // 1. Setup Rotation Matrices
        float cx = cos(angle_x), sx = sin(angle_x);
        float cy = cos(angle_y), sy = sin(angle_y);
        float cz = cos(angle_z), sz = sin(angle_z);
        mat3 rx = mat3(1,0,0, 0,cx,-sx, 0,sx,cx);
        mat3 ry = mat3(cy,0,sy, 0,1,0, -sy,0,cy);
        mat3 rz = mat3(cz,-sz,0, sz,cz,0, 0,0,1);
        mat3 rot = rz * ry * rx;
        
        // 2. Loop through particles
        for(float i=0.0; i<200.0; i++) {
            if (i >= count) break;
            
            // Generate pseudo-random 3D position
            vec3 p = vec3(
                fract(sin(i*123.45)*456.78),
                fract(sin(i*234.56)*567.89),
                fract(sin(i*345.67)*678.90)
            );
            p = (p - 0.5) * spread;
            
            // Add animation
            p += vec3(
                sin(acTime + p.y * 2.0) * 0.1,
                cos(acTime * 0.8 + p.x * 1.5) * 0.1,
                sin(acTime * 1.2 + p.z * 3.0) * 0.1
            );
            
            // 3. Apply 3D Rotation and Position Offset
            vec3 pos = (rot * p) + vec3(posX, posY, posZ);
            
            // 4. Perspective Projection
            float cameraDist = 3.5;
            float z = pos.z + cameraDist;
            
            if(z > 0.1) {
                vec2 projPos = pos.xy / z;
                vec2 rel = uv - projPos;
                
                // Particle Color
                float normZ = clamp((z - 0.1) / 5.0, 0.0, 1.0);
                vec3 pCol = mix(colorNear.rgb, colorFar.rgb, normZ * depthMix);
                if (hueFreq > 0.0) {
                    vec3 hsv = rgb2hsv(pCol);
                    hsv.x = fract(hsv.x + acTime * hueFreq + i * 0.02);
                    pCol = hsv2rgb(hsv);
                }
                
                // Shape/Texture Logic
                float brightness = 0.0;
                vec4 texCol = vec4(1.0);
                
                if (shapeType == 0) { // Glow
                    brightness = (0.0015 * pSize) / (dot(rel, rel) + 0.00005);
                } else if (shapeType == 1) { // Circle
                    float s = 0.01 * pSize / z;
                    brightness = smoothstep(s, s * 0.8, length(rel)) * 5.0;
                } else if (shapeType == 2) { // Square
                    float s = 0.01 * pSize / z;
                    brightness = smoothstep(s, s * 0.8, max(abs(rel.x), abs(rel.y))) * 5.0;
                } else if (shapeType == 3) { // Star
                    float s = 0.015 * pSize / z;
                    float dStar = min(abs(rel.x), abs(rel.y)) + length(rel) * 0.6;
                    brightness = smoothstep(s, s * 0.5, dStar) * 10.0;
                } else if (shapeType == 4) { // Streak
                    brightness = (0.0015 * pSize) / (rel.x*rel.x * 20.0 + rel.y*rel.y + 0.00005);
                } else { // Custom Texture
                    float s = 0.05 * pSize / z;
                    vec2 texUV = rel / (s * 2.0) + 0.5;
                    if (texUV.x >= 0.0 && texUV.x <= 1.0 && texUV.y >= 0.0 && texUV.y <= 1.0) {
                        texCol = texture(inputTexture, texUV);
                        brightness = texCol.a * 1.5;
                    }
                }
                
                accumulated += vec4(pCol * brightness * texCol.rgb, brightness) * (1.0 / (z*z));
            }
        }
        
        // Final color assembly
        vec3 finalCol = pow(accumulated.rgb, vec3(0.4545)); 
        acFragColor = vec4(finalCol, clamp(accumulated.a, 0.0, 1.0));
    }
  
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acEffectMain();
}
