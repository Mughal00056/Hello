#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform float density;
uniform float partSize;
uniform float depthFreq;
uniform float intensity;
uniform float posX;
uniform float posY;
uniform float posZ;
uniform float rotX;
uniform float rotY;
uniform float rotZ;
vec2 acLayerNorm;
vec2 acLayerSize;

        // Math Helpers
        const float PI = 3.14159265358;
        float deg2rad(float d){ return d * (PI / 180.0); }
        
        mat3 getRotX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }
        mat3 getRotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
        mat3 getRotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,-s,0, s,c,0, 0,0,1); }

        void acEffectMain() {
            // Normalize layer coordinates (so it moves with the object)
            vec2 uv = acLayerNorm * 2.0 - 1.0;
            float aspectRatio = acLayerSize.x / acLayerSize.y;
            uv.x *= aspectRatio;
            
            vec3 finalColor = vec3(0.0);
            
            // 1. Camera Setup
            // Move the camera backward on the Z-axis
            vec3 ro = vec3(0.0, 0.0, -2.5 + posZ); 
            
            // 2. Prep Transformations
            float rotRX = deg2rad(rotX);
            float rotRY = deg2rad(rotY);
            float rotRZ = deg2rad(rotZ);
            mat3 combinedRot = getRotY(rotRY) * getRotX(rotRX) * getRotZ(rotRZ);
            
            vec3 objPos = vec3(posX * aspectRatio, posY, 0.0);
            
            // 3. Loop through a grid of particles
            float steps = floor(density);
            for(float y = 0.0; y < 80.0; y++) {
                if(y >= steps) break;
                for(float x = 0.0; x < 80.0; x++) {
                    if(x >= steps) break;
                    
                    // Get the UV coordinate of this specific particle (Layer relative)
                    vec2 puv = vec2(x, y) / (steps - 1.0);
                    
                    // Sample the texture for color
                    vec4 texColor = texture(inputImg, puv);
                    if(texColor.a < 0.01) continue; // More aggressive transparency skip
                    
                    // Calculate brightness (luminance) to use as the Z-depth
                    float luminance = dot(texColor.rgb, vec3(0.299, 0.587, 0.114));
                    
                    // 4. Construct the 3D Position (X, Y, Z)
                    vec3 p3d = vec3(
                        (puv.x - 0.5) * 2.0 * aspectRatio, 
                        (puv.y - 0.5) * 2.0, 
                        (luminance - 0.5) * depthFreq
                    );
                    
                    // 5. Apply Position and Rotation
                    p3d = combinedRot * p3d;
                    p3d += objPos;
                    
                    // 6. 3D to 2D Projection (Perspective)
                    vec3 viewPos = p3d - ro;
                    
                    if(viewPos.z < 0.1) continue; 
                    
                    vec2 projPos = viewPos.xy / viewPos.z;
                    
                    // 7. Draw the point
                    float dist = length(uv - projPos);
                    float size = partSize / viewPos.z; 
                    float weight = exp(-(dist * dist) / (size * size));
                    
                    finalColor += texColor.rgb * weight * intensity * texColor.a;
                }
            }
            
            // Tone mapping and Gamma correction
            finalColor = finalColor / (1.0 + finalColor);
            finalColor = pow(finalColor, vec3(1.0/2.2));
            
            // Sample original for blending
            vec4 original = texture(inputImg, acLayerNorm);
            vec3 result = mix(original.rgb, finalColor, strength);
            
            acFragColor = vec4(result, mix(original.a, 1.0, strength));
        }
    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acEffectMain();
}
