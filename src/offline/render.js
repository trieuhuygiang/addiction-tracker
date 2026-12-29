const loaded = new Map();
function load(id) {
  if (!loaded.has(id)) {
    const mod = {};
    modules[id](mod,load);
    loaded.set(id,mod.exports);
  }
  return loaded.get(id);
}
function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
}
function render(name,ctx) {
  return views[name](ctx,(id,extra)=>render(
    id.includes('/')?id:'partials/'+id,{...ctx,...extra}
  ),escape);
}
const model=load('offline/model');
return {...model,render:(s,route,zone,notice)=>render(...model.page(s,route,zone,notice))};
