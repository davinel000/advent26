export function mountGallery(root){
 const style=document.createElement("style");
 style.textContent=`
 .memory-gallery{margin:27px 0 0;padding-top:20px;border-top:1px solid var(--line);font-size:15px}
 .memory-gallery p{font-size:15px;line-height:1.55}
 .memory-gallery form{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
 .memory-gallery input{flex:1;min-width:145px;width:100%;font:16px/1.3 Arial,sans-serif;padding:12px;border:1px solid var(--line);background:#fffaf0;color:var(--ink);border-radius:4px}
 .memory-gallery button{font:600 14px/1.4 Arial,sans-serif;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);padding:11px 15px;cursor:pointer;min-height:44px}
 .memory-gallery button.primary{background:#40594d;color:white;border-color:#40594d}
 .memory-gallery button:disabled{opacity:.55;cursor:default}
 .memory-gallery [hidden]{display:none!important}
 .memory-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;align-items:start;margin:15px 0 8px}
 .memory-grid button{display:block;width:100%;border:0;border-radius:0;padding:0;min-height:0;background:#e4ddd0;box-shadow:0 3px 9px #20282612;overflow:hidden}
 .memory-grid button:nth-child(5n+1){grid-column:span 2}
 .memory-grid img{display:block;width:100%;height:auto;object-fit:contain}
 .memory-grid button:focus-visible{outline:2px solid var(--red);outline-offset:3px}
 .memory-bar{display:flex;justify-content:space-between;align-items:center;gap:10px}
 .memory-bar span{font:11px/1.5 ui-monospace,monospace;color:var(--secondary)}
 .memory-status{color:var(--red);min-height:0}
 .memory-lightbox{width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:16px;border:0;background:#161714;color:#f4f1e8}
 .memory-lightbox[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
 .memory-lightbox img{max-width:100%;max-height:calc(100dvh - 150px);object-fit:contain;touch-action:pan-y}
 .memory-lightbox nav{display:flex;align-items:center;justify-content:center;gap:18px;width:100%}
 .memory-lightbox button{background:transparent;color:#f4f1e8;border:1px solid #6c6d65;border-radius:4px;min-height:44px;min-width:44px;font-size:17px}
 .memory-lightbox .close{align-self:flex-end;padding:6px 12px}
 .memory-lightbox .count{font:12px ui-monospace,monospace;min-width:62px;text-align:center}
 `;
 document.head.append(style);
 const section=document.createElement("section");section.className="memory-gallery";
 section.innerHTML='<div class="memory-lock"><p>Здесь собраны осколки воспоминаний. Чтобы открыть их, введи код.</p><form><input type="password" placeholder="Код альбома" aria-label="Код альбома" autocomplete="off" autocapitalize="off" spellcheck="false" required><button class="primary" type="submit">Открыть</button></form></div><p class="memory-status" role="status" aria-live="polite"></p><div class="memory-content" hidden><div class="memory-bar"><span>20 фрагментов</span><button type="button" class="shuffle">Перемешать</button></div><div class="memory-grid"></div></div>';
 root.append(section);
 const lock=section.querySelector(".memory-lock"),form=section.querySelector("form"),input=form.querySelector("input"),submit=form.querySelector("button"),status=section.querySelector(".memory-status"),content=section.querySelector(".memory-content"),grid=section.querySelector(".memory-grid");
 const dialog=document.createElement("dialog");dialog.className="memory-lightbox";
 dialog.innerHTML='<button type="button" class="close" aria-label="Закрыть">×</button><img alt="Воспоминание"><nav><button type="button" class="prev" aria-label="Предыдущая фотография">←</button><span class="count"></span><button type="button" class="next" aria-label="Следующая фотография">→</button></nav>';
 document.body.append(dialog);const full=dialog.querySelector("img"),count=dialog.querySelector(".count");
 let photos=[],order=[],pos=0,blobCache=null,focusTile=null,swipeStart=null;
 function display(){full.src=order[pos].url;full.alt="Воспоминание "+(pos+1);count.textContent=(pos+1)+" / "+order.length}
 function step(n){if(!order.length)return;pos=(pos+n+order.length)%order.length;display()}
 function open(i,tile){pos=i;focusTile=tile;display();dialog.showModal()}
 dialog.querySelector(".close").onclick=()=>dialog.close();
 dialog.querySelector(".prev").onclick=()=>step(-1);dialog.querySelector(".next").onclick=()=>step(1);
 dialog.addEventListener("close",()=>{full.removeAttribute("src");focusTile?.focus()});
 dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();step(-1)}else if(e.key==="ArrowRight"){e.preventDefault();step(1)}});
 full.addEventListener("touchstart",e=>{swipeStart=e.changedTouches[0].clientX},{passive:true});
 full.addEventListener("touchend",e=>{if(swipeStart===null)return;const dx=e.changedTouches[0].clientX-swipeStart;swipeStart=null;if(Math.abs(dx)>50)step(dx<0?1:-1)},{passive:true});
 function shuffle(){order=[...photos];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 grid.replaceChildren();order.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Открыть фотографию "+(i+1));const im=document.createElement("img");im.src=p.url;im.width=p.w;im.height=p.h;im.alt="";im.loading=i<3?"eager":"lazy";im.decoding="async";b.append(im);b.onclick=()=>open(i,b);grid.append(b)});}
 section.querySelector(".shuffle").onclick=shuffle;
 async function unlock(raw){if(submit.disabled)return;const code=raw.toUpperCase().replace(/[^A-Z2-7]/g,"");if(code.length!==20){status.textContent="Проверь код альбома.";return}
 submit.disabled=true;status.textContent="Открываю воспоминания…";
 try{
 if(!globalThis.crypto?.subtle)throw new Error("crypto");
 if(!blobCache){const response=await fetch("./assets/12-gallery.bin",{cache:"no-store"});if(!response.ok)throw new Error("fetch");blobCache=new Uint8Array(await response.arrayBuffer());if(blobCache.length<45){blobCache=null;throw new Error("fetch")}}
 const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:blobCache.slice(0,16),iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
 let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:blobCache.slice(16,28)},key,blobCache.slice(28))}catch(e){throw new Error("password")}
 const decoded=JSON.parse(new TextDecoder().decode(plain));
 photos=decoded.map(p=>({w:p.w,h:p.h,url:URL.createObjectURL(new Blob([Uint8Array.from(atob(p.data),c=>c.charCodeAt(0))],{type:"image/webp"}))}));
 input.value="";lock.hidden=true;status.textContent="";content.hidden=false;shuffle();
 }catch(e){status.textContent=e.message==="password"?"Код не подошёл. Попробуй ещё раз.":e.message==="crypto"?"Для открытия нужен современный браузер с HTTPS.":"Альбом пока недоступен. Попробуй ещё раз."}
 finally{submit.disabled=false}}
 form.addEventListener("submit",e=>{e.preventDefault();unlock(input.value)});
 const hash=new URLSearchParams(location.hash.slice(1));if(hash.has("album")){const code=hash.get("album");history.replaceState(null,"",location.pathname+location.search);unlock(code)}
}
