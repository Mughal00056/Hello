#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputLayer;
uniform float speed;
uniform float frequency;
uniform float amplitude;
uniform float falloff;
uniform float angle;
vec2 acLayerNorm;


        void acEffectMain() {
            vec2 uv = acLayerNorm;
            
            // Calculate the intensity mask (stronger at bottom, 0 at top)
            float mask = pow(max(0.0, 1.0 - uv.y), falloff);
            
            // Generate wave offset
            float wave = sin(uv.y * frequency - acTime * speed) * amplitude * mask;
            
            // Handle Angle (Directional offset)
            float rad = radians(angle);
            vec2 direction = vec2(cos(rad), sin(rad));
            
            vec2 offset = direction * wave;
            
            vec2 distortedUV = uv + offset;
            
            // Sample the input channel using the declared texture parameter
            acFragColor = texture(inputLayer, distortedUV);
        }
    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
