#!/bin/bash
# Real graphics-card timings of the looks, from WSL: runs bench.html in a hidden Windows browser with its own throwaway profile.
#   ./bench.sh [chrome|edge|firefox] [look:zombies:bosses,...]        PUB=<another public folder> to compare  FRESH=1 = forget compiled shaders first (a new player's first visit)
# Software rendering (the headless Linux Chrome) goes another way through the driver: it hid a white screen and a 15x slowdown on Direct3D.
# Numbers: fps / gap = live play at 8 players, rules included; lvlN.gpuMs = the card alone; lvlN.whole = card and processor.
H=$(dirname "$(readlink -f "$0")"); W=$(mktemp -d); trap 'kill $SRV 2>/dev/null; rm -rf "$W"' EXIT
cp -r "${PUB:-$H/../../../../public}" "$W/public"; cp "$H/bench.html" "$H/../lab.html" "$W/public/"; cp "$H/../lab.js" "$W/public/js/"
cat > "$W/srv.js" <<'J'
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'public'),T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'};
http.createServer((q,r)=>{if(q.method==='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{fs.appendFileSync(__dirname+'/out',b+'\n');r.end()});return}const f=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d)})}).listen(4620,'127.0.0.1');
J
node "$W/srv.js" & SRV=$!; sleep 1; : > "$W/out"
b=${1:-chrome}; T=$(cd /mnt/c && cmd.exe /c 'echo %TEMP%' 2>/dev/null | tr -d '\r'); P="$T\\le-bench-$b"; L=$(wslpath "$P"); [ -n "$FRESH" ] && rm -rf "$L"; mkdir -p "$L"
U="http://localhost:4620/bench.html?tag=$b&c=${2:-lastlight:70:1,lastlight:240:3,ember:240:3}"
case $b in
  chrome) X="/mnt/c/Program Files/Google/Chrome/Application/chrome.exe";; edge) X="/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";; firefox) X="/mnt/c/Program Files/Mozilla Firefox/firefox.exe";; esac
if [ $b = firefox ]; then "$X" --headless --no-remote --profile "$P" "$U" >/dev/null 2>&1 & else "$X" --headless=new --remote-debugging-port=9555 --user-data-dir="$P" --no-first-run --mute-audio --window-size=2560,1440 "$U" >/dev/null 2>&1 & fi
for i in $(seq 180); do sleep 1; grep -q '"done"' "$W/out" && break; done; grep -v '"done"' "$W/out"
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | ? { \$_.CommandLine -like '*le-bench-$b*' -and \$_.Name -match 'chrome|msedge|firefox' } | % { Stop-Process -Id \$_.ProcessId -Force -EA 0 }"
