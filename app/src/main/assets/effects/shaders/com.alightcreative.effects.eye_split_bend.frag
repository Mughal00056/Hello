#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec2 pointA;
uniform vec2 pointB;
uniform float split;
uniform float sharpness;
uniform float bendFactor;
uniform float tipSharpness;
uniform float lobePower;
uniform float upperScale;
uniform float lowerScale;
uniform bool invertInside;
uniform float alpha;
vec2 acScreenNorm;
vec2 acScreenSize;

    // Eye Split Bend
    // Port of the provided ShaderToy with AM coordinate + param mapping
    // - Uses Point A/B to define the split axis
    // - Split (px) sets the height manually (keyframe as needed)

    // Helper: perpendicular
    vec2 perp(vec2 v){ return vec2(-v.y, v.x); }

    void acEffectMain(){
      vec2 uv = acScreenNorm;
      vec4 src = texture(inputImg, uv);

      // Points in pixels -> normalize to UV
      vec2 Auv = pointA / acScreenSize;
      vec2 Buv = pointB / acScreenSize;
      vec2 Muv = (Auv + Buv) * 0.5;              // midpoint in UV
      vec2 dir = normalize(Buv - Auv);           // axis unit in UV
      vec2 nrm = perp(dir);                      // normal unit in UV
      float halfLen = max(length(Buv - Auv) * 0.5, 1e-6); // half-length in UV units

      // Local coordinates relative to the AB frame
      vec2 p = uv - Muv;
      float x = dot(p, dir);                     // along AB
      float y = dot(p, nrm);                     // across AB
      float xN = x / halfLen;                    // normalize so A/B map to -1..+1 along 2*range

      // Split height in UV units (based on screen height to be pixel-consistent)
      // Manual control: keyframe 'split' as needed; no time-based animation here.
      float splitUV = (split / max(acScreenSize.y, 1.0));
      // Superellipse-like longitudinal profile with sharper tips
      // base runs 0..1 across x, with tip shaping and global sharpness
      float xAbs = abs(xN);
      float base = pow(max(0.0, 1.0 - pow(xAbs, tipSharpness)), sharpness);
      base = pow(base, lobePower);

      // Asymmetric upper / lower lobe scales
      float topBoundary    = splitUV * upperScale * base;
      float bottomBoundary = splitUV * lowerScale * base;

      // Vertical bend profile along x
      float vertical_bend = bendFactor * (0.25 - (xN * xN));

      // Inside if within the piecewise top/bottom boundaries around the bent centerline
      float yRel = y - vertical_bend;
      bool inside = (yRel <= topBoundary) && (yRel >= -bottomBoundary);

      vec4 transparent = vec4(0.0,0.0,0.0,0.0);
      vec4 outCol = (invertInside ? (inside ? src : transparent)
                                  : (inside ? transparent : src));

      float aSrc = src.a * alpha;
      acFragColor = outCol * aSrc;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acEffectMain();
}
