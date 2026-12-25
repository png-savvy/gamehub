#!/bin/bash
# Pictures of staged scenes from the real graphics card (Windows Chrome, hidden).  ./shot.sh <out folder> <shots.json> [chrome|edge]   SIZE=2560,1440  PUB=<another public folder>
# shots.json: [{"name":"a","url":"scene=night&s=lastlight&n=40","js":"step(2,true)"}]   js can call snap('name') itself for several pictures ("own":1)
H=$(dirname "$(readlink -f "$0")"); O=$(readlink -f "$1"); mkdir -p "$O"; W=$(mktemp -d); trap 'kill $SRV 2>/dev/null; rm -rf "$W"' EXIT
cp -r "${PUB:-$H/../../../../public}" "$W/public"; cp "$H/shot.html" "$H/../lab.html" "$W/public/"; cp "$H/../lab.js" "$W/public/js/"; cp "$2" "$W/public/shots.json"; PORT=$((4630 + RANDOM % 300))
cat > "$W/srv.js" <<'J'
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'public'),T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'},[,,port,out]=process.argv;
http.createServer((q,r)=>{if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const d=Buffer.concat(b);if(q.url.startsWith('/img?'))fs.writeFileSync(path.join(out,path.basename(decodeURIComponent(q.url.slice(5)))+'.png'),d);else fs.appendFileSync(__dirname+'/out',d+'\n');r.end()});return}const f=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d)})}).listen(+port,'127.0.0.1');
J
: > "$W/out"; node "$W/srv.js" $PORT "$O" & SRV=$!; sleep .7; b=${3:-chrome}; TAG=le-shot-$b-$PORT; T=$(cd /mnt/c && cmd.exe /c 'echo %TEMP%' 2>/dev/null | tr -d '\r'); P="$T\\$TAG"
case $b in chrome) X="/mnt/c/Program Files/Google/Chrome/Application/chrome.exe";; edge) X="/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";; esac
"$X" --headless=new --remote-debugging-port=$((PORT + 1000)) --user-data-dir="$P" --no-first-run --mute-audio --hide-scrollbars --window-size=${SIZE:-2560,1440} "http://localhost:$PORT/shot.html" >/dev/null 2>&1 &
for i in $(seq ${WAIT:-240}); do sleep 1; grep -q '"done"' "$W/out" && break; done; grep -v '"done"' "$W/out"
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | ? { \$_.CommandLine -like '*$TAG*' -and \$_.Name -match 'chrome|msedge' } | % { Stop-Process -Id \$_.ProcessId -Force -EA 0 }; Start-Sleep 1; Remove-Item -Recurse -Force -EA 0 '$P'"
