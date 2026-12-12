#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float strength;
uniform float frequency;
uniform float speed;
uniform float radius;
uniform float decay;
uniform float centerX;
uniform float centerY;
uniform float lightIntensity;
uniform float lightSharpness;
uniform vec4 lightColor;
uniform float blend;
vec2 acLayerNorm;
vec2 acLayerSize;

    void acEffectMain() {
      vec2 uv = acLayerNorm;
      vec2 center = vec2(centerX, centerY);

      // Vector from center (aspect-corrected)
      float aspect = acLayerSize.x / acLayerSize.y;
      vec2 diff = uv - center;
      vec2 diffA = vec2(diff.x * aspect, diff.y);
      float dist = length(diffA) * radius;

      // Ripple wave (animated with time)
      float ripple = sin(dist * frequency - acTime * speed);

      // Decay (fade as distance increases)
      ripple *= exp(-decay * dist);

      // Offset in radial direction (convert back from aspect space)
      vec2 dirA = diffA / max(length(diffA), 1e-6);
      vec2 dirUV = vec2(dirA.x / aspect, dirA.y);
      vec2 displacedUV = uv + dirUV * ripple * strength;

      // Sample displaced image
      vec4 displacedColor = texture(inputImg, displacedUV);
      vec4 originalColor  = texture(inputImg, uv);

      float lRaw = cos(dist * frequency - acTime * speed) * exp(-decay * dist);
      float light = max(lRaw, 0.0);
      vec2 light2D = normalize(vec2(0.6, 0.8));
      float orient = clamp(0.5 + 0.5 * dot(dirUV, light2D), 0.0, 1.0);
      light = pow(light, lightSharpness) * pow(orient, lightSharpness) * lightIntensity;

      vec3 finalColor = displacedColor.rgb;
      finalColor += lightColor.rgb * light;

      // Blend with original
      vec3 mixedColor = mix(originalColor.rgb, finalColor, blend);

      acFragColor = vec4(mixedColor, displacedColor.a);
    }
  
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acEffectMain();
}
