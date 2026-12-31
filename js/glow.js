/* Lamplight: the slow blue glow at the top of every screen.
   On Today it gets brighter with each thing finished; elsewhere it stays low.
   Drawn with WebGL at reduced size and about 30 frames a second. It stops when hidden, scrolled away
   or covered, and holds still if animations are off. Without WebGL, the CSS gradient on #glow shows instead. */
const Glow = (() => {
  const FRAG = `precision highp float;uniform vec2 r;uniform float t,l;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float pool(vec2 u,vec2 c,float s){vec2 d=(u-c)/s;return exp(-dot(d,d));}
void main(){vec2 u=gl_FragCoord.xy/r;u.y=1.-u.y;vec2 q=vec2(u.x,u.y*1.45);
vec3 bg=vec3(.075,.082,.094);
vec2 w=q+.16*vec2(n(q*1.6+t*.09),n(q*1.6-t*.08+7.));
float a=pool(w,vec2(.8+.1*sin(t*.17),.42+.07*cos(t*.13)),.36+.2*l),b=pool(w,vec2(.2+.12*sin(t*.11+2.),.62+.08*sin(t*.15)),.34+.12*l),e=pool(w,vec2(.86+.08*sin(t*.19),.4),.15+.06*l);
vec3 c=bg+vec3(.2,.37,.6)*a*(.5+.6*l)+vec3(.2,.24,.33)*b*(.5+.5*l)+vec3(.3,.36,.4)*e*(.35+.6*l);
c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.26);c=c/(1.+.55*max(c-.2,0.));
c=mix(c,bg,.68*smoothstep(.3,.5,u.y));c=mix(c,bg,smoothstep(.55,.95,u.y));
c+=(h(gl_FragCoord.xy+fract(t))-.5)*.016;gl_FragColor=vec4(c,1.);}`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cv, gl, U = {}, level = .12, target = .12, raf = 0, last = 0, clock = 20;

  const still = () => reduced.matches || Store.state.settings.motion === false;
  const covered = () => document.hidden || scrollY > cv.clientHeight || !document.getElementById('player').hidden;

  function setup() {
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    U = { r: gl.getUniformLocation(p, 'r'), t: gl.getUniformLocation(p, 't'), l: gl.getUniformLocation(p, 'l') };
    cv.classList.add('live');
  }
  function draw() {
    const w = Math.round(cv.clientWidth * .75), h = Math.round(cv.clientHeight * .75);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, clock); gl.uniform1f(U.l, level);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    if (!gl || covered()) return;
    if (still()) { level = target; draw(); return; }
    if (now - last >= 32) {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      clock += dt * 1.6; level += (target - level) * Math.min(1, dt * 1.8);
      draw();
    }
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (gl && !raf) raf = requestAnimationFrame(frame); };

  /* called after every render */
  function set(route) {
    if (!cv) return;
    const home = route === 'home', qs = home ? Game.questsFor() : [];
    target = home && qs.length ? .12 + .88 * qs.filter(x => x.done).length / qs.length : .05;
    cv.classList.toggle('low', !home);
    wake();
  }
  window.addEventListener('DOMContentLoaded', () => {
    cv = document.getElementById('glow');
    setup();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; cv.classList.remove('live'); });
    cv.addEventListener('webglcontextrestored', () => { setup(); wake(); });
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
  });
  return { set, get level() { return target; } };
})();
