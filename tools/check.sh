#!/usr/bin/env bash
# Syntax-check every <script> in the pages (run after each change). Exit code 1 on any error.
cd "$(dirname "$0")/.." || exit 1
node -e '
const fs=require("fs"),{execSync}=require("child_process");let bad=0;
for (const f of ["index.html","admin.html","parent.html","editor.html"]) {
  const h=fs.readFileSync(f,"utf8"),m=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  m.forEach((x,i)=>{const t=`/tmp/chk_${f}_${i}.js`;fs.writeFileSync(t,x[1]);
    try{execSync(`node --check ${t}`,{stdio:"pipe"})}catch(e){bad++;console.log("FAIL",f,"script",i,String(e.stderr).split("\n").slice(0,4).join("\n"))}});
  console.log("ok",f,m.length,"scripts");
}
for (const f of ["shared.js","odd.js"]) try{execSync("node --check "+f,{stdio:"pipe"});console.log("ok "+f)}catch(e){bad++;console.log("FAIL "+f,String(e.stderr).split("\n").slice(0,4).join("\n"))}
process.exit(bad?1:0);'
