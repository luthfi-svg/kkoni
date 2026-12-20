const $ = (id) => document.getElementById(id);
const input = $("input"), output = $("output"), message = $("message");
let activeTool = "aes";
const labels = {
  aes: ["MODULE 01","AES-256-GCM","AUTHENTICATED ENCRYPTION","ENCRYPT DATA","DECRYPT DATA"],
  base64: ["MODULE 02","BASE64","TEXT TRANSFORM","ENCODE BASE64","DECODE BASE64"],
  hex: ["MODULE 03","HEX","TEXT TRANSFORM","ENCODE HEX","DECODE HEX"],
  url: ["MODULE 04","URL ENCODING","TEXT TRANSFORM","ENCODE URL","DECODE URL"],
  rot13: ["MODULE 05","ROT13","LETTER TRANSFORM","TRANSFORM ROT13","REVERSE ROT13"]
};
function status(text, error=false){message.textContent=text;message.classList.toggle("error",error)}
function bytesToBase64(bytes){let binary="";bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary)}
function base64ToBytes(str){const binary=atob(str.trim());return Uint8Array.from(binary,c=>c.charCodeAt(0))}
function bytesToHex(bytes){return [...bytes].map(b=>b.toString(16).padStart(2,"0")).join("")}
function hexToBytes(str){const s=str.replace(/\s+/g,"");if(!s||s.length%2||!/^[0-9a-f]+$/i.test(s))throw Error("Format HEX tidak valid.");return new Uint8Array(s.match(/.{2}/g).map(x=>parseInt(x,16)))}
function rot13(str){return str.replace(/[a-zA-Z]/g,c=>String.fromCharCode(c.charCodeAt(0)+(c.toLowerCase()<="m"?13:-13)))}
function randomBytes(n){return crypto.getRandomValues(new Uint8Array(n))}
async function deriveKey(pass,salt){
  const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encrypt(text,pass){
  const salt=randomBytes(16),iv=randomBytes(12),key=await deriveKey(pass,salt);
  const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(text));
  return JSON.stringify({v:1,alg:"AES-256-GCM",kdf:"PBKDF2-SHA-256",iterations:310000,salt:bytesToBase64(salt),iv:bytesToBase64(iv),data:bytesToBase64(new Uint8Array(cipher))},null,2);
}
async function decrypt(payload,pass){
  let obj;try{obj=JSON.parse(payload)}catch{throw Error("Payload bukan JSON CryptoTerminal yang valid.")}
  if(obj.v!==1||obj.alg!=="AES-256-GCM"||obj.kdf!=="PBKDF2-SHA-256"||obj.iterations!==310000)throw Error("Format atau versi payload tidak didukung.");
  const key=await deriveKey(pass,base64ToBytes(obj.salt));
  try{
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:base64ToBytes(obj.iv)},key,base64ToBytes(obj.data));
    return new TextDecoder().decode(plain);
  }catch{throw Error("Dekripsi gagal: passphrase salah atau data telah berubah.")}
}
async function run(decryptMode=false){
  const value=input.value;
  if(!value){status("ERROR — INPUT KOSONG",true);return}
  try{
    let result;
    switch(activeTool){
      case "aes":{
        const pass=$("password").value;
        if(!pass){status("ERROR — PASSPHRASE WAJIB DIISI",true);return}
        if(pass.length<10){status("ERROR — GUNAKAN PASSPHRASE MINIMAL 10 KARAKTER",true);return}
        result=decryptMode?await decrypt(value,pass):await encrypt(value,pass);break;
      }
      case "base64": result=decryptMode?new TextDecoder("utf-8",{fatal:true}).decode(base64ToBytes(value)):bytesToBase64(new TextEncoder().encode(value));break;
      case "hex": result=decryptMode?new TextDecoder("utf-8",{fatal:true}).decode(hexToBytes(value)):bytesToHex(new TextEncoder().encode(value));break;
      case "url": result=decryptMode?decodeURIComponent(value):encodeURIComponent(value);break;
      case "rot13": result=rot13(value);break;
    }
    output.value=result;status("SUCCESS — OPERATION COMPLETED");
  }catch(e){status("ERROR — "+(e.message||"OPERASI GAGAL"),true)}
}
function selectTool(tool){
  activeTool=tool;
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool));
  const l=labels[tool];$("module-id").textContent=l[0];$("module-title").textContent=l[1];$("module-tag").textContent=l[2];
  $("aes-options").hidden=tool!=="aes";$("primary").textContent="[ "+l[3]+" ]";$("secondary").textContent="CLEAR";
  input.value="";output.value="";status("READY — "+l[1]+" MODULE SELECTED");
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>selectTool(b.dataset.tool)));
$("primary").addEventListener("click",()=>run(false));
$("secondary").addEventListener("click",()=>{input.value="";output.value="";status("CLEARED — READY")});
$("copy").addEventListener("click",async()=>{if(!output.value){status("NOTHING TO COPY",true);return}try{await navigator.clipboard.writeText(output.value);status("OUTPUT COPIED TO CLIPBOARD")}catch{status("CLIPBOARD ACCESS DENIED",true)}});
$("toggle-password").addEventListener("click",()=>{const p=$("password");p.type=p.type==="password"?"text":"password";$("toggle-password").textContent=p.type==="password"?"SHOW":"HIDE"});
input.addEventListener("input",()=>{$("input-count").textContent=input.value.length.toLocaleString()+" CHARS"});
// AES uses an explicit mode switch to prevent accidental encryption/decryption confusion.
$("primary").addEventListener("contextmenu",e=>e.preventDefault());
$("primary").addEventListener("dblclick",()=>run(true));
$("primary").title="Klik untuk encode/encrypt. Double-click untuk decode/decrypt.";
$("primary").insertAdjacentHTML("afterend",'<button id="decrypt" class="secondary-btn" type="button">DECODE / DECRYPT</button>');
$("decrypt").addEventListener("click",()=>run(true));
