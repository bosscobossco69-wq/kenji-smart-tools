const invoiceText=key=>window.kenjiToolText?.(key)||key;
    let lastWa = '', sourceImage = null, resizedBlob = null, sourceImageUrl = null;
    const byId = (id) => document.getElementById(id);
    function makeQr(){
      const value=byId('qr-input').value.trim(), box=byId('qrcode'); box.innerHTML='';
      if(!value){byId('qr-result').textContent='Enter a URL or text first.';return;}
      if(typeof QRCode==='undefined'){byId('qr-result').textContent='QR library could not load. Check your internet connection and try again.';return;}
      new QRCode(box,{text:value,width:170,height:170,colorDark:'#071126',colorLight:'#ffffff'});
      byId('qr-result').textContent='QR code ready.';window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"qr"}}));
    }
    function downloadQr(){
      const box=byId('qrcode'), img=box.querySelector('img'), canvas=box.querySelector('canvas');
      let url='';
      if(canvas) url=canvas.toDataURL('image/png');
      else if(img && img.src) url=img.src;
      if(!url){byId('qr-result').textContent='Generate a QR code first, then download it.';return;}
      const a=document.createElement('a');a.href=url;a.download='kenji-qr-code.png';document.body.appendChild(a);a.click();a.remove();
    }
    function makeWa(){
      const phone=byId('wa-phone').value.replace(/\D/g,''), msg=byId('wa-message').value.trim();
      if(!phone){lastWa='';byId('wa-result').textContent='Enter a phone number with country code first.';return;}
      if(phone.length<7 || phone.length>15){lastWa='';byId('wa-result').textContent='Check the phone number. Include country code, digits only.';return;}
      lastWa='https://wa.me/'+phone+(msg?'?text='+encodeURIComponent(msg):'');
      byId('wa-result').textContent=lastWa;window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"whatsapp"}}));
    }
    async function copyWa(){
      if(!lastWa) makeWa(); if(!lastWa)return;
      try { await navigator.clipboard.writeText(lastWa); byId('wa-result').textContent='Link copied: '+lastWa; }
      catch(e) { byId('wa-result').textContent='Copy was blocked by the browser. Select and copy this link: '+lastWa; }
    }
    function parseMoney(){
      const raw=byId('qty').value.trim().match(/^\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*$/i);
      return raw ? {q:Number(raw[1]),p:Number(raw[2])} : null;
    }
    function escapeHtml(value){return String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
    function updateInvoice(){
      const money=parseMoney(), tax=Number(byId('tax').value)||0;
      if(!money || money.q<=0 || money.p<0){byId('invoice-preview').textContent='Enter quantity and unit price in this format: 1 x 100. Quantity must be above zero and price cannot be negative.';return;}
      if(tax<0 || tax>100){byId('invoice-preview').textContent='Enter a tax percentage between 0 and 100.';return;}
      const subtotal=money.q*money.p,total=subtotal*(1+tax/100),currency=byId('currency').value;
      byId('invoice-preview').innerHTML='<strong>'+escapeHtml(byId('biz').value||invoiceText('Your business'))+'</strong><br><small>'+invoiceText('Invoice for')+' '+escapeHtml(byId('client').value||invoiceText('Customer'))+'</small><hr><div>'+escapeHtml(byId('item').value||invoiceText('Service'))+' · '+money.q+' × '+money.p.toFixed(2)+'</div><p>'+invoiceText('Subtotal:')+' '+escapeHtml(currency)+' '+subtotal.toFixed(2)+'<br>'+invoiceText('Tax:')+' '+tax.toFixed(2)+'%<br><strong>'+invoiceText('Total:')+' '+escapeHtml(currency)+' '+total.toFixed(2)+'</strong></p>';window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"invoice"}}));
    }
    function showFileName(e){const file=e.target.files&&e.target.files[0];byId('file-name').textContent=file?file.name:'No file selected';}
    function loadImage(e){
      const file=e.target.files&&e.target.files[0]; if(!file)return;
      const maxFileSize=10*1024*1024;
      if(!file.type.startsWith('image/')){
        byId('image-result').textContent='Please choose a valid image file.';
        e.target.value='';
        return;
      }
      if(file.size>maxFileSize){
        byId('image-result').textContent='Please choose an image smaller than 10 MB.';
        e.target.value='';
        return;
      }
      if(sourceImageUrl) URL.revokeObjectURL(sourceImageUrl);
      sourceImageUrl=URL.createObjectURL(file);sourceImage=new Image();resizedBlob=null;
      sourceImage.onload=()=>{byId('img-width').value=sourceImage.width;byId('img-height').value=sourceImage.height;byId('image-result').textContent='Image ready: '+sourceImage.width+' × '+sourceImage.height+' px';};
      sourceImage.onerror=()=>{sourceImage=null;byId('image-result').textContent='This image could not be opened. Please choose another image.';};
      sourceImage.src=sourceImageUrl;
    }
    byId('img-width')?.addEventListener('input',()=>{if(byId('keep-ratio').checked&&sourceImage&&Number(byId('img-width').value)>0)byId('img-height').value=Math.max(1,Math.round(Number(byId('img-width').value)*sourceImage.height/sourceImage.width));});
    byId('img-height')?.addEventListener('input',()=>{if(byId('keep-ratio').checked&&sourceImage&&Number(byId('img-height').value)>0)byId('img-width').value=Math.max(1,Math.round(Number(byId('img-height').value)*sourceImage.width/sourceImage.height));});
    function resizeImage(download=false){
      if(!sourceImage){byId('image-result').textContent='Choose an image first.';return;}
      const width=Math.floor(Number(byId('img-width').value)),height=Math.floor(Number(byId('img-height').value));
      if(!width||!height||width<1||height<1||width>10000||height>10000){byId('image-result').textContent='Enter width and height between 1 and 10,000 pixels.';return;}
      const c=byId('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.clearRect(0,0,width,height);ctx.drawImage(sourceImage,0,0,width,height);
      c.toBlob(blob=>{if(!blob){byId('image-result').textContent='Could not export this image. Try a smaller size.';return;}resizedBlob=blob;if(download)downloadImage();byId('image-result').textContent='Resized image ready: '+width+' × '+height+' px';window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"image"}}));},'image/png');
    }
    function downloadImage(){
      if(!resizedBlob){resizeImage(true);return;}
      const url=URL.createObjectURL(resizedBlob),a=document.createElement('a');a.href=url;a.download='kenji-resized-image.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
