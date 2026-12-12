#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform sampler2D inputImg;
uniform float zoom;
uniform float speed;
uniform float moblur;
uniform float darkmatter;
uniform float brightness;
vec2 acScreenNorm;
vec2 acScreenSize;
vec2 acLayerSize;
vec2 acLayerCenter;


        #define iterations 14
        #define formuparam 0.53

        #define volsteps 16
        #define stepsize 0.1

        //#define zoom   0.300
        #define tile   0.850
        //#define speed  0.010

        //#define brightness 0.0015
        //#define darkmatter 0.300
        #define distfading 0.730
        #define saturation 0.450

        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
        }

        void acEffectMain() {

            vec4 texColor = texture(inputImg,acScreenNorm);
            if( texColor.a <= 0.0001 )
                discard;

            // --- Inputs ------------------------------------
            vec2 fragCoord = gl_FragCoord.xy;
            vec2 iResolution = acScreenSize;
            float iTime = acTime;
            vec2 iMouse = vec2(.5,.5);

            // --- Shader -------------------------------------

            //get coords and direction

            vec2 uv = ((vec2(acScreenNorm.x,1.0-acScreenNorm.y)*acScreenSize)-acLayerCenter)/acLayerSize;
            uv.y*=acLayerSize.y/acLayerSize.x;
            //vec2 uv=fragCoord.xy/iResolution.xy-.5;
            //uv.y*=iResolution.y/iResolution.x;

            vec3 dir=vec3(uv*zoom,1.);
            float time=iTime*speed+.25;

            //mouse rotation
            float a1=.5+iMouse.x/iResolution.x*2.;
            float a2=.8+iMouse.y/iResolution.y*2.;
            mat2 rot1=mat2(cos(a1),sin(a1),-sin(a1),cos(a1));
            mat2 rot2=mat2(cos(a2),sin(a2),-sin(a2),cos(a2));
            dir.xz*=rot1;
            dir.xy*=rot2;
            vec3 from=vec3(1.,.5,0.5);
            
            // Motion Blur jitter
            float jitter = (hash(uv + iTime) - 0.5) * moblur;
            float blurTime = time + jitter * speed * 2.0;

            from+=vec3(blurTime*2.,blurTime,-2.);
            from.xz*=rot1;
            from.xy*=rot2;

            //volumetric rendering
            float s=0.1,fade=1.;
            vec3 v=vec3(0.);
            for (int r=0; r<volsteps; r++) {
                vec3 p=from+s*dir*.5;
                p = abs(vec3(tile)-mod(p,vec3(tile*2.))); // tiling fold
                float pa,a=pa=0.;
                for (int i=0; i<iterations; i++) {
                    p=abs(p)/dot(p,p)-formuparam; // the magic formula
                    a+=abs(length(p)-pa); // absolute sum of average change
                    pa=length(p);
                }
                float dm=max(0.,darkmatter-a*a*.001); //dark matter
                a*=a*a; // add contrast
                if (r>6) fade*=1.-dm; // dark matter, don't render near
                //v+=vec3(dm,dm*.5,0.);
                v+=fade;
                v+=vec3(s,s*s,s*s*s*s)*a*brightness*fade; // coloring based on distance
                fade*=distfading; // distance fading
                s+=stepsize;
            }
            v=mix(vec3(0.,v.g,length(v)),v,saturation); //color adjust
            acFragColor = vec4(v*.01,1.);
        }

    
void main(){
  acScreenNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acScreenSize = acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acLayerCenter = acTamanhoDaTela*0.5;
  acEffectMain();
}
