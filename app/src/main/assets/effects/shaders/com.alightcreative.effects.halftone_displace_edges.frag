#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float dotSize;
uniform float spacing;
uniform float angle;
uniform float progress;
uniform float scale;
uniform bool ellipse;
uniform float ellipseX;
uniform float ellipseY;
uniform vec4 primaryColor;
uniform vec4 secondaryColor;
uniform bool colorMode;
uniform float contrast;
uniform float brightness;
uniform float edgeSoft;
uniform bool useDisplacement;
uniform float dispAmount;
uniform float dispThreshold;
uniform bool dispInvert;
uniform float dispSoft;
uniform bool edgesHalftone;
uniform float edgeThreshold;
uniform float edgeBlur;
uniform float edgeStrength;
uniform bool overlay;
uniform float blend;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    // Helpers
    vec2 getResolution(){
      vec2 s = getTexSize(vec2(textureSize(inputImg,0)));
      if (s.x <= 0.0 || s.y <= 0.0) s = vec2(1920.0, 1080.0);
      return s;
    }
    vec2 rot(vec2 p, float a){
      float c = cos(a);
      float s = sin(a);
      return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    }
    float applyToneF(float v, float contrast, float brightness){
      v = (v - 0.5) * contrast + 0.5 + brightness;
      return clamp(v, 0.0, 1.0);
    }
    float colorDist(vec3 a, vec3 b){ return length(a - b); }

    // Sobel edge detector (luminance-based)
    float sobelEdge(vec2 uv, vec2 px){
      // acSample 3x3 luminances
      float tl = dot(texture(inputImg, clamp(uv + vec2(-px.x, -px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float  l = dot(texture(inputImg, clamp(uv + vec2(0.0, -px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float tr = dot(texture(inputImg, clamp(uv + vec2(px.x, -px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float ml = dot(texture(inputImg, clamp(uv + vec2(-px.x, 0.0), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float mm = dot(texture(inputImg, clamp(uv, vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float mr = dot(texture(inputImg, clamp(uv + vec2(px.x, 0.0), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float bl = dot(texture(inputImg, clamp(uv + vec2(-px.x, px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float  b = dot(texture(inputImg, clamp(uv + vec2(0.0, px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));
      float br = dot(texture(inputImg, clamp(uv + vec2(px.x, px.y), vec2(0.0), vec2(1.0))).rgb, vec3(0.2126,0.7152,0.0722));

      // Sobel X and Y
      float gx = -tl - 2.0*ml - bl + tr + 2.0*mr + br;
      float gy = -tl - 2.0*l - tr + bl + 2.0*b + br;
      return length(vec2(gx, gy));
    }

    // simple box blur of mask (3x3)
    float blurMask(vec2 uv, vec2 px, float radius){
      // radius expressed as number of px steps; use small kernel around uv
      float s = 0.0;
      float count = 0.0;
      int r = int(max(0.0, floor(radius)));
      for(int y = -r; y <= r; y++){
        for(int x = -r; x <= r; x++){
          vec2 off = vec2(float(x) * px.x, float(y) * px.y);
          s += sobelEdge(clamp(uv + off, vec2(0.0), vec2(1.0)), px);
          count += 1.0;
        }
      }
      return s / max(1.0, count);
    }

    void acEffectMain(){
      vec2 res = getResolution();
      vec2 uv = acScreenNorm;
      vec2 frag = uv * res;
      vec2 center = 0.5 * res;
      vec2 px = vec2(1.0 / res.x, 1.0 / res.y);

      // halftone params
      float dSize = max(1.0, dotSize);
      float dSpacing = max(1.0, spacing);
      float angDeg = angle;
      float rotAngle = radians(angDeg) + progress * 6.2831853;
      float s = scale;
      float edgeSoftness = max(0.001, edgeSoft);
      float cont = max(0.0, contrast);
      float bright = brightness;
      bool useSampleColor = colorMode;
      bool useEllipse = ellipse;
      float eX = max(0.001, ellipseX);
      float eY = max(0.001, ellipseY);
      // use renamed parameter (blend) and local name blendOut
      float blendOut = clamp(blend, 0.0, 1.0);

      // displacement params
      bool doDisp = useDisplacement;
      float dispAmountPx = dispAmount;
      float dispThresholdVal = clamp(dispThreshold, 0.0, 1.0);
      bool dispInv = dispInvert;
      float dispSoft = max(0.0, dispSoft);

      // colors
      vec3 colPrimary = primaryColor.rgb;
      vec3 colSecondary = secondaryColor.rgb;

      // edges params
      bool onlyEdges = edgesHalftone;
      float eThresh = clamp(edgeThreshold, 0.0, 1.0);
      float eBlur = max(0.0, edgeBlur);
      float eStr = max(0.0, edgeStrength);

      // rotate coordinate system
      vec2 local = frag - center;
      local = rot(local, rotAngle);
      vec2 rotPos = local + center;

      // cell coordinates and center in px
      vec2 cell = floor(rotPos / dSpacing);
      vec2 cellCenterPx = (cell + 0.5) * dSpacing;

      // acSample the source at cell center
      vec2 sampleUV = clamp(cellCenterPx / res, vec2(0.0), vec2(1.0));
      vec3 sampleColor = texture(inputImg, sampleUV).rgb;
      float lum = dot(sampleColor, vec3(0.2126, 0.7152, 0.0722));
      lum = applyToneF(lum, cont, bright);

      // compute dot radius
      float inv = 1.0 - lum;
      float baseRadius = clamp((dSize * s) * 0.5 / dSpacing, 0.0, 0.5);
      float radius = baseRadius * inv;

      // distance to cell center for this fragment (rotated px space)
      float dx = (rotPos.x - cellCenterPx.x);
      float dy = (rotPos.y - cellCenterPx.y);
      if (useEllipse){
        dx /= eX;
        dy /= eY;
      }
      float dist = length(vec2(dx, dy));
      float pxRadius = radius * dSpacing;
      float edge = max(1.0, dSpacing * 0.01) * edgeSoftness;
      float alphaDot = 1.0 - smoothstep(pxRadius - edge, pxRadius + edge, dist);

      // choose dot color
      float primaryMatch = 1.0 - smoothstep(dispThresholdVal, dispThresholdVal + 0.2, colorDist(sampleColor, colPrimary));
      vec3 dotCol;
      if (useSampleColor){
        dotCol = sampleColor;
      } else {
        dotCol = mix(colSecondary, colPrimary, primaryMatch);
      }

      // displacement mask
      float match = 1.0 - smoothstep(dispThresholdVal, dispThresholdVal + 0.25, colorDist(sampleColor, colPrimary));
      match = pow(match, 1.0 + dispSoft * 2.0);
      vec2 dir = normalize(vec2(rotPos.x - cellCenterPx.x, rotPos.y - cellCenterPx.y) + vec2(1e-6, 0.0));
      if (length(vec2(rotPos.x - cellCenterPx.x, rotPos.y - cellCenterPx.y)) < 0.5){
        dir = vec2(0.0, -1.0);
      }
      float sign = dispInv ? -1.0 : 1.0;
      vec2 dispUVoffset = sign * dir * (match * dispAmountPx) / res.y;
      vec2 displacedUV = clamp(uv + dispUVoffset, vec2(0.0), vec2(1.0));
      vec3 displacedBackground = texture(inputImg, displacedUV).rgb;

      // halftone color
      vec3 finalDotCol;
      if (useSampleColor){
        finalDotCol = sampleColor * (0.3 + 0.7 * (1.0 - lum));
      } else {
        finalDotCol = dotCol;
      }
      vec3 halftone = finalDotCol * alphaDot;

      // EDGE MASK: compute edge strength around uv (Sobel), optionally blur it, then map by threshold & strength.
      // Nova, 19/11/2026 (desempenho): só com "Edges Halftone Only" — a máscara só é usada nele. Antes saía em todo pixel:
      // o Sobel (9 leituras) dentro do desfoque de (2r+1)² pontos, ~234 leituras por pixel no padrão e ~2.600 com o
      // Edge Mask Blur no máximo, jogadas fora com a chave desligada (o padrão). O pixel não muda.
      float eMask = 0.0;
      if (onlyEdges){
        float e = sobelEdge(uv, px);        // raw edge magnitude
        if (eBlur > 0.5){
          // small blur to soften edge mask (costly kernels but small radius expected)
          float b = blurMask(uv, px, eBlur);
          e = mix(e, b, 0.6);
        }
        // normalize and apply threshold -> mask 0..1, multiply by edgeStrength parameter
        eMask = smoothstep(eThresh, eThresh + 0.25 * max(0.001, eBlur), e) * eStr;
        eMask = clamp(eMask, 0.0, 1.0);
      }

      // determine base background (displaced or original)
      vec3 baseBg = doDisp ? displacedBackground : texture(inputImg, uv).rgb;

      // compute final composition:
      // if edges-only is on, modulate halftone by edge mask so middle is unaffected
      float finalDotMix = alphaDot * blendOut;
      if (onlyEdges){
        finalDotMix *= eMask;
      }

      vec3 outCol;
      if (overlay){
        outCol = mix(baseBg, halftone, finalDotMix);
      } else {
        vec3 original = texture(inputImg, uv).rgb;
        // when replacing: allow edges-only to still mask the halftone in middle
        if (onlyEdges){
          outCol = mix(original, mix(baseBg, halftone, finalDotMix), blendOut);
        } else {
          outCol = mix(original, halftone, blendOut);
        }
      }

      acFragColor = vec4(outCol, 1.0);
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
