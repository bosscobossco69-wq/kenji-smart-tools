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
export function mountDemo(root) {
 const output=root.querySelector("[data-demo-output]"), toggle=root.querySelector("[data-demo-toggle]"), replay=root.querySelector("[data-demo-replay]");
 let timer=null, step=0, frames=[];
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 function stop(){clearInterval(timer);timer=null;toggle.textContent="Play";}
 function render(){output.textContent=frames[step]||"";}
 function play(){stop();if(step>=frames.length-1)step=0;render();toggle.textContent="Pause";timer=setInterval(()=>{step++;render();if(step>=frames.length-1)stop();},1800);}
 toggle.addEventListener("click",()=>timer?stop():play());
 replay.addEventListener("click",()=>{stop();step=0;render();if(!reduced.matches)play();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 reduced.addEventListener("change",()=>{if(reduced.matches)stop();});
 return id=>{stop();frames=examples[id]||[];step=0;render();if(frames.length&&!reduced.matches&&!document.hidden)play();};
}
