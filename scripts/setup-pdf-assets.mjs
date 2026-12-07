import {mkdirSync,copyFileSync,cpSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const dir=mkdtempSync(join(tmpdir(),"kenji-pdf-"));
try{
  execFileSync("npm",["install","--prefix",dir,"--ignore-scripts","--no-audit","--no-fund","--save-exact","pdfjs-dist@5.4.624"],{stdio:"inherit",timeout:120000});
  mkdirSync("assets/pdfjs",{recursive:true});
  for(const name of ["pdf.mjs","pdf.worker.mjs"])copyFileSync(join(dir,"node_modules/pdfjs-dist/legacy/build",name),join("assets/pdfjs",name));
  for(const resource of ["standard_fonts","cmaps","wasm"])cpSync(join(dir,"node_modules/pdfjs-dist",resource),join("assets/pdfjs",resource),{recursive:true});
  copyFileSync(join(dir,"node_modules/pdfjs-dist/LICENSE"),"assets/pdfjs/LICENSE");
}finally{rmSync(dir,{recursive:true,force:true});}
