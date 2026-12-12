#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float zoomStrength;
uniform float opacityStrength;
uniform float speed;
uniform int ghostType;
vec2 acScreenNorm;
vec2 getTexSize(sampler2D s){return vec2(textureSize(s,0));}
vec2 getTexSize(vec2 v){return v;}

    vec2 getResolution(){ vec2 s=getTexSize(vec2(textureSize(inputImg,0))); if(s.x<=0.0||s.y<=0.0) s=vec2(1920.0,1080.0); return s; }
    const float PI=3.14159265358979323846;
    float luma(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }

    vec4 sampleLayer(vec2 uv01){ return texture(inputImg, uv01); }

    float clamp01(float x){ return clamp(x,0.0,1.0); }

    vec3 applyType(vec2 uv, vec3 src){
      if(ghostType==0){ return src; }
      if(ghostType==1){ float g=1.0 - luma(src); return vec3(g); }
      if(ghostType==2){ return vec3(1.0) - src; }
      vec2 texel=1.0/getResolution();
      float tl=luma(sampleLayer(uv+texel*vec2(-1.0,-1.0)).rgb);
      float tc=luma(sampleLayer(uv+texel*vec2( 0.0,-1.0)).rgb);
      float tr=luma(sampleLayer(uv+texel*vec2( 1.0,-1.0)).rgb);
      float ml=luma(sampleLayer(uv+texel*vec2(-1.0, 0.0)).rgb);
      float mc=luma(sampleLayer(uv).rgb);
      float mr=luma(sampleLayer(uv+texel*vec2( 1.0, 0.0)).rgb);
      float bl=luma(sampleLayer(uv+texel*vec2(-1.0, 1.0)).rgb);
      float bc=luma(sampleLayer(uv+texel*vec2( 0.0, 1.0)).rgb);
      float br=luma(sampleLayer(uv+texel*vec2( 1.0, 1.0)).rgb);
      float gx = -tl - 2.0*ml - bl + tr + 2.0*mr + br;
      float gy = -tl - 2.0*tc - tr + bl + 2.0*bc + br;
      float edge = clamp01(sqrt(gx*gx + gy*gy));
      return mix(src, vec3(1.0), edge);
    }

    void acEffectMain(){
      vec2 uv=acScreenNorm;
      vec4 base=sampleLayer(uv);
      float progress = clamp01(speed * acTime);
      float s = smoothstep(0.0, 1.0, progress);
      float op = clamp01(opacityStrength * (1.0 - s));
      float z = clamp01(zoomStrength * s);
      vec2 ctr=vec2(0.5);
      vec2 delta=uv-ctr;
      vec2 zuv=ctr + delta * (1.0 - z);
      vec4 zcol=sampleLayer(zuv);
      float mask = step(0.0,zuv.x)*step(zuv.x,1.0)*step(0.0,zuv.y)*step(zuv.y,1.0);
      vec3 proc = applyType(zuv, zcol.rgb);
      vec4 ghost = vec4(proc, base.a);
      vec4 outColor = mix(base, ghost, op*mask);
      acFragColor = outColor;
    }
  
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acEffectMain();
}
