import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {DOMMatrix,ImageData,Path2D}=require(process.env.KENJI_PDF_TEST_CANVAS || "@napi-rs/canvas");
globalThis.DOMMatrix??=DOMMatrix;globalThis.ImageData??=ImageData;globalThis.Path2D??=Path2D;
import test from "node:test";
import assert from "node:assert/strict";
import {extractPdfText} from "../assets/kenji-pdf-reader.mjs";
function fixture(text="KENJI PDF test"){
 const stream="BT /F1 12 Tf "+(text.match(/.{1,20}/g)||[""]).map((line,i)=>"1 0 0 1 20 "+(100-(i%5)*15)+" Tm ("+line+") Tj").join("\n")+" ET";
 const objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream"];
 let pdf="%PDF-1.4\n";const offsets=[0];
 objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});
 const xref=pdf.length;pdf+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
 return new Blob([pdf]);
}
test("extracts text from a valid PDF",async()=>assert.match(await extractPdfText(fixture()),/KENJI PDF test/));
test("rejects invalid signature",async()=>assert.rejects(extractPdfText(new Blob(["not a PDF"])),/Invalid PDF/));
test("rejects oversized input",async()=>assert.rejects(extractPdfText(new Blob([new Uint8Array(5000001)])),/5 MB/));
test("rejects corrupted PDF",async()=>assert.rejects(extractPdfText(new Blob(["%PDF-1.4\ninvalid"])),/Invalid PDF|Invalid PDF structure/i));

test("rejects PDF with no readable text",async()=>assert.rejects(extractPdfText(fixture("")),/No readable text/));
test("rejects excessive extracted text",async()=>assert.rejects(extractPdfText(fixture("KENJI document text ".repeat(400))),/message limit/));
