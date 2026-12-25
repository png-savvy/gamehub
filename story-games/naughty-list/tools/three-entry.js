// What the stage uses from three.js; "npm run vendor" bundles it into public/vendor/three.js so the page needs no build.
export * from 'three';
export { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
export { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
