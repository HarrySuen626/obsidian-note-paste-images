# Note Paste Images · 按笔记归档粘贴图片

在 Obsidian Markdown 编辑器里粘贴图片时，自动保存到「附件/当前笔记名/」并插入嵌入链接。例如，在《光学》中粘贴 PNG，会创建 附件/光学/光学.png；同名文件会依次编号，不覆盖旧文件。不同目录下同名笔记共用该附件子目录。

支持 PNG、JPEG、GIF、WebP、BMP、AVIF。混合了非图片文件的剪贴板交还 Obsidian 处理。只有当前笔记和选区未变时才自动插入；如果切换了笔记，已保存的图片仍可手动插入。插件不发送网络请求。

## 安装

从 [Releases](https://github.com/HarrySuen626/obsidian-note-paste-images/releases) 下载 ZIP，把解压的 note-paste-images 文件夹放到当前 vault 的 .obsidian/plugins/ 下，然后重启 Obsidian，在「设置 → 第三方插件」中启用「按笔记归档粘贴图片」。这不是 Obsidian 插件商店的一键安装。

支持声明包括移动端，插件本身不依赖 Node.js 或 Electron。只有当系统剪贴板把图片作为文件交给编辑器时才会接管粘贴；手机系统和键盘的行为可能不同。尚未完成 iOS/Android 的真实粘贴验证。

## 测试

在仓库根目录运行 **node test.cjs**。测试模拟 Obsidian 的粘贴事件和文件系统，覆盖图片编号、不覆盖已有附件、混合内容以及切换笔记时的处理。
