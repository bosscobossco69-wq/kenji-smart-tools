// Illustrative walkthroughs only; never read real tool inputs.
const examples = {
  "qr": [
    "https://example.com",
    "Generate QR code",
    "QR code ready to scan"
  ],
  "whatsapp": [
    "Example phone number + message",
    "Create link",
    "Click-to-chat link ready"
  ],
  "invoice": [
    "2 items × $25",
    "Calculate invoice",
    "Subtotal: $50"
  ],
  "image": [
    "800 × 600 px",
    "Resize to 400 × 300",
    "400 × 300 px"
  ],
  "age-calculator": [
    "Born: 2000-01-01; reference: 2026-01-01",
    "Calculate age",
    "26 years"
  ],
  "case-converter": [
    "hello world",
    "Uppercase",
    "HELLO WORLD"
  ],
  "json-formatter": [
    "{\"name\":\"Kenji\"}",
    "Format JSON",
    "{\n  \"name\": \"Kenji\"\n}"
  ],
  "password-generator": [
    "Length: 16",
    "Generate password",
    "16-character password (hidden)"
  ],
  "percentage-calculator": [
    "20% of 150",
    "Calculate",
    "30"
  ],
  "tip-calculator": [
    "$100 bill · 15% tip · 2 people",
    "Calculate total",
    "$57.50 per person"
  ],
  "unit-converter": [
    "1 kilometre",
    "Convert to metres",
    "1,000 metres"
  ],
  "word-counter": [
    "Work smarter every day.",
    "Count words",
    "4 words"
  ]
};
const controls={"en":["Play","Pause","Replay"],"zh-Hans":["播放","暂停","重播"],"zh-Hant":["播放","暫停","重播"],"ms":["Main","Jeda","Main semula"],"th":["เล่น","หยุดชั่วคราว","เล่นอีกครั้ง"],"es":["Reproducir","Pausar","Repetir"],"id":["Putar","Jeda","Putar ulang"],"vi":["Phát","Tạm dừng","Phát lại"],"ja":["再生","一時停止","再生し直す"],"ko":["재생","일시 정지","다시 재생"],"fr":["Lire","Pause","Rejouer"],"de":["Abspielen","Pause","Erneut abspielen"],"pt":["Reproduzir","Pausar","Repetir"],"ar":["تشغيل","إيقاف مؤقت","إعادة التشغيل"],"hi":["चलाएँ","रोकें","फिर चलाएँ"]};
export function mountDemo(root) {
 const output=root.querySelector("[data-demo-output]"), toggle=root.querySelector("[data-demo-toggle]"), replay=root.querySelector("[data-demo-replay]");
 let timer=null, step=0, frames=[];
 const labels=()=>controls[document.documentElement.lang]||controls.en;
 function updateControls(){toggle.textContent=labels()[timer===null?0:1];replay.textContent=labels()[2];}
 new MutationObserver(updateControls).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 updateControls();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 function stop(){clearInterval(timer);timer=null;updateControls();}
 function render(){output.textContent=frames[step]||"";}
 function play(){stop();if(step>=frames.length-1)step=0;render();timer=setInterval(()=>{step++;render();if(step>=frames.length-1)stop();},1800);updateControls();}
 toggle.addEventListener("click",()=>timer?stop():play());
 replay.addEventListener("click",()=>{stop();step=0;render();if(!reduced.matches)play();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 reduced.addEventListener("change",()=>{if(reduced.matches)stop();});
 return id=>{stop();frames=examples[id]||[];step=0;render();if(frames.length&&!reduced.matches&&!document.hidden)play();};
}
