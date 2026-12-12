#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform vec4 colora;
uniform vec3 position;
uniform float progressa;
uniform float progressb;
uniform float angle;
uniform float progressh;
uniform float progressg;
uniform float bright;
uniform float alpha;
uniform bool gradient;
uniform vec4 color1;
uniform vec4 color2;
uniform int blendMode;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;
mat4 acLayerToScreen;

    
    mat2 rot2m(float a){
        
	float s = sin(a);
	float c = cos(a);
	
	return mat2(c, -s, s, c);
    }
    
    vec2 l2s( vec2 v ) {
        return (vec4(v,0.,1.)*acLayerToScreen).xy;
    }
    
   /////////////////////////
    
    // Created by Per Bloksgaard/2020
    
    #define PI 3.14159265358979
    
    float derivative(vec2 p)
    {
        vec2 dx = vec2(0,0);
        vec2 dy = vec2(0,0);
     	vec2 d = p - floor(p);
        return exp2(-progressh * min((1.-d.x) * d.x, (1.-d.y) * d.y) / (dot(dx,dy) + dot(dy,dy) + 2e-3));
    }
      
    void acEffectMain()
    {
            
        vec4 texColor = texture(inputImg,acScreenNorm);
        vec4 texColorX = vec4(0.0,0.0,0.0,1.0) * texColor.a;
        
        vec2 syamjaidtz;
        // if (adaptive) { syamjaidtz = acScreenNorm; }
        // else { 
        syamjaidtz = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/acLayerSize;
        syamjaidtz.y*=acLayerSize.y/acLayerSize.x;
        // }

        syamjaidtz /= (position.z/100.0);
        // syamjaidtz /= scale;
        syamjaidtz *= rot2m((-180.0+angle)*0.0174533);
        syamjaidtz += vec2(position.x,position.y) * vec2(-1.,1.)/500.;
        
        /////////////////////////

    	vec4 result;
    	
      // vec3 tot = texture(inputImg,syamjaidtz).rgb;
      vec3 tot = vec3(0.);
      float u = progressa*0.2;
      float v = -PI*0.6-cos(1.0*0.01)*PI*0.1;
      float f = clamp(cos(0.5),0.,1.)*progressb;
      vec3 vCamTarget = vec3(0.,0.2,0.);
      vec3 vCamPos = vec3(cos(u)*sin(v)*2.,0.4+f,sin(u)*sin(v));
      vec3 vCamForward = normalize(vCamTarget-vCamPos);
      vec3 vCamRight = normalize(cross(vCamForward,vec3(0.,1.,0.)));
      vec3 vCamUp = normalize(cross(vCamRight,vCamForward));    
      for(int m=-1; m<2; m++)
      {
        for(int n=-1; n<2; n++)
        {
          vec2 o = vec2(float(m),float(n)) * 0.5;
          
          vec2 s = syamjaidtz;
          // vec2 s = (-acScreenNorm + 2.0*(acScreenNorm+o));
          // vec2 s = (-acScreenNorm + 2.0*(acScreenNorm+o))/acScreenSize.y;
          
    	  vec3 vRayDir = normalize(s.x*vCamRight+s.y*vCamUp+vCamForward*1.5);
          float d = -vCamPos.y / min(vRayDir.y,-1e-6);
          vec3 vHitPos = vCamPos + vRayDir * d;
          float sV = progressg*derivative(vHitPos.xz*2.);
          float bV = derivative(vHitPos.xz);
          tot += mix(vec3(colora.rgb), vec3(1.-max(bV,sV)), exp2(-.12*length(vCamPos.xz - vHitPos.xz)));
          // tot += mix(vec3(.79,.88,1.), vec3(1.-max(bV,sV)), exp2(-.12*length(vCamPos.xz - vHitPos.xz)));
        }
      }
      tot *= float(1./9.);
      result = vec4(vec3(tot),1.);
        
    	const vec3 luminanceWeighting = vec3(0.2126, 0.7152, 0.0722);
            vec4 gradmap;
            float luminance = dot(result.rgb, luminanceWeighting);
            gradmap = mix(color1,color2,luminance)*result.a;
        
    	vec4 factor;
        if (gradient) { factor = mix(texColorX,gradmap,1.0) * bright; }
    	else { factor = mix(texColorX,result,1.0) * bright; }
    	
    	vec4 oriTex = mix(texColor,factor,alpha);
    	
        vec4 resultfinal;
        if( blendMode==0 ) {                // normal
            resultfinal = oriTex * texColor.a;
            // resultfinal = (factor * bright) * texColor.a;
        } else if( blendMode==1 ) {         // multiply
            // factor *= bright;
            vec4 c = factor + vec4(1.)*(1.-factor.a);
            resultfinal = vec4((texColor.rgb/max(texColor.a,1e-5))*c.rgb,1.0) * texColor.a;
        } else if( blendMode==2 ) {         // screen
            // factor *= bright;
            resultfinal = vec4( 1.-((1.-(texColor.rgb/max(texColor.a,1e-5)))*(1.-oriTex.rgb)),1.0) * texColor.a;
        }
            
    	acFragColor = resultfinal;
    }


    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acLayerToScreen = mat4(1.0);
  acEffectMain();
}
