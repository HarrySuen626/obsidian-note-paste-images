const assert = require("node:assert/strict");
const Module = require("module");
const original = Module._load;
class TFolder {}
const notices = [];
Module._load = (id,...args) => id==="obsidian" ? {
  TFolder, Plugin: class {registerEvent(){}}, Notice:class {constructor(msg){notices.push(msg)}}
} : original(id,...args);
const plugin = new (require("./plugin/main"))();
Module._load = original;
const db = new Map();
let handler, output="";
plugin.app = {
  vault: {
    adapter:{exists:async path=>db.has(path)},
    getAbstractFileByPath:path=>db.get(path),
    createFolder:async path=>db.set(path,new TFolder()),
    createBinary:async (path, bytes)=>{assert(!db.has(path));db.set(path,bytes);return {path}}
  },
  workspace:{on:(key,fn)=>{assert.equal(key,"editor-paste");handler=fn}},
  fileManager:{generateMarkdownLink:file=>"![[“".slice(0,3)+file.path+"]]"}
};
plugin.onload();
const view={file:{extension:"md",basename:"光学",path:"学习/光学.md"}};
function paste(...types){
  let prevented=false;
  handler({preventDefault(){prevented=true}, clipboardData:{files:types.map(type=>({type,arrayBuffer:async()=>Buffer.from("test")}))}},
    {getSelection:()=>"",replaceSelection:s=>output+=s},view);
  return prevented;
}
(async()=>{
  assert(!paste("application/pdf"));
  assert(!paste("image/png","application/pdf"));
  assert(!paste());
  assert(paste("image/png"));
  assert(paste("image/png","image/jpeg"));
  await plugin.queue;
  assert.equal(output,"![[附件/光学/光学.png]]![[附件/光学/光学-1.png]]\n![[附件/光学/光学.jpg]]");
  assert.equal(notices.length,0);
  db.set("附件/光学/光学-2.png","old");
  paste("image/png");
  await plugin.queue;
  assert.equal(db.get("附件/光学/光学-2.png"),"old");
  assert(output.endsWith("光学-3.png]]"));
  paste("image/png");
  view.file=null;
  await plugin.queue;
  assert.equal(notices.length,1);
  assert(output.endsWith("光学-3.png]]"));
  console.log("PASS");
})();
