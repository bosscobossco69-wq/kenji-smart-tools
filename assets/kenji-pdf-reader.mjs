export async function extractPdfText(file){
  if(file.size>5000000)throw Error("Choose a PDF under 5 MB.");
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(new TextDecoder().decode(bytes.subarray(0,5))!=="%PDF-")throw Error("Invalid PDF file.");
  const pdfjs=await import("./pdfjs/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("./pdfjs/pdf.worker.mjs",import.meta.url).href;
  const resourceUrl=name=>{const url=new URL("./pdfjs/"+name+"/",import.meta.url);return url.protocol==="file:"?decodeURIComponent(url.pathname):url.href;};
  const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,useSystemFonts:false,standardFontDataUrl:resourceUrl("standard_fonts"),cMapUrl:resourceUrl("cmaps"),cMapPacked:true,wasmUrl:resourceUrl("wasm")});
  let timer;
  try{
    return await Promise.race([ (async()=>{
      const doc=await task.promise;
      if(doc.numPages>30)throw Error("Choose a PDF with at most 30 pages.");
      let result="";
      for(let i=1;i<=doc.numPages;i++){
        const page=await doc.getPage(i);
        const content=await page.getTextContent();
        for(const item of content.items){
          if(typeof item.str!=="string")continue;
          result+=item.str+(item.hasEOL?"\n":" ");
          if(result.length>6000)throw Error("PDF exceeds the message limit. Choose a shorter excerpt.");
        }
        result+="\n";page.cleanup();
      }
      if(!result.trim())throw Error("No readable text. Scanned PDFs require OCR.");
      return result.trim();
    })(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("PDF reading timed out.")),20000)})]);
  }finally{clearTimeout(timer);await task.destroy();}
}
