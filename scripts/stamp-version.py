"""部署前幫網站檔案加上版本號，讓瀏覽器每次更新都會重新下載，不會用到舊檔。
用法：python3 scripts/stamp-version.py <版本號> [網站資料夾]
只改部署出去的那一份，不會改動 GitHub 上的原始檔。"""
import re, sys, pathlib

version = sys.argv[1]
root = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ".")

def clean(path):  # 先拿掉舊的 ?v=…，再加新的
    return re.sub(r"\?v=[^\"'#]*", "", path) + f"?v={version}"

# index.html：CSS 與 app.js
html = root / "index.html"
text = html.read_text(encoding="utf-8")
text = re.sub(r'(<link rel="stylesheet" href=")((?!https?:)[^"]+\.css[^"]*)(")', lambda m: m[1] + clean(m[2]) + m[3], text)
text = re.sub(r'(<script type="module" src=")([^"]+\.js[^"]*)(")', lambda m: m[1] + clean(m[2]) + m[3], text)
html.write_text(text, encoding="utf-8")

# 所有 .js：import ... from "./xxx.js" 與 import "./xxx.js"
pat = re.compile(r'((?:from|import)\s*)(["\'])(\.{1,2}/[^"\']+?\.js)(?:\?v=[^"\']*)?\2')
count = 0
for js in root.rglob("*.js"):
    if any(p in js.parts for p in ("node_modules", "docs", "scripts", ".git")):
        continue
    src = js.read_text(encoding="utf-8")
    new, n = pat.subn(lambda m: f"{m[1]}{m[2]}{clean(m[3])}{m[2]}", src)
    if n:
        js.write_text(new, encoding="utf-8"); count += n
print(f"版本 {version}：已處理 index.html 與 {count} 個 import")
