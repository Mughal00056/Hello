#version 300 es
precision highp float;
precision highp int;
out vec4 acFragColor;
uniform float acTime;
uniform vec2 acTamanhoDaTela;
uniform float acEscalaDePixel;
uniform float gridSize;
uniform float rotationSpeed;
uniform float zoomSpeed;
uniform float warpAmount;
uniform float warpFrequency;
uniform vec4 gridColor;
uniform vec4 bgColor;
vec2 acLayerNorm;
vec2 acLayerSize;


    // Helper function for 2D rotation
    mat2 rotate2d(float angle){
        return mat2(cos(angle), -sin(angle),
                    sin(angle), cos(angle));
    }

    void acEffectMain() {
        vec2 uv = acLayerNorm;
        uv -= 0.5; // Center UVs to -0.5 to 0.5
        uv.x *= acLayerSize.x / acLayerSize.y; // Maintain aspect ratio

        float time = acTime;

        // --- Rotozoom ---
        float zoom = exp(time * zoomSpeed); // Exponential zoom for smoother effect
        float angle = time * rotationSpeed;

        uv = rotate2d(angle) * uv; // Apply rotation
        uv *= zoom; // Apply zoom

        // --- Warp Effect (using sine waves) ---
        // This adds a subtle, wave-like distortion
        uv.x += sin(uv.y * warpFrequency + time * 0.5) * warpAmount;
        uv.y += cos(uv.x * warpFrequency - time * 0.3) * warpAmount;


        // --- Create the Grid ---
        // Take the fractional part of UVs multiplied by gridSize.
        // This creates a repeating pattern where each cell goes from 0 to 1.
        vec2 grid = fract(uv * gridSize);

        // Calculate the thickness of the grid lines
        float lineWidth = 0.05; // 5% of the cell size

        // Check if the pixel is near the edge of a grid cell
        // We're looking for values close to 0 or 1 for both x and y.
        float lineX = step(1.0 - lineWidth, grid.x) + step(lineWidth, grid.x) * step(grid.x, lineWidth);
        float lineY = step(1.0 - lineWidth, grid.y) + step(lineWidth, grid.y) * step(grid.y, lineWidth);

        // Combine X and Y lines (if either is a line, it's a grid line)
        float isGridLine = min(lineX + lineY, 1.0); // Clamp to 1.0 for clean white lines

        // Interpolate between background and grid color
        vec3 finalColor = mix(bgColor.rgb, gridColor.rgb, isGridLine);

        acFragColor = vec4(finalColor, 1.0);
    }

    
void main(){
  acLayerNorm = gl_FragCoord.xy/acTamanhoDaTela;
  acLayerSize = acTamanhoDaTela;
  acEffectMain();
}
