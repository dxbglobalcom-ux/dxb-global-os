// How a moment becomes a picture: the room in its own floor, the room, the glass before it, the lens.
import * as THREE from './lib/three.module.js';
import { ahead } from './him.js';
import { $ } from './now.js';
import { OPENED } from './glsl.js';
import { makePost, pass, target } from './post.js';

export const canvas = $('#gl'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.info.autoReset = false;
export const cam = new THREE.PerspectiveCamera(50, 1, .04, 1500), world = new THREE.Scene(), glass = new THREE.Scene(); const twin = new THREE.PerspectiveCamera();
const v = (x) => ({ value: x });
export const shared = { t: v(0), pano: v(null), mist: v(null), env: v(null), back: v(null), depthMap: v(null), lamps: v(1), press: v(0), res: v(new THREE.Vector2()), mirrorPass: v(0), atPane: v(0) }; // atPane: how near he stands to the glass, where the room's image in it gives way to the city

const post = makePost(shared); let place, sky, spill, main, comp, mirror, back;
export function furnish(room, outside) { place = room; sky = outside; spill = place.floor.material.uniforms; world.add(sky.group, place.room, place.floor, place.pool, place.panes); }
export function size() {
  const dpr = Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight; gl.setPixelRatio(dpr); gl.setSize(w, h); cam.aspect = w / h; const W = Math.round(w * dpr), H = Math.round(h * dpr); [main, comp, mirror, back].forEach((r) => { r?.depthTexture?.dispose(); r?.dispose(); });
  main = target(W, H, { samples: 4, depthBuffer: true }); main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); comp = target(W, H, { samples: 4, depthBuffer: false });
  const small = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }; mirror = target(W >> 1, H >> 1, { depthBuffer: true, samples: 4, ...small }); back = target(W >> 1, H >> 1, small);
  shared.back.value = back.texture; shared.depthMap.value = main.depthTexture; shared.res.value.set(W, H); post.size(W, H);
}

// A point that is not a number is dropped here: in the small blurred copy the cards look through, one such point grows into a black block, and one very bright point into a white one.
const copy = pass(`uniform sampler2D s;${OPENED}void main(){vec3 c=opened(texture2D(s,q).rgb);gl_FragColor=vec4(any(isnan(c))||any(isinf(c))?vec3(0.):min(c,vec3(1.8)),1.);}`, { s: v(null) });
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { s: v(null), mirrorPass: shared.mirrorPass }, vertexShader: 'varying vec2 q;uniform float mirrorPass;void main(){q=uv;gl_Position=mirrorPass>.5?vec4(9.,9.,9.,1.):vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D s;${OPENED}void main(){gl_FragColor=vec4(opened(texture2D(s,q).rgb),1.);}` }));
sheet.frustumCulled = false; sheet.renderOrder = -1e6; glass.add(sheet);

const flip = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), look = new THREE.Vector3();
/** One picture; with `still` the floor keeps the reflection of the picture before. */
export function draw(still = false) {
  if (!seen && !gl.getContext().isContextLost()) capture();
  if (!still) reflect();
  gl.setRenderTarget(main); gl.clear(); shared.press.value = 1; gl.render(world, cam); shared.press.value = 0; copy.u.s.value = main.texture; copy.draw(gl, back);
  gl.setRenderTarget(comp); sheet.material.uniforms.s.value = main.texture; gl.render(glass, cam); post.draw(gl, comp);
}
function reflect() {
  // the room upside down, for the floor
  twin.fov = cam.fov; twin.aspect = cam.aspect; twin.near = cam.near; twin.far = cam.far; twin.position.set(cam.position.x, -cam.position.y, cam.position.z); twin.up.set(0, -1, 0); twin.lookAt(look.set(twin.position.x + ahead.x, twin.position.y - ahead.y, twin.position.z + ahead.z)); twin.updateProjectionMatrix(); twin.updateMatrixWorld();
  spill.mirrorAt.value.copy(flip).multiply(twin.projectionMatrix).multiply(twin.matrixWorldInverse); const show = (yes) => { place.floor.visible = place.pool.visible = sky.sparks.visible = yes; shared.mirrorPass.value = yes ? 0 : 1; };
  show(false); gl.setRenderTarget(mirror); gl.clear(); gl.render(world, twin); gl.render(glass, twin); show(true); spill.mirror.value = mirror.texture;
}

// What shiny things see: the room, looked at once from its middle; again if the graphics card ever drops the page's memory.
let seen = false; canvas.addEventListener('webglcontextrestored', () => { seen = false; });
function capture() {
  shared.env.value?.dispose?.();
  const eye = new THREE.PerspectiveCamera(90, 1, .1, 1200), one = target(768, 768, { depthBuffer: true, samples: 4 }), whole = target(2048, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  const lay = pass('uniform sampler2D s;uniform mat3 m;void main(){float a=(q.x-.5)*6.2831853,e=(q.y-.5)*3.1415927;vec3 c=m*vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));float z=-c.z;if(z<=0.||abs(c.x)>z*1.001||abs(c.y)>z*1.001)discard;gl_FragColor=texture2D(s,c.xy/z*.5+.5);}', { s: v(null), m: v(new THREE.Matrix3()) });
  const lamps = shared.lamps.value, bare = new THREE.Color(0); shared.lamps.value = shared.mirrorPass.value = 1; gl.setClearColor(bare, 0); eye.position.set(0, 1.7, 0); place.panes.visible = sky.group.visible = false;
  for (const [x, y, z, up] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0, 1], [0, -1, 0, -1]]) { eye.up.set(0, up ? 0 : 1, up ?? 0); eye.lookAt(x, 1.7 + y, z); eye.updateMatrixWorld(); gl.setRenderTarget(one); gl.clear(); gl.render(world, eye); lay.u.s.value = one.texture; lay.u.m.value.setFromMatrix4(eye.matrixWorldInverse); lay.draw(gl, whole); }
  shared.env.value = whole.texture; shared.lamps.value = lamps; shared.mirrorPass.value = 0; gl.setClearColor(bare, 1); place.panes.visible = sky.group.visible = true; gl.setRenderTarget(null); one.dispose(); seen = true;
}
