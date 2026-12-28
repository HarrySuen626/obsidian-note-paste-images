const {Plugin, Notice, TFolder} = require("obsidian");

const formats = new Map([
  ["image/png","png"], ["image/jpeg","jpg"], ["image/gif","gif"],
  ["image/webp","webp"], ["image/bmp","bmp"], ["image/avif","avif"]
]);

async function ensureFolder(vault, path) {
  if (!vault.getAbstractFileByPath(path)) {
    try { await vault.createFolder(path); }
    catch (error) {
      if (!(vault.getAbstractFileByPath(path) instanceof TFolder)) throw error;
    }
  }
  if (!(vault.getAbstractFileByPath(path) instanceof TFolder)) throw Error(path + " 已被文件占用");
}

async function saveImage(vault, name, image) {
  const dir = "附件/" + name;
  await ensureFolder(vault, "附件");
  await ensureFolder(vault, dir);
  const bytes = await image.arrayBuffer();
  const ext = formats.get(image.type);
  for (let i = 0; i < 100000; i++) {
    const path = dir + "/" + name + (i ? "-" + i : "") + "." + ext;
    if (vault.getAbstractFileByPath(path) || await vault.adapter.exists(path)) continue;
    return vault.createBinary(path, bytes);
  }
  throw Error("图片编号已用完");
}

module.exports = class NotePasteImages extends Plugin {
  onload() {
    this.queue = Promise.resolve();
    this.registerEvent(this.app.workspace.on("editor-paste", (event, editor, view) => {
      const note = view.file;
      const files = Array.from(event.clipboardData?.files || []);
      if (event.defaultPrevented || note?.extension !== "md" || !files.length ||
          files.some(file => !formats.has(file.type))) return;
      const name = note.basename;
      if (!name || /^\.{1,2}$|[\\/\0]/.test(name)) return;
      event.preventDefault();
      const reads = files.map(file => file.arrayBuffer().then(bytes => ({type:file.type, arrayBuffer:()=>bytes}), error => ({error})));
      const selected = editor.getSelection();
      this.queue = this.queue.then(async () => {
        const links = [];
        for (const read of reads) {
          try {
            const image = await read;
            if (image.error) throw image.error;
            const file = await saveImage(this.app.vault, name, image);
            const link = this.app.fileManager.generateMarkdownLink(file, note.path);
            links.push(link.startsWith("!") ? link : "!" + link);
          } catch (error) {
            console.error("note-paste-images", error);
            new Notice("图片保存或插入失败，请检查 附件/" + name + "/ 后重试。");
          }
        }
        if (!links.length) return;
        if (view.file !== note || editor.getSelection() !== selected) {
          new Notice("笔记或选区已变化，图片已保存在 附件/" + name + "/，请手动插入。");
          return;
        }
        editor.replaceSelection(links.join("\n"));
      }).catch(error => {
        console.error("note-paste-images", error);
        new Notice("无法插入链接，请检查 附件/" + name + "/。");
      });
    }));
  }
};
