// จับ scene/camera/renderer ของ three.js บนหน้าเว็บ
for (const [k,n] of [['isPerspectiveCamera','cam'],['isScene','scene'],['isWebGLRenderer','ren']]) {
  Object.defineProperty(Object.prototype,k,{configurable:true,get(){return undefined},set(v){ Object.defineProperty(this,k,{value:v,writable:true,configurable:true,enumerable:true}); (window['__'+n]=window['__'+n]||[]).push(this); }});
}
