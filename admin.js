
const BD_BRAND_DEFAULTS={businessName:"Baker's Dawgs",tagline:"Best Dawgs in Town",phone:"8282051139",email:"dawgsbaker@gmail.com",logo:"",background:"",primary:"#15100b",accent:"#ffc21a",specialEnabled:false,specialTitle:"",specialMessage:""};
function getBusinessBranding(){try{return {...BD_BRAND_DEFAULTS,...JSON.parse(localStorage.getItem("bdBusinessBranding")||"{}")};}catch(e){return {...BD_BRAND_DEFAULTS};}}
async function loadBusinessBrandingForm(){
 let b={...BD_BRAND_DEFAULTS};
 try{const cloud=await bdGetBusinessBranding();if(cloud)b={...b,businessName:cloud.business_name,tagline:cloud.tagline,phone:cloud.phone,email:cloud.email,logo:cloud.logo_url,background:cloud.background_url,primary:cloud.primary_color,accent:cloud.accent_color,specialEnabled:cloud.special_enabled,specialTitle:cloud.special_title,specialMessage:cloud.special_message};}catch(e){try{b={...b,...JSON.parse(localStorage.getItem("bdBusinessBranding")||"{}")};}catch(_){}}
 localStorage.setItem("bdBusinessBranding",JSON.stringify(b));
 const rawSpecial=String(b.specialMessage||"");const scheduleMatch=rawSpecial.match(/\[\[BD_DAY:(every|[0-6])\]\]/),hoursMatch=rawSpecial.match(/\[\[BD_HOURS:(manual|standard|daily)\]\]/);b.specialDay=scheduleMatch?scheduleMatch[1]:"every";b.autoHours=hoursMatch?hoursMatch[1]:"manual";b.specialMessage=rawSpecial.replace(/\n?\[\[BD_DAY:(every|[0-6])\]\]/,"").replace(/\n?\[\[BD_HOURS:(manual|standard|daily)\]\]/,"").trim();
 const map={brandBusinessName:"businessName",brandTagline:"tagline",brandPhone:"phone",brandEmail:"email",brandLogo:"logo",brandBackground:"background",brandPrimary:"primary",brandAccent:"accent",brandSpecialTitle:"specialTitle",brandSpecialMessage:"specialMessage",brandSpecialDay:"specialDay",brandAutoHours:"autoHours"};
 Object.entries(map).forEach(([id,key])=>{const el=document.getElementById(id);if(el)el.value=b[key]||"";});
 const special=document.getElementById("brandSpecialEnabled");if(special)special.checked=b.specialEnabled===true;
 updateBrandPreview();updateSetupChecklist();
}
async function saveBusinessBranding(){
 const val=id=>(document.getElementById(id)?.value||"").trim();
 const specialDay=document.getElementById("brandSpecialDay")?.value||"every";
 const autoHours=document.getElementById("brandAutoHours")?.value||"manual";
 const b={businessName:val("brandBusinessName")||BD_BRAND_DEFAULTS.businessName,tagline:val("brandTagline")||BD_BRAND_DEFAULTS.tagline,phone:val("brandPhone"),email:val("brandEmail"),logo:val("brandLogo"),background:val("brandBackground"),primary:document.getElementById("brandPrimary")?.value||BD_BRAND_DEFAULTS.primary,accent:document.getElementById("brandAccent")?.value||BD_BRAND_DEFAULTS.accent,specialEnabled:!!document.getElementById("brandSpecialEnabled")?.checked,specialTitle:val("brandSpecialTitle"),specialMessage:val("brandSpecialMessage")+(specialDay!=="every"?`\n[[BD_DAY:${specialDay}]]`:"")+(autoHours!=="manual"?`\n[[BD_HOURS:${autoHours}]]`:"")};
 const s=document.getElementById("brandingStatus");if(s)s.textContent="Saving branding to all devices…";
 try{await bdSaveBusinessBranding(b);localStorage.setItem("bdBusinessBranding",JSON.stringify(b));if(s)s.textContent="Saved — customer website/app will use these settings.";alert("Business branding saved for all devices.");return true;}catch(e){console.error(e);if(s)s.textContent="Could not save branding to the cloud.";alert("Could not save branding. Make sure you are signed in as staff.");return false;}
}
async function previewBusinessBranding(){if(await saveBusinessBranding())window.open("index.html?brand_preview=1","_blank");}
async function resetBusinessBranding(){if(!confirm("Reset business branding to the installed defaults?"))return;const map={brandBusinessName:"businessName",brandTagline:"tagline",brandPhone:"phone",brandEmail:"email",brandLogo:"logo",brandBackground:"background",brandPrimary:"primary",brandAccent:"accent",brandSpecialTitle:"specialTitle",brandSpecialMessage:"specialMessage"};Object.entries(map).forEach(([id,key])=>{const el=document.getElementById(id);if(el)el.value=BD_BRAND_DEFAULTS[key]||"";});const special=document.getElementById("brandSpecialEnabled");if(special)special.checked=false;updateBrandPreview();await saveBusinessBranding();}

function upgradeCustomizationUI(){
 const branding=document.querySelector(".ownerBranding");
 if(branding&&!branding.dataset.upgraded){
  branding.dataset.upgraded="1";
  branding.classList.add("ownerToolsPanel");
  branding.innerHTML=`<details class="ownerTools"><summary><span><b>Owner Settings</b><small>Business name, artwork, colors, and special offers</small></span><em>OPEN</em></summary><div class="ownerToolsBody"><div class="sectionTitle"><div><span class="eyebrow">PRIVATE OWNER CONTROLS</span><b>Business setup</b><small>These settings are hidden during daily order work.</small></div><div class="brandPreview" id="brandPreview"><span>LIVE LOOK</span><strong id="brandPreviewName">Baker's Dawgs</strong></div></div><div class="brandingFields"><label>Business name<input id="brandBusinessName" type="text" placeholder="Your Restaurant" oninput="updateBrandPreview()"></label><label>Tagline<input id="brandTagline" type="text" placeholder="Order ahead. Pick it up hot."></label><label>Phone<input id="brandPhone" type="tel" placeholder="555-555-5555"></label><label>Email<input id="brandEmail" type="email" placeholder="orders@example.com"></label><label>Primary color<input id="brandPrimary" type="color" value="#15100b" oninput="updateBrandPreview()"></label><label>Accent color<input id="brandAccent" type="color" value="#ffc21a" oninput="updateBrandPreview()"></label></div><div class="artworkUpload"><div><b>Logo artwork</b><small>Upload a logo from this phone or tablet, or paste an image link.</small><input id="brandLogo" type="url" placeholder="Paste logo image link"><input id="brandLogoUpload" type="file" accept="image/*"></div><button type="button" class="secondaryButton" onclick="document.getElementById('brandLogoUpload').click()">UPLOAD LOGO</button></div><div class="artworkUpload"><div><b>Full background artwork</b><small>Use a food photo, texture, or your own branded background.</small><input id="brandBackground" type="url" placeholder="Paste background image link"><input id="brandBackgroundUpload" type="file" accept="image/*"></div><button type="button" class="secondaryButton" onclick="document.getElementById('brandBackgroundUpload').click()">UPLOAD BACKGROUND</button></div><div class="buttonRow"><button type="button" onclick="saveBusinessBranding()">SAVE BRAND LOOK</button><button type="button" class="secondaryButton" onclick="previewBusinessBranding()">PREVIEW CUSTOMER SCREEN</button><button type="button" class="textButton" onclick="resetBusinessBranding()">RESET</button></div><small id="brandingStatus">Changes save to the restaurant template.</small></div></details>`;
  branding.querySelector(".buttonRow")?.insertAdjacentHTML("beforebegin",`<div class="specialEditor"><span class="eyebrow">OPTIONAL DAILY SPECIAL</span><label class="specialToggle"><input id="brandSpecialEnabled" type="checkbox"> Show a special on the customer menu</label><label>Show it<select id="brandSpecialDay"><option value="every">Every day</option><option value="0">Sunday only</option><option value="1">Monday only</option><option value="2">Tuesday only</option><option value="3">Wednesday only</option><option value="4">Thursday only</option><option value="5">Friday only</option><option value="6">Saturday only</option></select></label><label>Special headline<input id="brandSpecialTitle" type="text" maxlength="45" placeholder="Today’s Special"></label><label>Special message<input id="brandSpecialMessage" type="text" maxlength="120" placeholder="Example: Free cake slice with a meal today."></label></div><details class="ownerTools operationalTools"><summary><span><b>Operations & backups</b><small>Inventory warnings, closeout protection, and a safe backup file.</small></span><em>OPEN</em></summary><div class="ownerToolsBody"><div id="inventoryManager"></div><div class="buttonRow"><button type="button" class="secondaryButton" onclick="downloadSystemBackup()">DOWNLOAD BACKUP</button><button type="button" class="secondaryButton" onclick="setAdminView('orders')">OPEN DAILY CLOSEOUT</button></div></div></details>`);
  branding.querySelector(".operationalTools")?.insertAdjacentHTML("beforebegin",`<div class="specialEditor"><span class="eyebrow">AUTOMATIC ONLINE ORDERING HOURS</span><label>Schedule<select id="brandAutoHours"><option value="manual">Manual only — use the Open / Pause button</option><option value="standard">Baker’s Dawgs regular hours: Mon–Wed 11–2; Thu–Fri 11–2 & 5–8</option><option value="daily">Every day, 11 AM–2 PM</option></select></label><small>The customer ordering page follows this schedule automatically. You can still pause orders anytime.</small></div>`);
  document.getElementById("brandLogoUpload")?.addEventListener("change",e=>uploadBrandImage(e.target,"brandLogo"));
 document.getElementById("brandBackgroundUpload")?.addEventListener("change",e=>uploadBrandImage(e.target,"brandBackground"));
  renderInventoryPanel();
 }
 const ownerBody=document.querySelector(".ownerToolsPanel .ownerToolsBody");
 if(ownerBody&&!document.getElementById("ownerSecurityTools")){const security=document.createElement("details");security.id="ownerSecurityTools";security.className="ownerTools securityTools";security.innerHTML="<summary><span><b>Security</b><small>Change the signed-in staff password or this device’s manager PIN.</small></span><em>OPEN</em></summary><div class='ownerToolsBody'><div class='sectionTitle'><div><span class='eyebrow'>ACCOUNT SECURITY</span><b>Password & manager PIN</b><small>Manager approval is required before either credential can be changed.</small></div></div><div class='brandingFields'><label>New staff password<input id='ownerNewPassword' type='password' autocomplete='new-password' placeholder='12+ characters'></label><label>Confirm staff password<input id='ownerConfirmPassword' type='password' autocomplete='new-password' placeholder='Repeat password'></label></div><div class='buttonRow'><button type='button' onclick='changeStaffPassword()'>CHANGE STAFF PASSWORD</button></div><div class='brandingFields'><label>New manager PIN<input id='ownerNewPin' type='password' inputmode='numeric' maxlength='8' autocomplete='new-password' placeholder='4–8 digits'></label><label>Confirm manager PIN<input id='ownerConfirmPin' type='password' inputmode='numeric' maxlength='8' autocomplete='new-password' placeholder='Repeat PIN'></label></div><div class='buttonRow'><button type='button' class='secondaryButton' onclick='changeManagerPin()'>CHANGE MANAGER PIN</button></div><small id='ownerSecurityStatus' role='status' aria-live='polite'>Password requirements: at least 12 characters, including 1 uppercase letter, 1 lowercase letter, 1 number, and 1 symbol. Manager PIN: 4–8 digits. Use a unique password and a PIN employees cannot easily guess.</small></div>";ownerBody.appendChild(security);}
 const manager=document.querySelector("#menuAvailabilityControls")?.closest(".menuControls");
 if(manager&&!manager.dataset.upgraded){
  manager.dataset.upgraded="1";
  manager.classList.add("menuManager");
  (manager.querySelector(":scope > .bdSectionContent > div:first-child")||manager.querySelector(":scope > div:first-of-type"))?.replaceWith(Object.assign(document.createElement("div"),{className:"sectionTitle",innerHTML:`<div><span class="eyebrow">MENU BUILDER</span><b>Menu items</b><small>Edit prices, descriptions, and availability.</small></div><button type="button" onclick="openMenuItemEditor()">＋ ADD MENU ITEM</button>`}));
  (manager.querySelector(":scope > .bdSectionContent")||manager).insertAdjacentHTML("beforeend",`<div id="menuBuilderFooter" class="menuBuilderFooter"><button type="button" class="secondaryButton" onclick="restoreSampleMenu(this)">RESTORE SAMPLE MENU</button><small>Menu changes save immediately and update the customer screen.</small></div>`);
  manager.querySelector(".sectionTitle")?.insertAdjacentHTML("afterend",`<div id="menuFilterTabs" class="menuFilterTabs"></div>`);
 }
}
async function changeStaffPassword(){
 if(!await requireManagerApproval("change the staff password"))return;
 const first=document.getElementById("ownerNewPassword"),second=document.getElementById("ownerConfirmPassword"),status=document.getElementById("ownerSecurityStatus");
 const password=first?.value||"",confirmPassword=second?.value||"";
 if(!strongPassword(password)){if(status)status.textContent="Use at least 12 characters with uppercase, lowercase, a number, and a symbol.";return;}
 if(password!==confirmPassword){if(status)status.textContent="The two passwords do not match.";return;}
 try{if(!await bdRefreshSession())throw new Error("Your staff session expired. Sign in again first.");await bdUpdatePassword(bdToken(),password);if(first)first.value="";if(second)second.value="";if(status)status.textContent="Staff password changed successfully.";}catch(e){if(status)status.textContent=e?.message||"Could not change the staff password.";}
}
async function changeManagerPin(){
 if(!await requireManagerApproval("change the manager PIN"))return;
 const first=document.getElementById("ownerNewPin"),second=document.getElementById("ownerConfirmPin"),status=document.getElementById("ownerSecurityStatus");
 const pin=(first?.value||"").trim(),confirmPin=(second?.value||"").trim();
 if(!/^\\d{4,8}$/.test(pin)){if(status)status.textContent="Use a 4–8 digit manager PIN.";return;}
 if(pin!==confirmPin){if(status)status.textContent="The two PIN entries do not match.";return;}
 const hash=await hashPin(pin);localStorage.setItem("bdStaffPinHash",hash);localStorage.setItem("bdManagerPinHash",hash);managerApprovalUntil=Date.now()+5*60*1000;if(first)first.value="";if(second)second.value="";if(status)status.textContent="Manager PIN changed successfully on this device.";
}
function updateBrandPreview(){const name=document.getElementById("brandBusinessName")?.value||"Your Restaurant";const primary=document.getElementById("brandPrimary")?.value||"#15100b";const accent=document.getElementById("brandAccent")?.value||"#ffc21a";const p=document.getElementById("brandPreview"),t=document.getElementById("brandPreviewName");if(p){p.style.background=primary;p.style.borderColor=accent;}if(t){t.textContent=name;t.style.color=accent;}}
function setPreviewMode(mode,button){previewMode=mode;document.querySelector(".brandPreview")?.classList.toggle("tabletPreview",mode==="tablet");document.querySelectorAll(".previewSwitch button").forEach(b=>b.classList.toggle("active",b===button));}
function updateSetupChecklist(){const box=document.getElementById("setupSteps");if(!box)return;const checks=[["Business details",!!document.getElementById("brandBusinessName")?.value&&!!document.getElementById("brandPhone")?.value],["Brand colors",!!document.getElementById("brandPrimary")?.value&&!!document.getElementById("brandAccent")?.value],["Artwork",!!document.getElementById("brandLogo")?.value||!!document.getElementById("brandBackground")?.value],["Menu",editableMenuItems.length>0]];box.innerHTML=checks.map(([label,done])=>`<span class="${done?"done":""}">${done?"✓":"○"} ${label}</span>`).join("");}
async function uploadBrandImage(input,targetId){
 const file=input?.files?.[0];if(!file)return;
 if(!file.type.startsWith("image/")){alert("Please choose an image file.");return;}
 const status=document.getElementById("brandingStatus");if(status)status.textContent="Preparing artwork…";
 const source=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
 const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=source;});
 const max=1600,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
 const data=canvas.toDataURL("image/jpeg",.88);if(data.length>1800000){alert("That image is still too large. Please choose a smaller photo.");return;}
 const field=document.getElementById(targetId);if(field)field.value=data;if(status)status.textContent="Artwork ready — press Save Brand Look to publish it.";
}

const statuses=["New","Accepted","Cooking","Ready","Completed","Voided"];
let currentFilter="all";
let hideCompleted=true;
let knownOrderIds=new Set();
let firstOrderLoad=true;
let orderingOpen=null;
let prepMinutes=20;
let menuAvailability={};
let soundEnabled=localStorage.getItem("bdSoundEnabled")!=="false";
const sampleMenu = [["flyer-0","Hot Dawgs","Carolina Classic","Anna's Homemade Slaw, mustard, chili & onions",3.28],["hot-sauerkraut","Hot Dawgs","Sauerkraut & Mustard Dawg","Sauerkraut & yellow mustard",3.28],["flyer-1","Hot Dawgs","Chili & Cheez Dawg","Chili & cheese",3.28],["hot-4","Hot Dawgs","Chili, Onion & Mustard Dawg","Chili, fresh onions & yellow mustard",3.28],["hot-5","Hot Dawgs","Sweet Relish & Mustard Dawg","Sweet relish & yellow mustard",3.28],["flyer-4","Hot Dawgs","Loaded Dawg","Choose 6–8 toppings",4.25],["flyer-5","Hot Dawg Combos","Carolina Classic Combo","Includes chips and a canned drink",6.56],["combo-2","Hot Dawg Combos","Sauerkraut & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["combo-3","Hot Dawg Combos","Chili & Cheez Dawg Combo","Includes chips and a canned drink",6.56],["combo-chili-onion","Hot Dawg Combos","Chili, Onion & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["combo-5","Hot Dawg Combos","Sweet Relish & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["flyer-10","Drinks & Sides","12 oz can","Mountain Dew • Pepsi • Diet Pepsi",1.5],["drink-wild-cherry-pepsi","Drinks & Sides","Wild Cherry Pepsi (bottle)","Ice cold",2],["drink-2","Drinks & Sides","Bottled Water","",1],["flyer-9","Drinks & Sides","Chips","",1.8],
["flyer-11", "Drinks & Sides", "Sweet Tea", "Sweet tea with ice", 1.75],
["slaw-cup-small", "Drinks & Sides", "Small Slaw Cup", "Anna's Homemade Slaw", 3.50],
["slaw-cup-large", "Drinks & Sides", "Large Slaw Cup", "Anna's Homemade Slaw", 6.50]];
let editableMenuItems=[];
let currentMenuCategory="All";
let previewMode="phone";
const windowCanFlavors=["Mountain Dew","Pepsi","Diet Pepsi"];
const isWindowCan=item=>/^(12 oz can|canned drinks?)$/i.test(item.item_name);
let windowSaleCart=[];
const windowHotDogSelected=new Set();
let windowSaleDraft={name:"",phone:"",payment:""};
let windowSaleDiscount={amount:0,reason:""};
let windowSaleLastAdded="";
const loyaltyRewardName="Free Hot Dawg (Loyalty)";
const birthdayRewardName="Free Hot Dawg (Birthday)";
let windowLoyalty=null;
let windowLoyaltyTimer;
let windowSaleHoldTimer=null;
let windowSaleHoldHandled=false;
let windowSaleSaving=false;
let windowSalePending=null;
let windowSaleNotice="";
let recentOrderBannerTimer=null;
let managerApprovalUntil=0;

function ticketCode(order){const digits=String(order?.id||"").replace(/\D/g,"");return digits.slice(-4).padStart(4,"0")||"0000";}
function inventorySettings(){try{return JSON.parse(localStorage.getItem("bdInventorySettings")||"{}");}catch(e){return {};}}
function saveInventorySettings(settings){localStorage.setItem("bdInventorySettings",JSON.stringify(settings));}
function inventoryUsage(){
 const used={};
 (typeof bdDailySummary==="function"?bdDailySummary().items:[]).forEach(line=>{used[line.name]=(used[line.name]||0)+Number(line.count||0);});
 return used;
}
function lowStockItems(){
 const settings=inventorySettings(),used=inventoryUsage();
 return Object.entries(settings).map(([name,config])=>({name,onHand:Number(config.onHand||0)-Number(used[name]||0),warning:Number(config.warning||0),sold:Number(used[name]||0)})).filter(item=>item.warning>0&&item.onHand<=item.warning);
}
function salesSnapshot(){
 const summary=typeof bdDailySummary==="function"?bdDailySummary():{items:[],payments:{},completedTotal:0,completedCount:0};
 const top=[...(summary.items||[])].sort((a,b)=>Number(b.count||0)-Number(a.count||0)).slice(0,3);
 const completed=(summary.completed||[]),byHour={};completed.forEach(order=>{const hour=new Date(order.created_at).getHours();byHour[hour]=(byHour[hour]||0)+1;});
 const busiest=Object.entries(byHour).sort((a,b)=>b[1]-a[1])[0];
 const hourLabel=busiest?new Date(2000,0,1,Number(busiest[0])).toLocaleTimeString([], {hour:"numeric"}):"—";
 const card=Object.entries(summary.payments||{}).filter(([,value])=>Number(value.total||0)>0).map(([name,value])=>`${name.replace(/^Square — /,"")}: $${Number(value.total).toFixed(2)}`).join(" • ")||"No payments completed yet";
 return {top,hour:hourLabel,hourCount:busiest?.[1]||0,paymentText:card,total:Number(summary.completedTotal||0),count:Number(summary.completedCount||0)};
}
function shiftKey(day=typeof bdLocalDayKey==="function"?bdLocalDayKey():new Date().toLocaleDateString("en-CA")){return "bdShifts:"+day;}
function shiftsToday(){try{return JSON.parse(localStorage.getItem(shiftKey())||"[]");}catch(e){return [];}}
function saveShifts(shifts){localStorage.setItem(shiftKey(),JSON.stringify(shifts));}
function shiftHours(shift){const end=shift.out?new Date(shift.out):new Date();return Math.max(0,(end-new Date(shift.in))/36e5);}
function renderTimeClock(){
 const box=document.getElementById("timeClock");if(!box)return;
 const shifts=shiftsToday(),open=shifts.filter(shift=>!shift.out),rows=shifts.map((shift,index)=>`<div class="shiftRow"><span><b>${esc(shift.name)}</b><small>${new Date(shift.in).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}${shift.out?` – ${new Date(shift.out).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}`:" • CLOCKED IN"}</small></span><strong>${shiftHours(shift).toFixed(2)}h</strong>${shift.out?"":`<button type="button" onclick="clockOut(${index})">CLOCK OUT</button>`}</div>`).join("");
 const hours=shifts.reduce((total,shift)=>total+shiftHours(shift),0);
 box.innerHTML=`<div class="sectionTitle"><div><span class="eyebrow">SHIFT CLOCK</span><b>Employee time</b><small>Simple shift tracking for today. The closeout file includes the hours.</small></div><div class="shiftTotal">${hours.toFixed(2)} total hrs</div></div><div class="clockInRow"><input id="clockEmployeeName" maxlength="50" placeholder="Employee name"><button type="button" onclick="clockInEmployee()">CLOCK IN</button></div>${open.length?`<div class="clockedIn">● ${open.length} employee${open.length===1?"":"s"} clocked in</div>`:""}<div class="shiftRows">${rows||"<p class='windowEmpty'>No shifts started today.</p>"}</div>`;
}
function clockInEmployee(){const input=document.getElementById("clockEmployeeName"),name=input?.value.trim();if(!name){alert("Enter the employee’s name first.");return;}const shifts=shiftsToday();if(shifts.some(shift=>!shift.out&&shift.name.toLowerCase()===name.toLowerCase())){alert(`${name} is already clocked in.`);return;}shifts.push({name,in:new Date().toISOString(),out:null});saveShifts(shifts);renderTimeClock();}
function clockOut(index){const shifts=shiftsToday();if(!shifts[index]||shifts[index].out)return;shifts[index].out=new Date().toISOString();saveShifts(shifts);renderTimeClock();}
let bdUnacknowledgedOrderIds=new Set();
let bdOrderAlertInterval=null;
const bdAlertedOrderIds=new Set();
let bdOrderAlertAudio=null;
function bdStopOrderAlert(){if(navigator.vibrate)navigator.vibrate(0);if(bdOrderAlertAudio){bdOrderAlertAudio.close().catch(()=>{});bdOrderAlertAudio=null;}if(bdOrderAlertInterval){clearInterval(bdOrderAlertInterval);bdOrderAlertInterval=null}}
function bdUpdateOrderAlert(){
 let banner=document.getElementById("newOrderBanner");
 if(!banner){banner=document.createElement("button");banner.id="newOrderBanner";banner.type="button";banner.onclick=bdAcknowledgeNewOrders;document.body.append(banner)}
 const count=bdUnacknowledgedOrderIds.size;
 banner.textContent=count?"🔔 "+count+" NEW ORDER"+(count===1?"":"S")+" — TAP TO ACKNOWLEDGE & READ":"";
 banner.classList.toggle("show",count>0);
 banner.hidden=!count;
 const freshIds=[...bdUnacknowledgedOrderIds].filter(id=>!bdAlertedOrderIds.has(id));
 if(freshIds.length){freshIds.forEach(id=>bdAlertedOrderIds.add(id));playOrderAlert(5);}
 if(!count)bdStopOrderAlert();
}
function bdSetupCollapsibleSections(){
 const app=document.getElementById("app");if(!app)return;
 const sections=[...app.querySelectorAll(":scope > section, :scope > div[data-admin-view], :scope > section[data-admin-view]")].filter(el=>!el.closest(".annaSlawDrawer")&&!["orders","dailyCloseout","annaSlawPanel"].includes(el.id)&&!el.classList.contains("adminViewTabs")&&!el.classList.contains("toolbar"));
 for(const section of sections){
  if(section.dataset.bdCollapsible)return;
  const title=section.querySelector("h2, .sectionTitle b, div > b");
  if(!title)continue;
  section.dataset.bdCollapsible="yes";
  const button=document.createElement("button");button.type="button";button.className="bdSectionToggle";button.textContent="− Collapse "+title.textContent.trim();button.setAttribute("aria-expanded","true");
  const children=[...section.children];const content=document.createElement("div");content.className="bdSectionContent";
  for(const child of children)content.append(child);
  section.append(button,content);
  button.onclick=()=>{const closed=content.hidden=!content.hidden;button.textContent=(closed?"+ Expand ":"− Collapse ")+title.textContent.trim();button.setAttribute("aria-expanded",String(!closed))};
 }
}
window.addEventListener("DOMContentLoaded",bdSetupCollapsibleSections);
function bdAcknowledgeNewOrders(){
 const ids=[...bdUnacknowledgedOrderIds];bdUnacknowledgedOrderIds.clear();bdUpdateOrderAlert();
 setAdminView("orders");
 if(!ids.length)return;
 // Acknowledging the alarm does not silently change the order's kitchen status.
 // Read every item, option, item note, and order note.
 const orders=ids.map(id=>(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id))).filter(Boolean);
 if(!orders.length)return;
 lastSpokenOrderId=orders[orders.length-1].id;
 if(window.bdKitchenVoiceNavigation)window.bdKitchenVoiceNavigation.focusOrder(lastSpokenOrderId);
 speakKitchenText(orders.map(order=>orderSpeechText(order)).join(". Next order. "),orders.map(order=>order.id));

}
function showNewOrderBanner(count){bdUpdateOrderAlert()}
async function requireManagerApproval(action){
 if(Date.now()<managerApprovalUntil)return true;
 const pin=prompt(`Manager PIN required to ${action}.`);if(pin===null)return false;
 const expected=localStorage.getItem("bdManagerPinHash")||localStorage.getItem("bdStaffPinHash")||DEFAULT_STAFF_PIN_HASH;
 if(await hashPin(pin.trim())!==expected){alert("Manager PIN did not match.");return false;}
 managerApprovalUntil=Date.now()+5*60*1000;return true;
}
function renderInventoryPanel(){
 const box=document.getElementById("inventoryManager");if(!box)return;
 const settings=inventorySettings(),used=inventoryUsage(),items=editableMenuItems.filter(item=>item.available!==false);
 const rows=items.map(item=>{const config=settings[item.item_name]||{},onHand=config.onHand??"",warning=config.warning??"";const remaining=onHand===""?"—":Math.max(0,Number(onHand)-Number(used[item.item_name]||0));return `<label class="inventoryRow"><span><b>${esc(item.item_name)}</b><small>Sold today: ${used[item.item_name]||0} • remaining: ${remaining}</small></span><input data-inventory-name="${esc(item.item_name)}" data-inventory-field="onHand" inputmode="numeric" placeholder="On hand" value="${onHand}"><input data-inventory-name="${esc(item.item_name)}" data-inventory-field="warning" inputmode="numeric" placeholder="Warn at" value="${warning}"></label>`;}).join("");
 const low=lowStockItems();
 const snapshot=salesSnapshot();
 box.innerHTML=`<div class="salesSnapshot"><span><b>$${snapshot.total.toFixed(2)}</b><small>Completed today</small></span><span><b>${snapshot.hour}</b><small>${snapshot.hourCount?`${snapshot.hourCount} order${snapshot.hourCount===1?"":"s"}`:"No busy hour yet"}</small></span><span><b>${snapshot.top[0]?esc(snapshot.top[0].name):"—"}</b><small>${snapshot.top[0]?`${snapshot.top[0].count} sold`:"Top seller"}</small></span></div><div class="salesPaymentMix"><b>Payment mix</b><small>${esc(snapshot.paymentText)}</small></div>${snapshot.top.length?`<div class="topSellers"><b>Best sellers today</b>${snapshot.top.map((item,index)=>`<span>${index+1}. ${esc(item.name)} <strong>${item.count}</strong></span>`).join("")}</div>`:""}<div id="timeClock"></div><div class="sectionTitle"><div><span class="eyebrow">INVENTORY</span><b>Low-stock warnings</b><small>Set opening counts once each day. Completed sales reduce the remaining count automatically.</small></div><button type="button" class="secondaryButton" onclick="saveInventoryFromPanel()">SAVE COUNTS</button></div>${low.length?`<div class="lowStockAlert">⚠ ${low.map(item=>`${esc(item.name)}: ${item.onHand} left`).join(" • ")}</div>`:""}<div class="inventoryHeaders"><span>Item</span><span>On hand</span><span>Warn at</span></div><div class="inventoryRows">${rows||"<p>Open Menu once to load items.</p>"}</div>`;renderTimeClock();
}
async function saveInventoryFromPanel(){
 if(!await requireManagerApproval("change inventory counts"))return;
 const settings=inventorySettings();document.querySelectorAll("#inventoryManager input[data-inventory-name]").forEach(input=>{const name=input.dataset.inventoryName,field=input.dataset.inventoryField;settings[name]=settings[name]||{};settings[name][field]=Math.max(0,Number(input.value||0));});saveInventorySettings(settings);renderInventoryPanel();alert("Inventory counts saved on this tablet.");
}
function downloadSystemBackup(){
 const backup={saved_at:new Date().toISOString(),business:JSON.parse(localStorage.getItem("bdBusinessBranding")||"{}"),inventory:inventorySettings(),shifts:shiftsToday(),menu:editableMenuItems,orders:window.bdCurrentOrders||[]};
 if(window.BakersDawgsAndroid?.saveText){window.BakersDawgsAndroid.saveText(`Bakers_Dawgs_Backup_${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(backup,null,2),"application/json");return;}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}));a.download=`Bakers_Dawgs_Backup_${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function printOrderReceipt(id){
 const order=(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id));if(!order)return;
 if(window.BakersDawgsAndroid?.printText){
  const lines=["Baker's Dawgs",`Receipt #${ticketCode(order)}`,order.customer_name||"Customer",order.pickup_time||"Now",order.status||"",...(order.items||[]).map(i=>`${Number(i.quantity||1)} × ${windowTicketItemName(i)}${i.options?" — "+windowTicketItemOptions(i):""} — $${(Number(i.price||0)*Number(i.quantity||1)).toFixed(2)}`),`Total: $${Number(order.total||0).toFixed(2)}`,`Payment: ${order.payment_method||"Pay at pickup"}`];
  window.BakersDawgsAndroid.printText("Baker's Dawgs Receipt",lines.join("\n"));return;
 }
 const rows=(order.items||[]).map(i=>`<tr><td>${esc(windowTicketItemName(i))}${i.options?`<br><small>${esc(windowTicketItemOptions(i))}</small>`:""}</td><td>${Number(i.quantity||1)} × $${Number(i.price||0).toFixed(2)}</td></tr>`).join("");
 const win=window.open("","_blank");if(!win){alert("Allow pop-ups to print the receipt.");return;}
 win.document.write(`<main style="font:16px Arial;max-width:360px;margin:20px auto"><h1>Baker's Dawgs</h1><h2>Receipt #${ticketCode(order)}</h2><p>${esc(order.customer_name||"Customer")}<br>${esc(order.phone||"")}<br>${esc(order.pickup_time||"")} • ${esc(order.status||"")}</p><table style="width:100%;border-collapse:collapse">${rows}</table><hr><h2>Total: $${Number(order.total||0).toFixed(2)}</h2><p>Payment: ${esc(order.payment_method||"Pay at pickup")}</p></main>`);win.document.close();win.focus();win.print();
}
function textCustomerReady(id){
 const order=(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id));if(!order)return;
 const phone=String(order.phone||"").replace(/\D/g,"");if(phone.length<10){alert("This order does not have a valid phone number.");return;}
 const message=`Baker's Dawgs: Your order #${ticketCode(order)} is ready for pickup. Thank you!`;
 location.href=`sms:${phone}?body=${encodeURIComponent(message)}`;
}
function repeatOrderAtWindow(id){
 const order=(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id));if(!order)return;
 windowSaleCart=[];
 windowHotDogSelected.clear();
 const menu=windowMenuItems();
 for(const line of order.items||[]){
  if(isCustomWindowDog(line)){
   const base=windowHotDogBase();
   if(base)windowSaleCart.push({id:base.id,name:base.item_name,price:windowHotDogPrice(base,windowTicketItemOptions(line).split(", ").length),quantity:Math.max(1,Number(line.quantity)||1),options:line.options});
   continue;
  }
  const canFlavor=windowCanFlavors.find(flavor=>line.name===flavor+" (12 oz can)"||(isWindowCan({item_name:line.name})&&line.options===flavor));
  const item=canFlavor?menu.find(isWindowCan):menu.find(entry=>entry.item_name===line.name);
  if(item)windowSaleCart.push({id:item.id,name:item.item_name,price:Number(item.price),quantity:Math.max(1,Number(line.quantity)||1),options:canFlavor});
 }
 windowSaleDraft={name:order.customer_name||"",phone:order.phone||"",payment:""};windowSaleLastAdded=`Repeated ticket #${ticketCode(order)}`;windowSalePending=null;windowSaleNotice="";setAdminView("window",false);
}
function loyaltyPhoneKey(value){
 const digits=String(value||"").replace(/\D/g,"");
 return /^1?[0-9]{10}$/.test(digits)?digits.slice(-10):"";
}
function loyaltySummary({progress,rewards}){
 return `${progress} of 5 paid hot dogs toward the next reward${rewards?` • ${rewards} free hot dog${rewards===1?"":"s"} available`:""}`;
}
function addLoyaltyReward(phone,style){
 if(windowSaleSaving||loyaltyPhoneKey(windowSaleDraft.phone)!==phone)return;
 if(windowSaleCart.some(line=>line.id==="loyalty-reward"))return;
 windowSaleCart.push({id:"loyalty-reward",name:loyaltyRewardName,price:0,quantity:1,options:style,phone});
 windowSaleLastAdded=loyaltyRewardName;
 renderWindowOrder(false);
}
function regularHotDogStyles(){
 return windowMenuItems().filter(item=>item.category==="Hot Dawgs"&&!/loaded/i.test(item.item_name));
}
function isWindowReward(line){
 return line.id==="loyalty-reward"||line.id==="birthday-reward";
}
function addBirthdayReward(){
 if(windowSaleSaving||windowSaleCart.some(line=>line.id==="birthday-reward"))return;
 saveWindowSaleDraft();
 const styles=regularHotDogStyles();
 if(!styles.length){alert("No regular hot dogs are available on the menu.");return;}

 const dialog=document.createElement("dialog");
 dialog.className="birthdayRewardDialog";
 dialog.setAttribute("aria-labelledby","birthdayRewardHeading");
 dialog.innerHTML=`<form method="dialog">
  <h2 id="birthdayRewardHeading">Free birthday hot dog</h2>
  <p>Check a valid ID and confirm the customer's birthday is today.</p>
  <label>Customer phone <input name="phone" type="tel" maxlength="30" required></label>
  <label>Hot dog style <select name="style" required></select></label>
  <p class="birthdayRewardError" role="alert"></p>
  <div class="buttonRow"><button type="button" class="secondaryButton">Cancel</button><button type="submit">ID checked · Add free hot dog</button></div>
 </form>`;
 const form=dialog.querySelector("form");
 const phoneInput=form.elements.namedItem("phone");
 const styleSelect=form.elements.namedItem("style");
 const error=dialog.querySelector(".birthdayRewardError");
 phoneInput.value=windowSaleDraft.phone;
 for(const item of styles)styleSelect.append(new Option(item.item_name,item.item_name));
 form.querySelector('button[type="button"]').onclick=()=>dialog.close();
 form.onsubmit=event=>{
  event.preventDefault();
  if(windowSaleSaving||windowSaleCart.some(line=>line.id==="birthday-reward")){dialog.close();return;}
  const phone=loyaltyPhoneKey(phoneInput.value);
  if(!phone){error.textContent="Enter a full 10-digit phone number.";return;}
  windowSaleDraft.phone=phoneInput.value.trim();
  windowSaleCart.push({id:"birthday-reward",name:birthdayRewardName,price:0,quantity:1,options:styleSelect.value,phone});
  windowSaleLastAdded=birthdayRewardName;
  dialog.close();
  renderWindowOrder(false);
  scheduleWindowLoyaltyLookup();
  document.getElementById("windowCustomerPhone")?.focus();
 };
 dialog.addEventListener("close",()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
function renderWindowLoyalty(){
 const panel=document.getElementById("windowLoyaltyStatus");
 if(!panel)return;
 const phone=loyaltyPhoneKey(document.getElementById("windowCustomerPhone")?.value);
 const lookup=windowLoyalty?.phone===phone?windowLoyalty:null;
 panel.hidden=!lookup;
 panel.replaceChildren();
 if(!lookup)return;
 const {status,error}=lookup;
 if(!status){
  panel.textContent=error?"Could not check rewards.":"Checking rewards…";
  if(error){
   const retry=document.createElement("button");
   retry.type="button";
   retry.textContent="Retry rewards";
   retry.onclick=()=>scheduleWindowLoyaltyLookup(true);
   panel.append(retry);
  }
  return;
 }
 const title=document.createElement("b");
 title.textContent=status.rewards?"FREE HOT DOG AVAILABLE":"BAKER'S DAWGS REWARDS";
 const progress=document.createElement("span");
 progress.textContent=loyaltySummary(status);
 panel.append(title,progress);
 const styles=regularHotDogStyles();
 if(!status.rewards||!styles.length||windowSaleCart.some(line=>line.id==="loyalty-reward"))return;
 const select=document.createElement("select");
 select.setAttribute("aria-label","Free hot dog style");
 for(const item of styles)select.append(new Option(item.item_name,item.item_name));
 const redeem=document.createElement("button");
 redeem.type="button";
 redeem.textContent="ADD FREE HOT DOG";
 redeem.onclick=()=>{saveWindowSaleDraft();addLoyaltyReward(phone,select.value);};
 panel.append(select,redeem);
}
function scheduleWindowLoyaltyLookup(retry=false){
 const phone=loyaltyPhoneKey(document.getElementById("windowCustomerPhone")?.value);
 if(retry!==true&&windowLoyalty?.phone===phone){renderWindowLoyalty();return;}
 clearTimeout(windowLoyaltyTimer);
 const lookup=phone?{phone,status:null,error:false}:null;
 windowLoyalty=lookup;
 renderWindowLoyalty();
 if(!lookup)return;
 windowLoyaltyTimer=setTimeout(async()=>{
  try{lookup.status=await bdGetLoyaltyStatus(phone);}
  catch(_){lookup.error=true;}
  if(windowLoyalty===lookup)renderWindowLoyalty();
 },350);
}
function checkWindowLoyalty(){
 saveWindowSaleDraft();
 const modal=document.createElement("div");
 modal.className="loyaltyModal";
 modal.innerHTML=`<section><button type="button" class="closeLoyalty" aria-label="Close loyalty">×</button><span class="eyebrow">BAKER'S DAWGS REWARDS</span><h2>Check customer loyalty</h2><p>Customers earn one free regular hot dog for every five paid hot dogs.</p><label>Customer phone<input id="loyaltyPhone" inputmode="tel" maxlength="30" value="${esc(windowSaleDraft.phone||"")}" placeholder="(828) 555-1234"></label><button type="button" id="checkLoyaltyButton">CHECK LOYALTY</button><div id="loyaltyResultBox" aria-live="polite"></div></section>`;
 document.body.append(modal);
 const close=()=>modal.remove();
 modal.querySelector(".closeLoyalty").onclick=close;
 modal.addEventListener("click",event=>{if(event.target===modal)close();});
 const phoneInput=modal.querySelector("#loyaltyPhone"),result=modal.querySelector("#loyaltyResultBox");
 const button=modal.querySelector("#checkLoyaltyButton");
 const check=async()=>{
  if(button.disabled)return;
  const entered=phoneInput.value,phone=loyaltyPhoneKey(entered);
  if(!phone){result.textContent="Enter a full 10-digit phone number first.";return;}
  button.disabled=true;
  result.textContent="Checking rewards…";
  try{
   const status=await bdGetLoyaltyStatus(phone);
   if(!modal.isConnected||phoneInput.value!==entered)return;
   result.textContent=loyaltySummary(status);
   windowSaleDraft.phone=entered;
   windowLoyalty={phone,status};
   renderWindowOrder(false);
  }catch(_){result.textContent="Rewards could not be checked. Check the connection and try again.";}
  finally{button.disabled=false;}
 };
 button.onclick=check;
 phoneInput.addEventListener("keydown",event=>{if(event.key==="Enter")check();});
 setTimeout(()=>phoneInput.focus(),40);
}
async function availableLoyaltyReward(phone,includeProgress=false){
 const key=loyaltyPhoneKey(phone);
 if(!key)return "";
 try{
  const status=await bdGetLoyaltyStatus(key);
  if(includeProgress)return ` • ${loyaltySummary(status)}.`;
  return status.rewards?` • ${status.rewards} free hot dog${status.rewards===1?"":"s"} available.`:"";
 }catch(_){return "";}
}

function esc(v=""){
 return String(v).replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",
  '"':"&quot;","'":"&#39;"
 }[c]));
}

function updateClock(){
 const el=document.querySelector("#clock");
 if(el) el.textContent=new Date().toLocaleString([], {weekday:"short",hour:"numeric",minute:"2-digit"});
}

function isLate(o){
 if(o.status==="Completed"||!o.pickup_time) return false;
 const [h,m]=String(o.pickup_time).split(":").map(Number);
 if(Number.isNaN(h)||Number.isNaN(m)) return false;
 const due=new Date(o.created_at); due.setHours(h,m,0,0);
 return Date.now()>due.getTime();
}

function nextStatus(status){
 const i=statuses.indexOf(status);
 return i>=0&&i<4?statuses[i+1]:null;
}

function statusActionLabel(status){
 return ({New:"ACCEPT ORDER",Accepted:"START COOKING",Cooking:"MARK READY",Ready:"COMPLETE ORDER"})[status]||"";
}

function waitTime(created){
 const mins=Math.max(0,Math.floor((Date.now()-new Date(created).getTime())/60000));
 return mins<1?"just now":mins===1?"1 min ago":`${mins} mins ago`;
}

function toggleSound(){
 soundEnabled=!soundEnabled;
 localStorage.setItem("bdSoundEnabled",String(soundEnabled));
 const btn=document.querySelector("#soundToggle");
 if(btn) btn.textContent=soundEnabled?"🔔 Alerts On":"🔕 Alerts Off";
 bdStopOrderAlert();
 playOrderAlert(1,true);
}

function playOrderAlert(durationSeconds=5,preview=false){
 if(!soundEnabled&&!preview) return;
 bdStopOrderAlert();
 try{
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  bdOrderAlertAudio=ctx;
  const master=ctx.createGain();master.gain.value=.4;master.connect(ctx.destination);
  const duration=preview?1:Math.min(5,Math.max(1,Number(durationSeconds)||5));
  const chime=(frequency,start)=>{
   for(const [ratio,volume] of [[1,.65],[2,.15],[3,.035]]){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type="sine";osc.frequency.value=frequency*ratio;
    const at=ctx.currentTime+start,end=ctx.currentTime+Math.min(duration,start+.85);
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(gain);gain.connect(master);osc.start(at);osc.stop(end);
   }
  };
  for(let start=0;start<duration;start+=1.6){chime(880,start);if(start+.35<duration)chime(659.25,start+.35);}
  ctx.resume?.().catch(()=>{});
  bdOrderAlertInterval=setTimeout(()=>{
   if(bdOrderAlertAudio===ctx){bdOrderAlertAudio=null;bdOrderAlertInterval=null;}
   ctx.close().catch(()=>{});
  },duration*1000);
 }catch(e){}
 if(navigator.vibrate) navigator.vibrate(preview?80:[180,80,260]);
}


// Fingerprint unlock opens a saved staff session; first sign-in still requires a password.
let nativeEnrollmentUserId="";
async function onNativeBiometricSuccess(purpose){
 if(purpose==="enroll"){
  try{
   const userId=nativeEnrollmentUserId||(await bdCurrentStaffUser()).id;
   localStorage.setItem("bdNativeBiometricUserId",userId);
   nativeEnrollmentUserId="";
   setBiometricButtonLabels();
   setBiometricStatus("Fingerprint unlock is ready for this staff account.");
  }catch(e){setBiometricStatus("Could not link fingerprint. Sign in again and retry.",true);}
  return;
 }
 if(!localStorage.getItem("bdNativeBiometricUserId")){alert("Sign in and enable fingerprint unlock for this staff account first.");return;}
 try{
  if(!await bdRefreshSession())throw new Error("Staff session expired. Sign in with your password again.");
  const user=await bdCurrentStaffUser();
  if(user.id!==localStorage.getItem("bdNativeBiometricUserId"))throw new Error("This fingerprint unlock belongs to a different staff account. Sign in with your own password.");
  document.querySelector("#pinGate")?.classList.add("hidden");
  showBoard();
 }catch(e){alert(e.message||"Please sign in with your staff password.");location.reload();}
}
function onNativeBiometricError(message){setBiometricStatus("Fingerprint unavailable: "+message,true);}
function setBiometricButtonLabels(){
 const native=!!window.BakersDawgsAndroid?.authenticateBiometric;
 const main=document.getElementById("biometricBtn"),pin=document.querySelector("#pinGate .biometric"),enroll=document.getElementById("enrollBiometricBtn"),board=document.getElementById("enrollBiometricBoardBtn"),shortcut=document.getElementById("biometricSetupShortcut");
 const enrolled=native?!!localStorage.getItem("bdNativeBiometricUserId"):!!localStorage.getItem("bdWebPasskeyEnrolled");
 if(main)main.textContent=native?"🔐 USE FINGERPRINT":"🔐 USE PHONE FINGERPRINT / PASSKEY";
 if(pin)pin.textContent=native?"🔐 USE FINGERPRINT":"🔐 USE PHONE FINGERPRINT / PASSKEY";
 if(enroll)enroll.textContent=native?"Enable fingerprint for this device":"Enable phone fingerprint / passkey";
 if(board)board.textContent=native?"🔐 SET UP FINGERPRINT":"🔐 SET UP PHONE FINGERPRINT / PASSKEY";
 if(shortcut)shortcut.textContent=native?"🔐 SET UP FINGERPRINT":"🔐 SET UP PHONE FINGERPRINT / PASSKEY";
 if(board)board.hidden=enrolled;
 if(shortcut)shortcut.hidden=enrolled;
}
function ensureBoardBiometricButton(){
 const toolbar=document.querySelector(".toolbar");
 if(toolbar&&!document.getElementById("enrollBiometricBoardBtn")){
  const button=document.createElement("button");
  button.id="enrollBiometricBoardBtn";
  button.type="button";
  button.className="biometric";
  button.onclick=enrollBiometric;
  toolbar.insertBefore(button,toolbar.querySelector("button[onclick='lockAdminScreen()']")||toolbar.lastElementChild);
 }
 if(toolbar&&!document.getElementById("systemCheckButton")){
  const button=document.createElement("button");
  button.id="systemCheckButton";
  button.type="button";
  button.textContent="RUN FULL SYSTEM AUDIT";
  button.onclick=()=>{try{runSystemCheck();}catch(e){console.error("System audit failed to start:",e);alert("System audit could not start: "+(e?.message||"JavaScript error"));}};
  toolbar.insertBefore(button,toolbar.querySelector("button[onclick='lockAdminScreen()']")||toolbar.lastElementChild);
 }
 if(!document.getElementById("systemAuditPanel")){
  const panel=document.createElement("section");
  panel.id="systemAuditPanel";
  panel.hidden=true;
  panel.innerHTML="<div class='systemAuditHead'><div><strong>Full System Audit</strong><span id='systemAuditSummary'>Ready</span></div><button type='button' id='systemAuditToggle' class='systemAuditToggle' aria-expanded='true'>HIDE DETAILS</button></div><div class='systemAuditTrack'><i id='systemAuditBar'></i></div><div id='systemAuditList'></div>";
  toolbar?.insertAdjacentElement("afterend",panel);
 }
 if(!document.getElementById("biometricStatus")){
  const status=document.createElement("div");
  status.id="biometricStatus";
  status.setAttribute("role","status");
  document.body.append(status);
 }
 setBiometricButtonLabels();
}
async function runSystemCheck(){
 const button=document.getElementById("systemCheckButton");
 const panel=document.getElementById("systemAuditPanel");
 const list=document.getElementById("systemAuditList");
 const summary=document.getElementById("systemAuditSummary");
 const bar=document.getElementById("systemAuditBar");
 if(panel){panel.hidden=false;panel.classList.remove("audit-collapsed");}
 if(list){list.innerHTML="";list.hidden=false;}
 const toggle=document.getElementById("systemAuditToggle");
 if(toggle){toggle.textContent="HIDE DETAILS";toggle.setAttribute("aria-expanded","true");toggle.onclick=()=>{const collapsed=panel.classList.toggle("audit-collapsed");if(list)list.hidden=collapsed;toggle.textContent=collapsed?"VIEW DETAILS":"HIDE DETAILS";toggle.setAttribute("aria-expanded",String(!collapsed));};}
 if(summary)summary.textContent="Starting comprehensive site audit…";
 const tests=[
  ["Browser & connection","Checking this device, browser storage, network, and secure connection.",async()=>{if(!window.fetch)throw new Error("Fetch is unavailable.");if(!window.localStorage)throw new Error("Local storage is unavailable.");if(location.protocol!=="https:"&&location.hostname!=="localhost")throw new Error("The site is not using HTTPS.");return "Browser, storage, network and HTTPS are available";}],
  ["Site assets","Checking the customer site and required JavaScript/CSS assets.",async()=>{const files=["/","/app.js","/style.css","/config.js","/db.js","/manifest.json"];for(const file of files){const r=await fetch(file,{cache:"no-store"});if(!r.ok)throw new Error(file+" returned HTTP "+r.status);}return "Customer site assets are reachable";}],
  ["Admin assets","Checking the admin page and admin scripts/styles.",async()=>{for(const file of ["/admin.html","/admin.js","/admin.css","/daily-closeout.js"]){const r=await fetch(file,{cache:"no-store"});if(!r.ok)throw new Error(file+" returned HTTP "+r.status);}return "Admin assets are reachable";}],
  ["Staff session","Checking the signed-in staff account and session refresh.",async()=>{if(!bdHasSavedSession())throw new Error("No saved staff session. Sign in again.");if(!await bdRefreshSession())throw new Error("Staff session could not be refreshed.");const u=await bdCurrentStaffUser();return "Signed in as "+(u.email||"staff user");}],
  ["Restaurant controls","Checking ordering status and preparation settings.",async()=>{const x=await bdGetRestaurantSettings();if(!x)throw new Error("Restaurant settings did not respond.");return "Ordering controls responded";}],
  ["Menu database","Checking menu categories, prices, availability, and records.",async()=>{const x=await bdGetMenuItems();if(!Array.isArray(x))throw new Error("Menu query did not return a list.");const bad=x.filter(i=>!i.id||!i.category||!i.item_name||Number.isNaN(Number(i.price)));if(bad.length)throw new Error(bad.length+" menu item(s) have missing/invalid fields.");return x.length+" menu item(s) checked";}],
  ["Menu availability","Checking category/item availability controls.",async()=>{const x=await bdGetMenuAvailability();if(!Array.isArray(x))throw new Error("Menu availability did not return a list.");const items=(await bdGetMenuItems()).filter(item=>item.category!=="Archived");const byName=Object.fromEntries((x||[]).map(v=>[v.item_name,v.available!==false]));const mismatches=items.filter(v=>byName[v.item_name]!== (v.available!==false));if(mismatches.length)throw new Error(mismatches.length+" menu item(s) have mismatched availability.");return "Availability is synchronized for "+items.length+" menu item(s)";}],
  ["Order board","Checking orders and required order fields.",async()=>{const x=await bdGetOrders();if(!Array.isArray(x))throw new Error("Orders query did not return a list.");const bad=x.filter(o=>!o.id||!o.created_at);if(bad.length)throw new Error(bad.length+" order(s) have missing required fields.");return x.length+" order(s) checked";}],
  ["Customer order write path","Submitting and cleaning up a clearly marked TEST order to verify the real customer order API path.",async()=>{const id=bdNewUuid();const order={id,customer_name:"SYSTEM AUDIT TEST",phone:"5555550100",pickup_time:"2099-12-31T23:59",notes:"AUTOMATED SYSTEM AUDIT — DELETE AFTER TEST",items:[{name:"System Audit Test Item",options:"",notes:"",price:0}],total:0,status:"New"};await bdCreateOrder(order);try{const rows=await bdGetOrders();if(!Array.isArray(rows)||!rows.some(o=>String(o.id)===id))throw new Error("Order write succeeded but the new test order was not visible to the staff order board.");}finally{await bdDeleteOrder(id);}return "Customer order submission, staff visibility, and cleanup all passed";}],
  ["Order update path","Testing that the authenticated staff order-update path is callable without changing a real customer order.",async()=>{const id=bdNewUuid();const order={id,customer_name:"SYSTEM AUDIT UPDATE TEST",phone:"5555550101",pickup_time:"2099-12-31T23:59",notes:"AUTOMATED SYSTEM AUDIT — DELETE AFTER TEST",items:[],total:0,status:"New"};await bdCreateStaffOrder(order);try{await bdUpdateOrder(id,{status:"Accepted"});}finally{await bdDeleteOrder(id);}return "Staff order update and cleanup passed";}],
  ["Business branding","Checking saved business name, contact information, and branding.",async()=>{const x=await bdGetBusinessBranding();if(!x)throw new Error("Business branding did not respond.");return "Business branding responded";}],
  ["Admin functions","Checking critical admin controls are loaded in this page.",async()=>{const required=["bdGetOrders","bdUpdateOrder","bdDeleteOrder","bdGetMenuItems","bdSaveMenuItem","bdDeleteMenuItem","bdGetRestaurantSettings","bdSetOrderingOpen","bdSetPrepMinutes","bdCreateOrder","bdCreateStaffOrder","bdUpdateOrder"];const missing=required.filter(n=>typeof window[n]!=="function");if(missing.length)throw new Error("Missing: "+missing.join(", "));return "Critical admin/database functions are loaded";}],
  ["Customer controls","Checking the customer ordering source is present and all required customer controls are declared.",async()=>{const required=["goMenu","showCat","startBuildYourDawg","customize","openCart","addCustomized","placeOrder","closeModal","printLastCustomerReceipt"];const source=await fetch(new URL("app.js?audit="+Date.now(),location.href),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("Customer app source could not be loaded.");return r.text();});const missing=required.filter(n=>!new RegExp("function\\s+"+n+"\\s*\\(").test(source));if(missing.length)throw new Error("Missing customer function(s) in customer app: "+missing.join(", "));return "Customer navigation, cart, checkout and receipt functions are present";}],
  ["Security basics","Checking session protection and safe page context.",async()=>{if(location.protocol!=="https:")throw new Error("Admin page is not using HTTPS.");if(!document.querySelector('meta[name="viewport"]'))throw new Error("Viewport configuration is missing.");return "HTTPS and mobile security basics passed";}]
 ];
 let passed=0,failed=0;
 const add=(name,state,detail)=>{
  const row=document.createElement("div");row.className="systemAuditRow "+state;
  row.innerHTML="<span class='auditIcon'>"+(state==="pass"?"✓":state==="fail"?"!":"…")+"</span><span><b>"+name+"</b><small>"+detail+"</small></span>";
  list?.appendChild(row);return row;
 };
 for(let n=0;n<tests.length;n++){
  const [name,description,fnc]=tests[n];const pct=Math.round((n/tests.length)*100);
  if(summary)summary.textContent=(n+1)+" of "+tests.length+" • "+description;
  if(bar)bar.style.width=pct+"%";
  const row=add(name,"working","Running…");
  try{const detail=await Promise.race([fnc(),new Promise((_,reject)=>setTimeout(()=>reject(new Error("Timed out after 10 seconds.")),10000))]);row.className="systemAuditRow pass";row.querySelector(".auditIcon").textContent="✓";row.querySelector("small").textContent=detail;passed++;}
  catch(err){row.className="systemAuditRow fail";row.querySelector(".auditIcon").textContent="!";row.querySelector("small").textContent=err?.message||"Check failed";failed++;}
  if(bar)bar.style.width=Math.round(((n+1)/tests.length)*100)+"%";
 }
 const state=failed?"audit-warning":"audit-good";
 if(summary){summary.className=state;summary.textContent=failed?("Audit complete • "+passed+" passed • "+failed+" need attention"):("Audit complete • All "+passed+" checks passed");}
 if(bar)bar.className=failed?"audit-warning":"audit-good";
 if(button){button.disabled=false;button.textContent="RUN FULL SYSTEM AUDIT";}
 // Keep the completed audit available without leaving all individual checks on screen.
 if(panel&&list&&toggle){setTimeout(()=>{panel.classList.add("audit-collapsed");list.hidden=true;toggle.textContent="VIEW DETAILS";toggle.setAttribute("aria-expanded","false");},900);}
}
window.runSystemCheck=runSystemCheck;
function setBiometricStatus(message,error=false){
 const status=document.getElementById("biometricStatus");
 if(!status)return;
 status.textContent=message;
 status.classList.toggle("error",!!error);
 status.classList.add("show");
 clearTimeout(window.bdBiometricStatusTimer);
 window.bdBiometricStatusTimer=setTimeout(()=>status.classList.remove("show"),error?8000:3500);
}
function ensureMadeByCredit(){
 const app=document.getElementById("app");
 if(!app)return;
 let credit=document.getElementById("adminMadeByCredit");
 if(!credit){
  credit=document.createElement("footer");
  credit.id="adminMadeByCredit";
  credit.textContent="Made by Lunar Acres Restaurant Services";
 }
 app.append(credit);
}
async function enrollBiometric(){
 if(!bdHasSavedSession()){alert("Sign in with your own staff email and password first.");return;}
 if(window.BakersDawgsAndroid?.authenticateBiometric){
  try{if(!await bdRefreshSession())throw new Error("Session expired");nativeEnrollmentUserId=(await bdCurrentStaffUser()).id;}
  catch(e){setBiometricStatus("Staff sign-in expired. Sign in again, then set up fingerprint.",true);return;}
  setBiometricStatus("Opening Android fingerprint…");
  window.BakersDawgsAndroid.authenticateBiometric("enroll");return;
 }
 if(!window.PublicKeyCredential){alert("This browser does not support passkeys.");return;}
 try{
  if(!await bdRefreshSession())throw new Error("Staff session expired");
  await bdRegisterPasskey();
  localStorage.setItem("bdWebPasskeyEnrolled","1");
  alert("Passkey registered. You can use it to sign in from this browser.");
 }catch(e){
  const message=e?.message||"Please try again.";
  if(/passkey_disabled/i.test(message))alert("Passkeys have not been turned on for this website yet. Use the Baker's Dawgs Admin APK for fingerprint unlock, or enable passkeys in Supabase before using the browser button.");
  else alert("Could not register the passkey: "+message);
 }
}
async function biometricUnlock(){
 if(window.BakersDawgsAndroid?.authenticateBiometric){
  if(!bdHasSavedSession()){alert("Sign in with your staff email and password once on this phone, then add its fingerprint.");return;}
  if(!localStorage.getItem("bdNativeBiometricUserId")){alert("Sign in and tap 'Enable fingerprint for this account' first. You can use your staff PIN now.");return;}
  window.BakersDawgsAndroid.authenticateBiometric("unlock");return;
 }
 if(!window.PublicKeyCredential){alert("This browser does not support passkeys.");return;}
 try{
  const data=await bdSignInWithPasskey();
  if(!data?.session)throw new Error("No authenticated session was returned.");
  sessionStorage.removeItem("bdReturnToAdmin");showBoard();
 }catch(e){
  if(e?.name==="NotAllowedError")return;
  const message=e?.message||"Please try again.";
  if(/passkey_disabled/i.test(message))alert("Passkeys have not been turned on for this website yet. Open the Baker's Dawgs Admin APK and use its fingerprint button, or enable passkeys in Supabase first.");
  else alert("Passkey sign-in failed: "+message);
 }
}

async function login(){
 const email=document.querySelector("#email").value.trim();
 const password=document.querySelector("#password").value;
 if(!email||!password){ alert("Enter staff email and password."); return; }
 console.log("Admin sign-in tapped", email);
 try{
  await bdSignIn(email,password);
  showBoard();
  const staffUser=await bdCurrentStaffUser();
  if((window.BakersDawgsAndroid?.authenticateBiometric && localStorage.getItem("bdNativeBiometricUserId")!==staffUser.id) || (!window.BakersDawgsAndroid && window.PublicKeyCredential && !localStorage.getItem("bdWebPasskeyEnrolled"))){
   setTimeout(()=>{ if(confirm("Add this device fingerprint/passkey so you can sign in after a restart?")) enrollBiometric(); },300);
  }
  }catch(e){
  console.error("Admin sign-in failed:",e);
  const detail=String(e?.message||"").replace(/\\s+/g," ").trim();
  alert("SIGN-IN FAILED\\n\\n"+(detail||"Unknown sign-in error"));
 }
}

async function forgotPassword(){
 const email=document.querySelector("#email").value.trim();
 if(!email){ alert("Enter the staff email address first."); return; }
 console.log("Password reset tapped", email);
 try{ await bdResetPassword(email); alert("Password reset email sent. Check the staff email inbox and follow the reset link."); }
 catch(e){ console.error("Password reset failed",e); alert("Password reset failed: "+(e?.message||"Please try again.")); }
}

function logout(){
 bdSignOut();
 location.reload();
}
function strongPassword(password){
 return password.length>=12&&/[a-z]/.test(password)&&/[A-Z]/.test(password)&&/\d/.test(password)&&/[^A-Za-z0-9]/.test(password);
}
function switchEmployee(){
 if(!confirm("Sign out this staff account so another employee can sign in?"))return;
 bdSignOut();
 location.reload();
}

let adminLockTimer=null;
const ADMIN_AUTO_LOCK_MS=15*60*1000;
// Manager approval is required for destructive order deletion.
// This prevents an accidental double-tap from permanently removing a live ticket.
const DEFAULT_STAFF_PIN_HASH="f3e055913a0b1eb0f07317896f9a1bc466b9a50db85a7f882f3ffde9ffb23aca";
let pinFailures=0, pinBlockedUntil=0, pinUnlockPending=false;
async function hashPin(pin){
 const bytes=new TextEncoder().encode(pin);
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
async function unlockWithPin(){
 const input=document.querySelector("#staffPin"), msg=document.querySelector("#pinMessage");
 const button=document.querySelector("#pinUnlockBtn");
 if(pinUnlockPending)return;
 if(Date.now()<pinBlockedUntil){if(msg)msg.textContent="Too many attempts. Try again in a moment.";return;}
 pinUnlockPending=true;
 if(button)button.disabled=true;
 try{
  const expected=localStorage.getItem("bdStaffPinHash")||DEFAULT_STAFF_PIN_HASH;
  const entered=(input?.value||"").trim();
  if(input)input.value="";
  if(!/^\d{4}$/.test(entered)||await hashPin(entered)!==expected){
   pinFailures++;
   if(pinFailures>=5){pinBlockedUntil=Date.now()+30000;pinFailures=0;}
   if(msg)msg.textContent=pinBlockedUntil>Date.now()?"Too many attempts. Locked for 30 seconds.":"Incorrect PIN. Try again.";
   return;
  }
  pinFailures=0;
  if(msg)msg.textContent="Connecting…";
  if(!await bdRefreshSession()||!bdHasSavedSession()){
   if(!bdHasSavedSession()){location.reload();return;}
   if(msg)msg.textContent="Could not connect. Check your connection and try your PIN again.";
   input?.focus();
   return;
  }
  sessionStorage.removeItem("bdReturnToAdmin");
  if(msg)msg.textContent="";
  document.querySelector("#pinGate")?.classList.add("hidden");
  showBoard();
 }finally{
  pinUnlockPending=false;
  if(button)button.disabled=false;
 }
}

function showPinGate(){
 const login=document.querySelector("#login"),recovery=document.querySelector("#recovery"),board=document.querySelector("#app"),gate=document.querySelector("#pinGate");
 if(login)login.style.display="none";if(recovery)recovery.style.display="none";
 if(board){board.classList.add("hidden");board.style.display="none";}
 if(gate){gate.classList.remove("hidden");gate.style.display="grid";}
 const banner=document.getElementById("newOrderBanner");
 if(banner){banner.hidden=true;banner.classList.remove("show");}
 updateCounterWakeLock();
 checkCounterAlerts();
 setTimeout(()=>document.querySelector("#staffPin")?.focus(),50);
}

function armAdminAutoLock(){
 clearTimeout(adminLockTimer);
 if(document.querySelector("#app")?.classList.contains("hidden")) return;
 adminLockTimer=setTimeout(lockAdminScreen,ADMIN_AUTO_LOCK_MS);
}
function lockAdminScreen(){
 clearTimeout(adminLockTimer);
 document.body.dataset.adminLocked="true";
 if(bdHasSavedSession()){showPinGate();return;}
 location.reload();
}
["pointerdown","keydown","touchstart","scroll"].forEach(evt=>{
 document.addEventListener(evt,()=>{
  if(document.body.dataset.adminLocked!=="true") armAdminAutoLock();
 },{passive:true});
});
let counterAlertsEnabled=false;
let counterAlertsPending=false;
let counterWakeLock=null;
let counterWakeLockPending=false;

function counterAlertsVisible(){
 const gate=document.getElementById("pinGate");
 return counterAlertsEnabled&&!document.hidden&&gate&&!gate.classList.contains("hidden");
}

async function updateCounterWakeLock(){
 if(!counterAlertsVisible()){
  await counterWakeLock?.release().catch(()=>{});
  return;
 }
 if(!navigator.wakeLock||counterWakeLock&&!counterWakeLock.released||counterWakeLockPending)return;
 counterWakeLockPending=true;
 try{
  counterWakeLock=await navigator.wakeLock.request("screen");
  if(!counterAlertsVisible())await counterWakeLock.release();
 }catch(_){
  // The tablet may decline a wake lock. Alerts still work while the page stays visible.
 }finally{counterWakeLockPending=false;}
}

function toggleCounterAlerts(){
 counterAlertsEnabled=!counterAlertsEnabled;
 document.getElementById("counterAlertsToggle").textContent=counterAlertsEnabled?"STOP COUNTER ALERTS":"START COUNTER ALERTS";
 const status=document.getElementById("counterAlertsStatus");
 status.textContent=counterAlertsEnabled?"Checking for orders…":"";
 if(counterAlertsEnabled&&soundEnabled)playOrderAlert(1,true);
 if(!counterAlertsEnabled)bdStopOrderAlert();
 updateCounterWakeLock();
 checkCounterAlerts();
}

async function checkCounterAlerts(){
 if(!counterAlertsVisible()||counterAlertsPending)return;
 const status=document.getElementById("counterAlertsStatus");
 if(!bdHasSavedSession()){
  status.textContent="Sign in again to resume counter alerts.";
  return;
 }
 counterAlertsPending=true;
 try{
  const orders=await getOrdersWithSessionRefresh();
  if(!counterAlertsVisible())return;
  const pending=orders.filter(order=>order.status==="New");
  const fresh=pending.filter(order=>!bdAlertedOrderIds.has(order.id));
  fresh.forEach(order=>bdAlertedOrderIds.add(order.id));
  if(fresh.length)playOrderAlert(5);
  status.textContent=pending.length
   ? `${pending.length} new order${pending.length===1?"":"s"}. Unlock to view.`
   : "Watching for orders. Keep this screen open.";
 }catch(error){
  if(counterAlertsVisible())status.textContent=error.status===401
   ? "Sign in again to resume counter alerts."
   : "Could not check orders. Retrying…";
 }finally{counterAlertsPending=false;}
}

document.addEventListener("visibilitychange",()=>{
 if(document.hidden && !document.querySelector("#app")?.classList.contains("hidden")) lockAdminScreen();
 updateCounterWakeLock();
 checkCounterAlerts();
});

function showBoard(){
 const loginBox=document.querySelector("#login");
 const recoveryBox=document.querySelector("#recovery");
 const board=document.querySelector("#app");

 if(loginBox) loginBox.style.display="none";
 if(recoveryBox) recoveryBox.style.display="none";
 if(board){ board.classList.remove("hidden"); board.style.display="block"; }
 ensureBoardBiometricButton();
 document.body.dataset.adminLocked="false";
 updateCounterWakeLock();
 armAdminAutoLock();
 const completedButton=document.querySelector("#completedToggle");if(completedButton)completedButton.textContent=hideCompleted?"Show Completed":"Hide Completed";
 const soundBtn=document.querySelector("#soundToggle");
 if(soundBtn) soundBtn.textContent=soundEnabled?"🔔 Alerts On":"🔕 Alerts Off";

 loadOrders();
 loadRestaurantControls();
 setupAdminViews();
 ensureMadeByCredit();
 updateSpeechReadbackUI();
 upgradeCustomizationUI();
 loadMenuAvailability();
 loadBusinessBrandingForm();
}

let activeAdminView=localStorage.getItem("bdAdminView")||"orders";
function setupAdminViews(){
 const app=document.getElementById("app");if(!app||app.dataset.viewsReady)return;
 app.dataset.viewsReady="1";
 const owner=app.querySelector(".ownerBranding");
 const menu=app.querySelector('#menuAvailabilityControls')?.closest('.menuControls');
 const windowSale=document.createElement("section");
 windowSale.id="windowSale";
 windowSale.className="windowSale";
 windowSale.dataset.adminView="window";
 app.append(windowSale);
 const kitchen=document.createElement("section");
 kitchen.id="kitchenDisplay";
 kitchen.className="kitchenDisplay";
 kitchen.dataset.adminView="kitchen";
 app.append(kitchen);
 const audit=document.createElement("section");
 audit.id="systemAuditView";
 audit.dataset.adminView="audit";
 audit.append(document.getElementById("systemCheckButton"),document.getElementById("systemAuditPanel"));
 app.append(audit);
 const orders=[app.querySelector(".restaurantControls"),app.querySelector(".toolbar"),app.querySelector(".voiceAssistant"),app.querySelector("#dailyCloseout"),app.querySelector(".metrics"),app.querySelector("nav"),app.querySelector("#orders")];
 orders.forEach(el=>{if(el)el.dataset.adminView="orders";});
 if(menu)menu.dataset.adminView="menu";
 if(owner)owner.dataset.adminView="owner";
 const tabs=document.createElement("nav");
 tabs.className="adminViewTabs";
 tabs.innerHTML=`<button type="button" data-view="orders" onclick="setAdminView('orders')">ORDERS</button><button type="button" data-view="kitchen" onclick="setAdminView('kitchen')">KITCHEN</button><button type="button" data-view="window" onclick="setAdminView('window')">WINDOW SALE</button><button type="button" data-view="menu" onclick="setAdminView('menu')">MENU</button><button type="button" data-view="owner" onclick="setAdminView('owner')">OWNER</button><button type="button" data-view="audit" onclick="setAdminView('audit')">SYSTEM AUDIT</button>`;
 app.prepend(tabs);
 setAdminView(activeAdminView);
}
function setAdminView(view,preserveDraft=true){
 activeAdminView=["orders","kitchen","window","menu","owner","audit"].includes(view)?view:"orders";
 document.body.dataset.adminView=activeAdminView;
 localStorage.setItem("bdAdminView",activeAdminView);
 document.querySelectorAll(".adminViewTabs button").forEach(button=>button.classList.toggle("active",button.dataset.view===activeAdminView));
 if(activeAdminView==="window")renderWindowOrder(preserveDraft);
 if(activeAdminView==="kitchen")renderKitchenDisplay();
 if(activeAdminView==="menu"){if(editableMenuItems.length)renderMenuAvailability();else loadMenuAvailability();}
}

function renderKitchenDisplay(){
 const box=document.getElementById("kitchenDisplay");if(!box)return;
 const active=(window.bdCurrentOrders||[]).filter(order=>!["Completed","Voided"].includes(order.status));
 const rank={New:0,Accepted:1,Cooking:2,Ready:3};active.sort((a,b)=>(rank[a.status]??9)-(rank[b.status]??9)||new Date(a.created_at)-new Date(b.created_at));
 const cards=active.map(order=>`<article class="kitchenTicket ${String(order.status||"").toLowerCase()}"><header><span>Ticket #${ticketCode(order)}</span><b>${esc(order.status)}</b></header><h2>${esc(order.customer_name||"Customer")}</h2><p>Pickup: ${esc(order.pickup_time||"Now")} • <span class="${isLate(order)?"lateTimer":""}">${isLate(order)?"OVERDUE • ":""}${waitTime(order.created_at)}</span></p><ul>${(order.items||[]).map(item=>`<li><b>${Number(item.quantity||1)>1?`${Number(item.quantity)} × `:""}${esc(windowTicketItemName(item))}</b>${item.options?`<small>${esc(windowTicketItemOptions(item))}</small>`:""}${item.notes?`<small>Note: ${esc(item.notes)}</small>`:""}</li>`).join("")}</ul>${order.notes?`<p class="kitchenNote">${esc(order.notes)}</p>`:""}${nextStatus(order.status)?`<button type="button" onclick="changeStatus('${order.id}','${nextStatus(order.status)}')">${statusActionLabel(order.status)}</button>`:""}</article>`).join("");
 box.innerHTML=`<div class="kitchenHeader"><div><span class="eyebrow">KITCHEN DISPLAY</span><b>${active.length?`${active.length} active ticket${active.length===1?"":"s"}`:"Kitchen is clear"}</b><small>Large, simple tickets for cooking. This screen refreshes automatically.</small></div><button type="button" class="secondaryButton" onclick="setAdminView('orders')">ORDER BOARD</button></div><div class="kitchenTickets">${cards||"<div class='kitchenEmpty'>No active orders right now.</div>"}</div>`;
}

function windowMenuItems(){return editableMenuItems.filter(item=>item.category!=="Archived"&&item.available!==false&&menuAvailability[item.item_name]!==false);}
const windowHotDogToppings=[
 "Yellow Mustard","Spicy Mustard","Chili","Cheese","Fresh Onions",
 "Anna's Homemade Slaw","Sauerkraut","Sweet Relish","Grilled Onions",
 "Ketchup","Mayonnaise","Hot Sauce"
];
// Keep the menu item name for existing loyalty credit and use the options
// marker to identify the custom hot dog on staff tickets and receipts.
const customWindowDogPrefix="Build a Hot Dog: ";
function isCustomWindowDog(line){return (line.options||"").startsWith(customWindowDogPrefix);}
function windowTicketItemName(line){return isCustomWindowDog(line)?"Build a Hot Dog":line.name;}
function windowTicketItemOptions(line){return isCustomWindowDog(line)?line.options.slice(customWindowDogPrefix.length):line.options;}
function windowHotDogBase(){
 const dogs=regularHotDogStyles();
 return dogs.find(item=>/^carolina classic/i.test(item.item_name))||dogs[0];
}
function windowHotDogPrice(base,toppingCount){return toppingCount>=5?4.25:Number(base.price);}
function renderWindowHotDogBuilder(base){
 return `<section id="windowHotDogBuilder" class="windowHotDogBuilder" aria-labelledby="windowHotDogTitle">
  <h2 id="windowHotDogTitle">Build a Hot Dog</h2>
  <div class="windowHotDogToppings" role="group" aria-label="Hot dog ingredients">
   ${windowHotDogToppings.map(topping=>`<button type="button" class="secondaryButton" data-window-topping="${esc(topping)}" aria-pressed="${windowHotDogSelected.has(topping)}">${esc(topping)}</button>`).join("")}
  </div>
  <p id="windowHotDogSelection" aria-live="polite">${esc(windowHotDogSelection())}</p>
  <button type="button" id="addWindowHotDog">Add hot dog · $${windowHotDogPrice(base,windowHotDogSelected.size).toFixed(2)}</button>
 </section>`;
}
function windowHotDogSelection(){
 return windowHotDogToppings.filter(topping=>windowHotDogSelected.has(topping)).join(", ")||"Plain (no toppings)";
}
function toggleWindowHotDogTopping(button){
 const topping=button.dataset.windowTopping;
 const firstTopping=windowHotDogSelected.size===0;
 if(windowHotDogSelected.has(topping))windowHotDogSelected.delete(topping);
 else windowHotDogSelected.add(topping);
 button.setAttribute("aria-pressed",String(windowHotDogSelected.has(topping)));
 document.getElementById("windowHotDogSelection").textContent=windowHotDogSelection();
 const price=windowHotDogPrice(windowHotDogBase(),windowHotDogSelected.size);
 const addButton=document.getElementById("addWindowHotDog");
 addButton.textContent=`Add hot dog · $${price.toFixed(2)}`;
 if(firstTopping)addButton.scrollIntoView({block:"nearest",inline:"nearest"});
}
function addWindowHotDog(){
 const base=windowHotDogBase();
 if(windowSaleSaving||!base)return;
 const options=customWindowDogPrefix+windowHotDogSelection();
 const price=windowHotDogPrice(base,windowHotDogSelected.size);
 const line=windowSaleCart.find(line=>line.id===base.id&&line.options===options&&line.price===price);
 if(line)line.quantity++;
 else windowSaleCart.push({id:base.id,name:base.item_name,price,quantity:1,options});
 windowSaleLastAdded=options;
 windowHotDogSelected.clear();
 renderWindowOrder();
 document.getElementById("addWindowHotDog")?.focus();
}
function windowSubtotal(){return Math.max(0,windowSaleCart.reduce((sum,line)=>sum+Number(line.price||0)*Number(line.quantity||1),0)-Number(windowSaleDiscount.amount||0));}
function saveWindowSaleDraft(){
 const name=document.getElementById("windowCustomerName"),phone=document.getElementById("windowCustomerPhone"),payment=document.getElementById("windowPayment");
 if(name)windowSaleDraft.name=name.value;
 if(phone)windowSaleDraft.phone=phone.value;
 if(payment)windowSaleDraft.payment=payment.value;
}
function renderWindowOrder(preserveDraft=true){
 const box=document.getElementById("windowSale");if(!box)return;
 if(preserveDraft)saveWindowSaleDraft();
 const menuItems=windowMenuItems();
 const categories=[...new Set(menuItems.map(item=>item.category||"Menu"))];
 const hotDogBase=windowHotDogBase();
 const items=menuItems.map(item=>{
  const itemId=encodeURIComponent(item.id).replace(/'/g,"%27");
  const price=`$${Number(item.price||0).toFixed(2)}`;
  const button=(label,details,flavor="")=>{
   const line=windowSaleCart.find(line=>line.id===item.id&&(line.options||"")===flavor);
   const args=`decodeURIComponent('${itemId}'), '${flavor}'`;
   return `<button type="button" class="windowMenuItem ${line?"inCart":""}" onclick="addWindowSaleItem(${args})" onpointerdown="startWindowItemHold(${args})" onpointerup="endWindowItemHold()" onpointercancel="endWindowItemHold()" onpointerleave="endWindowItemHold()" oncontextmenu="return false"><span>${esc(label)}</span><b>${details}</b><small>${line?`✓ IN ORDER • ${line.quantity} • HOLD TO REMOVE`:esc(flavor?"Tap to add":item.category||"Menu")}</small></button>`;
  };
  if(isWindowCan(item))return `<section class="windowCanGroup" aria-label="12 oz can"><b>12 oz Can · ${price}</b>${windowCanFlavors.map(flavor=>button(flavor,"",flavor)).join("")}</section>`;
  return button(bdMenuLabel(item.item_name),price);
 }).join("");
 const subtotal=Number(windowSubtotal().toFixed(2)),tax=Number((subtotal*.0675).toFixed(2)),total=Number((subtotal+tax).toFixed(2));
 const cart=windowSaleCart.length?windowSaleCart.map((line,index)=>`<article class="windowCartLine"><div><b>${esc(windowTicketItemName(line))}</b><small>${line.options?esc(windowTicketItemOptions(line)):`$${Number(line.price).toFixed(2)} each`}</small></div><div class="quantityControl"><button type="button" onclick="changeWindowSaleQuantity(${index},-1)">−</button><b>${line.quantity}</b><button type="button" onclick="changeWindowSaleQuantity(${index},1)" ${isWindowReward(line)?"disabled":""}>+</button></div><strong>$${(Number(line.price)*Number(line.quantity)).toFixed(2)}</strong><button type="button" class="removeWindowItem" onclick="removeWindowSaleItem(${index})">×</button></article>`).join(""):`<p class="windowEmpty">Add items from the menu to start a walk-up sale.</p>`;
 const hasReward=windowSaleCart.some(isWindowReward);
 const discount=windowSaleDiscount.amount?`<div class="discountLine"><span>Discount / comp — ${esc(windowSaleDiscount.reason)}</span><b>−$${Number(windowSaleDiscount.amount).toFixed(2)}</b><button type="button" onclick="clearWindowDiscount()">×</button></div>`:"";
 box.innerHTML=`<div class="windowTitle"><div><span class="eyebrow">COUNTER POS</span><b>Walk-up / window order</b><small>Cash and card sales are counted with online orders at closeout.</small></div><div class="windowTitleActions"><button type="button" class="secondaryButton" onclick="checkWindowLoyalty()">LOYALTY</button><button type="button" class="secondaryButton" onclick="addBirthdayReward()" ${windowSaleCart.some(line=>line.id==="birthday-reward")?"disabled":""}>BIRTHDAY REWARD</button><button type="button" class="secondaryButton" onclick="clearWindowSale()">CLEAR ORDER</button></div></div><div class="windowCustomer"><label>Customer name <input id="windowCustomerName" maxlength="70" value="${esc(windowSaleDraft.name)}" placeholder="Walk-in customer"></label><label>Phone <input id="windowCustomerPhone" inputmode="tel" maxlength="30" value="${esc(windowSaleDraft.phone)}" placeholder="Optional"></label><label>Payment <select id="windowPayment"><option value="">Choose at payment</option>${(typeof BD_PAYMENT_METHODS!=="undefined"?BD_PAYMENT_METHODS:["Cash","Square — Other / Contactless"]).map(method=>`<option value="${esc(method)}" ${windowSaleDraft.payment===method?"selected":""}>${esc(method)}</option>`).join("")}</select></label></div><section id="windowLoyaltyStatus" class="loyaltyResult" aria-live="polite" hidden></section><div class="windowPOSGrid"><div>${hotDogBase?renderWindowHotDogBuilder(hotDogBase):""}<div class="windowMenuHeader"><b>Menu items</b><small>${categories.map(category=>esc(category)).join(" · ")}</small></div><div class="windowMenuGrid">${items||"<p>Menu is loading. Open the Menu tab once if it does not appear.</p>"}</div><div class="windowAddedNotice">${windowSaleLastAdded?`Last added: <b>${esc(windowSaleLastAdded)}</b>`:"Tap an item to add it to this order."}<small>Tap adds one. Hold an item to remove it from the order.</small></div></div><div class="windowCart"><h2>Current sale <small>${windowSaleCart.reduce((n,line)=>n+Number(line.quantity||0),0)} item${windowSaleCart.reduce((n,line)=>n+Number(line.quantity||0),0)===1?"":"s"} • $${total.toFixed(2)}</small></h2><div class="windowCartLines">${cart}</div>${discount}<button type="button" class="discountButton" onclick="applyWindowDiscount()">ADD DISCOUNT / COMP</button><div class="windowTotals"><span>Items subtotal <b>${(subtotal+Number(windowSaleDiscount.amount||0)).toFixed(2)}</b></span>${windowSaleDiscount.amount?`<span class="discountLine">Manager discount — ${esc(windowSaleDiscount.reason)} <b>−${Number(windowSaleDiscount.amount).toFixed(2)}</b></span>`:""}<span>Subtotal after discount <b>${subtotal.toFixed(2)}</b></span><span>NC tax (6.75%) <b>$${tax.toFixed(2)}</b></span><strong>Total <b>$${total.toFixed(2)}</b></strong></div><div class="windowActions"><button type="button" class="secondaryButton" onclick="submitWindowSale(false)" ${windowSaleCart.length&&!hasReward?"":"disabled"}>SEND TO KITCHEN</button><button type="button" onclick="submitWindowSale(true)" ${windowSaleCart.length?"":"disabled"}>COMPLETE SALE</button></div><small>Send to Kitchen creates a new kitchen ticket. Use Complete Sale to redeem a reward and record payment for any items that carry a charge.</small></div></div>`;
 box.querySelector("#addWindowHotDog")?.addEventListener("click",addWindowHotDog);
 box.querySelector("#windowHotDogBuilder")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-window-topping]");
  if(button)toggleWindowHotDogTopping(button);
 });
 box.querySelector("#windowCustomerPhone").addEventListener("input",scheduleWindowLoyaltyLookup);
 scheduleWindowLoyaltyLookup();
 const notice=document.createElement("div");notice.className="windowSaleConfirmation";notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");notice.textContent=windowSaleNotice;box.prepend(notice);
 if(windowSaleSaving)box.querySelectorAll("button,input,select").forEach(control=>control.disabled=true);
}
function addWindowSaleItem(id,flavor=""){
 if(windowSaleSaving)return;
 if(windowSaleHoldHandled){windowSaleHoldHandled=false;return;}
 const item=windowMenuItems().find(item=>item.id===id);
 if(!item||(isWindowCan(item)?!windowCanFlavors.includes(flavor):Boolean(flavor)))return;
 const line=windowSaleCart.find(line=>line.id===id&&(line.options||"")===flavor);
 if(line)line.quantity++;
 else windowSaleCart.push({id:item.id,name:item.item_name,price:Number(item.price),quantity:1,options:flavor});
 windowSaleLastAdded=flavor||item.item_name;
 renderWindowOrder();
}
function startWindowItemHold(id,flavor=""){
 clearTimeout(windowSaleHoldTimer);
 windowSaleHoldHandled=false;
 windowSaleHoldTimer=setTimeout(()=>{
  const index=windowSaleCart.findIndex(line=>line.id===id&&(line.options||"")===flavor);
  if(index<0)return;
  const [line]=windowSaleCart.splice(index,1);
  windowSaleLastAdded=`Removed ${flavor||line.name}`;
  windowSaleHoldHandled=true;
  renderWindowOrder();
 },650);
}
function endWindowItemHold(){clearTimeout(windowSaleHoldTimer);}
function changeWindowSaleQuantity(index,amount){const line=windowSaleCart[index];if(!line||isWindowReward(line)&&amount>0)return;line.quantity+=amount;if(line.quantity<1)windowSaleCart.splice(index,1);renderWindowOrder();}
function removeWindowSaleItem(index){windowSaleCart.splice(index,1);renderWindowOrder();}
function clearWindowSale(){if(windowSaleSaving)return;if(!windowSaleCart.length||confirm("Clear this walk-up order?")){windowSaleCart=[];windowHotDogSelected.clear();windowSaleDraft={name:"",phone:"",payment:""};windowSaleDiscount={amount:0,reason:""};windowSaleLastAdded="";windowSaleNotice="Order cleared.";windowSalePending=null;renderWindowOrder(false);}}
function chooseDiscountReason(){
 return new Promise(resolve=>{
  const dialog=document.createElement("dialog");
  dialog.setAttribute("aria-label","Choose discount reason");
  dialog.style.cssText="max-width:420px;width:calc(100% - 32px);padding:24px;border:2px solid #ffc21a;border-radius:16px;background:#15100b;color:#fff;";
  const title=document.createElement("h2");title.textContent="Reason for discount";dialog.append(title);
  const finish=value=>{dialog.close();dialog.remove();resolve(value);};
  ["Wrong order","Item not available","Customer paid twice","Customer service","Promotion","Other"].forEach(reason=>{
   const button=document.createElement("button");button.type="button";button.textContent=reason;
   button.style.cssText="display:block;width:100%;min-height:48px;margin:10px 0;font-size:16px;";
   button.onclick=()=>{if(reason==="Other"){const custom=prompt("Other discount reason:");if(custom?.trim())finish(custom.trim());}else finish(reason);};
   dialog.append(button);
  });
  const note=document.createElement("p");note.textContent="Customer paid twice records the reason only. Any refund must be handled separately.";dialog.append(note);
  const cancel=document.createElement("button");cancel.type="button";cancel.textContent="Cancel";cancel.onclick=()=>finish(null);dialog.append(cancel);
  dialog.addEventListener("cancel",event=>{event.preventDefault();finish(null);});
  document.body.append(dialog);dialog.showModal();
 });
}
async function applyWindowDiscount(){
 if(!windowSaleCart.length){alert("Add at least one menu item before applying a discount or comp.");return;}
 if(!await requireManagerApproval("add a discount or comp"))return;
 const subtotal=windowSaleCart.reduce((sum,line)=>sum+Number(line.price||0)*Number(line.quantity||1),0);
 const amount=Number(prompt(`Discount amount before tax (up to $${subtotal.toFixed(2)}):`)||0);
 if(!Number.isFinite(amount)||amount<=0){alert("Enter a discount amount greater than zero.");return;}
 if(amount>subtotal){alert("The discount cannot be more than the items in this sale.");return;}
 const reason=await chooseDiscountReason();
 if(!reason?.trim()){alert("A reason is required.");return;}
 windowSaleDiscount={amount,reason:reason.trim()};
 renderWindowOrder();
 alert(`Discount applied: −$${amount.toFixed(2)}.`);
}
function clearWindowDiscount(){windowSaleDiscount={amount:0,reason:""};renderWindowOrder();}
const BD_OFFLINE_WINDOW_KEY="bdOfflineWindowOrdersV1";
function bdOfflineWindowOrders(){try{return JSON.parse(localStorage.getItem(BD_OFFLINE_WINDOW_KEY)||"[]");}catch(_){return [];}}
function bdSaveOfflineWindowOrder(order){const orders=bdOfflineWindowOrders();orders.push({...order,offline_saved_at:new Date().toISOString(),offline_sync_status:"pending"});localStorage.setItem(BD_OFFLINE_WINDOW_KEY,JSON.stringify(orders));}
function bdDownloadOfflineWindowOrders(){const orders=bdOfflineWindowOrders();if(!orders.length)return alert("No offline tickets saved on this tablet.");const blob=new Blob([JSON.stringify(orders,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="bakers-dawgs-offline-tickets.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function bdSyncOfflineWindowOrders(){
 if(!navigator.onLine)return alert("Internet is unavailable. Offline tickets remain saved on this tablet.");
 const pending=bdOfflineWindowOrders().filter(o=>o.offline_sync_status!=="synced");
 if(!pending.length)return alert("No offline tickets waiting to sync.");
 if(!confirm("Sync "+pending.length+" saved offline ticket(s)? Confirm cash was collected and kitchen tickets were handled. Do not repeat sales already entered manually."))return;
 let done=0,failed=0;
 for(const order of pending){
  try{
   const remote=await bdGetOrders();
   if(!Array.isArray(remote))throw Error("Cannot verify existing orders");
   if(!remote.some(o=>String(o.id)===String(order.id)))await bdCreateStaffOrder(order);
   const rows=bdOfflineWindowOrders();const idx=rows.findIndex(o=>o.id===order.id);
   if(idx>=0){rows[idx].offline_sync_status="synced";rows[idx].offline_synced_at=new Date().toISOString();localStorage.setItem(BD_OFFLINE_WINDOW_KEY,JSON.stringify(rows));}
   done++;
  }catch(e){console.warn("Offline sync pending",order.id,e);failed++;}
 }
 bdRenderOfflineControls();alert("Offline sync: "+done+" confirmed, "+failed+" still pending. Keep your export as a backup.");
 if(done)try{await loadOrders();}catch(_){}
}
function bdRenderOfflineControls(){
 let panel=document.getElementById("bdOfflineTicketsPanel");
 if(!panel){panel=document.createElement("section");panel.id="bdOfflineTicketsPanel";panel.className="bdOfflineTicketsPanel";const app=document.getElementById("app");const anchor=document.getElementById("dailyCloseout");if(anchor?.parentNode)anchor.parentNode.insertBefore(panel,anchor);else (app||document.body).appendChild(panel)}
 const orders=bdOfflineWindowOrders(),pending=orders.filter(o=>o.offline_sync_status!=="synced").length;
 panel.replaceChildren();
 const details=document.createElement("details");details.className="bdOfflineDetails";
 const summary=document.createElement("summary");summary.textContent="Offline ticket backup · "+pending+" pending";details.append(summary);
 const actions=document.createElement("div");actions.className="bdOfflineActions";
 for(const [label,fn] of [["Download backup",bdDownloadOfflineWindowOrders],["Sync pending tickets",bdSyncOfflineWindowOrders]]){const button=document.createElement("button");button.type="button";button.textContent=label;button.onclick=fn;actions.append(button)}
 const note=document.createElement("small");note.textContent="Saved locally on this tablet until synced. Offline tickets do not reach the kitchen automatically.";
 details.append(actions,note);panel.append(details);
}
window.addEventListener("DOMContentLoaded",bdRenderOfflineControls);
async function submitWindowSale(completeNow){
 if(windowSaleSaving||!windowSaleCart.length)return;
 saveWindowSaleDraft();
 const payment=document.getElementById("windowPayment")?.value||"";
 const name=document.getElementById("windowCustomerName")?.value.trim()||"Walk-in Customer";
 const phone=document.getElementById("windowCustomerPhone")?.value.trim()||"Window sale";
 const subtotal=Number(windowSubtotal().toFixed(2)),tax=Number((subtotal*.0675).toFixed(2)),total=Number((subtotal+tax).toFixed(2));
 const rewards=windowSaleCart.filter(isWindowReward);
 if(rewards.some(reward=>!completeNow||reward.phone!==loyaltyPhoneKey(phone))){
  alert("Complete the sale with the phone number used for this reward, or remove the free hot dog.");
  return;
 }
 if(completeNow&&!payment&&!(rewards.length&&total===0)){
  alert("Choose Cash or the Square payment type before completing this sale.");
  return;
 }
 const order={id:bdNewUuid(),customer_name:name,phone,pickup_time:"Now",notes:`Walk-up window order${windowSaleDiscount.amount?` • DISCOUNT / COMP: $${Number(windowSaleDiscount.amount).toFixed(2)} — ${windowSaleDiscount.reason}`:""}`,items:[...windowSaleCart.map(line=>({name:line.name,price:Number(line.price),quantity:Number(line.quantity),options:line.options||"",notes:""})),...(windowSaleDiscount.amount?[{name:"Discount / Comp",price:-Number(windowSaleDiscount.amount),quantity:1,options:"",notes:windowSaleDiscount.reason}]:[])],total,status:completeNow?"Completed":"New",payment_method:payment||null};
 const signature=JSON.stringify({...order,id:null});
 if(windowSalePending?.signature===signature)order.id=windowSalePending.id;
 else windowSalePending={id:order.id,signature};
 if(!navigator.onLine){
  if(!payment||payment.toLowerCase()!=="cash"){alert("Choose Cash before saving an offline ticket. Card and unspecified payments cannot be confirmed offline.");return;}
  if(payment&&payment.toLowerCase()!=="cash"){alert("Offline mode supports CASH only. Card payments need confirmed Square processing.");return;}
  try{bdSaveOfflineWindowOrder(order);}catch(e){alert("Could not save offline ticket. Keep the order on screen and write it down.");return;}
  windowSaleCart=[];
  windowHotDogSelected.clear();windowSaleDraft={name:"",phone:"",payment:""};windowSaleDiscount={amount:0,reason:""};windowSaleLastAdded="";windowSalePending=null;
  windowSaleNotice="OFFLINE CASH TICKET SAVED ON THIS TABLET ONLY • Ticket #"+ticketCode(order)+". Tell the kitchen manually. Not synced. Export tickets before clearing browser data.";
  renderWindowOrder(false);bdRenderOfflineControls();alert(windowSaleNotice);return;
 }
 windowSaleSaving=true;windowSaleNotice="Saving sale…";renderWindowOrder();
 try{
  await bdCreateStaffOrder(order);
  windowSaleCart=[];
  windowHotDogSelected.clear();windowSaleDraft={name:"",phone:"",payment:""};windowSaleDiscount={amount:0,reason:""};windowSaleLastAdded="";windowSalePending=null;
  windowSaleNotice=completeNow?`Sale completed • Ticket #${ticketCode(order)} • $${total.toFixed(2)} • ${payment||(rewards.some(line=>line.id==="birthday-reward")?"Birthday reward":"Loyalty reward")}. Saved to daily sales.`:`Ticket #${ticketCode(order)} sent to the kitchen.`;
  if(completeNow)windowSaleNotice+=await availableLoyaltyReward(phone,true);
  windowLoyalty=null;
  await loadOrders();
 }catch(e){
  if(rewards.some(line=>line.id==="birthday-reward")&&String(e?.message).includes("A birthday hot dog was already redeemed today")){
   windowSaleNotice="This phone number already redeemed a birthday hot dog today. Remove the birthday reward to continue.";
   alert(windowSaleNotice);
   return;
  }
  if(rewards.some(line=>line.id==="loyalty-reward")&&String(e?.message).includes("No free hot dog is available")){
   windowLoyalty=null;
   windowSaleNotice="That reward is no longer available. Remove the free hot dog to continue.";
   alert(windowSaleNotice);
   return;
  }
  windowSaleNotice=e?.status===401||e?.status===403?"Staff access was rejected. Sign in again before saving this order.":"Sale not confirmed. Your items are kept. Review daily sales before retrying.";
  alert(windowSaleNotice);
 }finally{windowSaleSaving=false;renderWindowOrder(false);}
 if(!completeNow&&!windowSaleCart.length)setAdminView("orders");
}

async function loadRestaurantControls(){
 try{
  const settings=await bdGetRestaurantSettings();
  orderingOpen=settings?.ordering_open!==false;
  prepMinutes=Number(settings?.prep_minutes)||20;
  const prep=document.querySelector("#prepMinutes"); if(prep) prep.value=String(prepMinutes);
  const status=document.querySelector("#orderingStatus");
  const btn=document.querySelector("#orderingToggle");
  if(status) status.textContent=orderingOpen?"OPEN — Customers can place pickup orders":"PAUSED — Customers cannot place pickup orders";
  if(btn){ btn.disabled=false; btn.textContent=orderingOpen?"OPEN · TAP TO PAUSE":"PAUSED · TAP TO OPEN"; btn.classList.toggle("closed",!orderingOpen); }
 }catch(e){
  const status=document.querySelector("#orderingStatus");
  if(status) status.textContent="Controls unavailable";
 }
}

async function loadMenuAvailability(){
 const box=document.getElementById("menuAvailabilityControls");
 try{
  editableMenuItems=(await bdGetMenuItems()).filter(item=>item.category!=="Archived");
  menuAvailability=Object.fromEntries(editableMenuItems.map(item=>[item.item_name,item.available!==false]));
  renderMenuAvailability();
  updateSetupChecklist();
  renderWindowOrder();
 }catch(error){
  console.error("Could not load current menu",error);
  if(box)box.textContent="Could not load the menu. Reopen the Menu tab to retry.";
 }
}

function renderMenuAvailability(){
 const box=document.getElementById("menuAvailabilityControls");
 const displayItems=editableMenuItems;
  const tabs=document.getElementById("menuFilterTabs");const categories=["All",...new Set(displayItems.map(x=>x.category||"Menu item"))];if(!categories.includes(currentMenuCategory))currentMenuCategory="All";
  if(tabs)tabs.innerHTML=categories.map(category=>`<button type="button" class="${category===currentMenuCategory?"active":""}" onclick="setMenuCategory(decodeURIComponent(\'${encodeURIComponent(category)}\'))">${esc(category)}</button>`).join("");
  const visibleItems=displayItems.filter(item=>currentMenuCategory==="All"||item.category===currentMenuCategory);
  if(box) box.innerHTML=visibleItems.map(item=>{
   const available=item.available!==false&&menuAvailability[item.item_name]!==false;
   const price=Number.isFinite(Number(item.price))&&item.price!==""?`$${Number(item.price).toFixed(2)}`:"";
   return `<article class="menuAdminItem ${available?"available":"soldout"}"><div class="menuItemInfo"><span class="menuCategory">${esc(item.category||"Menu item")}</span><strong>${esc(bdMenuLabel(item.item_name))}</strong>${item.description?`<small>${esc(item.description)}</small>`:""}</div><div class="menuItemActions"><b>${price}</b><button type="button" class="availabilityButton" onclick="toggleMenuItem(decodeURIComponent(\'${encodeURIComponent(item.item_name)}\'),this)">${available?"AVAILABLE · MARK SOLD OUT":"SOLD OUT · MAKE AVAILABLE"}</button><button type="button" class="editItemButton" onclick="openMenuItemEditor(decodeURIComponent(\'${encodeURIComponent(item.id)}\'))">EDIT</button><button type="button" class="secondaryButton" onclick="duplicateMenuItem(decodeURIComponent('${encodeURIComponent(item.id)}'),this)">DUPLICATE</button><button type="button" class="deleteItemButton" onclick="removeMenuItem(decodeURIComponent('${encodeURIComponent(item.id)}'),this)">DELETE</button></div></article>`;
   }).join("");
  if(box&&!visibleItems.length)box.textContent="No items in this category.";
}
function setMenuCategory(category){currentMenuCategory=category;renderMenuAvailability();}
async function duplicateMenuItem(id,button){
 const item=editableMenuItems.find(entry=>entry.id===id);
 if(!item||button.disabled)return;
 button.disabled=true;
 button.textContent="DUPLICATING…";
 try{
  const current=await bdGetMenuItems();
  const names=new Set(current.filter(entry=>entry.category!=="Archived").map(entry=>entry.item_name));
  const baseName=item.item_name+" Copy";
  let name=baseName;
  for(let number=2;names.has(name);number++)name=baseName+" "+number;
  const sortOrder=Math.max(0,...current.filter(entry=>entry.category===item.category).map(entry=>entry.sort_order))+1;
  await bdSaveMenuItem({...item,id:bdNewUuid(),item_name:name,sort_order:sortOrder});
  await loadMenuAvailability();
 }catch(error){
  alert("Could not duplicate that menu item. "+(error.message||"Try again."));
 }finally{
  button.disabled=false;
  button.textContent="DUPLICATE";
 }
}
async function moveMenuItem(id,direction){const current=editableMenuItems.find(x=>x.id===id);if(!current)return;const same=editableMenuItems.filter(x=>x.category===current.category).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));const index=same.findIndex(x=>x.id===id),swap=same[index+direction];if(!swap)return;const old=current.sort_order;current.sort_order=swap.sort_order;swap.sort_order=old;try{await bdSaveMenuItem(current,true);await bdSaveMenuItem(swap,true);await loadMenuAvailability();}catch(e){alert("Could not move that menu item.");}}
async function restoreSampleMenu(button){
 if(!button.dataset.confirmRestore){
  button.dataset.confirmRestore="1";
  button.textContent="TAP AGAIN TO RESTORE CURRENT MENU";
  setTimeout(()=>{
   if(button.disabled)return;
   delete button.dataset.confirmRestore;
   button.textContent="RESTORE SAMPLE MENU";
  },5000);
  return;
 }
 button.disabled=true;
 button.textContent="RESTORING…";
 try{
  if(!await bdRefreshSession())throw new Error("Sign in again before restoring the menu.");
  const previous=await bdGetMenuItems();
  const preset=sampleMenu.map(([id,category,item_name,description,price],sort_order)=>({id,category,item_name,description,price,sort_order,available:true}));
  const presetIds=new Set(preset.map(item=>item.id));
  const archived=previous.filter(item=>!presetIds.has(item.id)&&item.category!=="Archived")
   .map(item=>({...item,category:"Archived",available:false}));
  await bdRequest(BD_URL+"/rest/v1/menu_items?on_conflict=id",{
   method:"POST",headers:{...bdHeaders(),Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify([...preset,...archived])
  });
  const availability=new Map(previous.map(item=>[item.item_name,false]));
  for(const item of preset)availability.set(item.item_name,true);
  await bdRequest(BD_URL+"/rest/v1/menu_availability?on_conflict=item_name",{
   method:"POST",headers:{...bdHeaders(),Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify([...availability].map(([item_name,available])=>({item_name,available,updated_at:new Date().toISOString()})))
  });
  currentMenuCategory="All";
  await loadMenuAvailability();
  alert("Baker’s Dawgs menu restored. All current items are available.");
 }catch(error){
  await loadMenuAvailability();
  alert("Could not finish restoring the menu. "+(error.message||"Try again when online."));
 }finally{
  delete button.dataset.confirmRestore;
  button.disabled=false;
  button.textContent="RESTORE SAMPLE MENU";
 }
}

function openMenuItemEditor(id=""){
 const existing=editableMenuItems.find(x=>x.id===id)||{};
 if(id&&id.startsWith("legacy-")){alert("The one-time menu upgrade has not been installed yet. Once it is installed, every item can be edited and removed here.");return;}

 // Build the category list from the categories already used by the menu.
 // This prevents a new item from accidentally being saved under a misspelled
 // or slightly different category name.
 const categories=[...new Set(editableMenuItems
   .map(x=>String(x.category||"").trim())
   .filter(Boolean))];
 if(existing.category&&!categories.includes(existing.category))categories.push(existing.category);
 categories.sort((a,b)=>a.localeCompare(b));

 const categoryOptions=categories.map(cat=>`<option value="${esc(cat)}" ${existing.category===cat?"selected":""}>${esc(cat)}</option>`).join("");
 const hasExistingCategory=!!existing.category&&categories.includes(existing.category);
 const dialog=document.createElement("div");dialog.className="menuEditorModal";
 dialog.innerHTML=`<section>
  <button class="closeEditor" aria-label="Close">×</button>
  <span class="eyebrow">MENU BUILDER</span>
  <h2>${id?"Edit menu item":"Add menu item"}</h2>

  <label>Category
   <select id="editorCategory">
    <option value="">Choose a category…</option>
    ${categoryOptions}
    <option value="__new__">＋ Create a new category</option>
   </select>
  </label>
  <label id="newCategoryWrap" style="display:none">New category name
   <input id="editorNewCategory" placeholder="Example: Drinks & Sides">
  </label>

  <label>Item name
   <input id="editorName" value="${esc(existing.item_name||"")}" placeholder="Item name">
  </label>
  <label>Description
   <textarea id="editorDescription" placeholder="Short description">${esc(existing.description||"")}</textarea>
  </label>
  <label>Price
   <input id="editorPrice" value="${existing.price??""}" inputmode="decimal" placeholder="0.00">
  </label>
  <label class="availabilityCheck">
   <input id="editorAvailable" type="checkbox" ${existing.available!==false?"checked":""}> Available to order
  </label>
  <div class="editorButtons">
   <button type="button" class="secondaryButton closeEditor">CANCEL</button>
   <button type="button" id="saveMenuItemButton">SAVE MENU ITEM</button>
  </div>
 </section>`;
 document.body.append(dialog);

 const categorySelect=dialog.querySelector("#editorCategory");
 const newCategoryWrap=dialog.querySelector("#newCategoryWrap");
 const newCategoryInput=dialog.querySelector("#editorNewCategory");
 const syncCategoryUI=()=>{
   const isNew=categorySelect.value==="__new__";
   newCategoryWrap.style.display=isNew?"block":"none";
   if(isNew)newCategoryInput.focus();
 };
 if(hasExistingCategory)categorySelect.value=existing.category;
 categorySelect.addEventListener("change",syncCategoryUI);
 syncCategoryUI();

 const close=()=>dialog.remove();
 dialog.querySelectorAll(".closeEditor").forEach(b=>b.addEventListener("click",close));
 dialog.addEventListener("click",e=>{if(e.target===dialog)close();});

 dialog.querySelector("#saveMenuItemButton").addEventListener("click",async()=>{
  let category=categorySelect.value==="__new__"?newCategoryInput.value.trim():categorySelect.value.trim();
  const item_name=dialog.querySelector("#editorName").value.trim();
  const description=dialog.querySelector("#editorDescription").value.trim();
  const price=Number(dialog.querySelector("#editorPrice").value);

  if(!category||category==="__new__"||!item_name||!Number.isFinite(price)||price<0){
   alert("Choose an existing category or create a new category, then enter the item name and a valid price.");
   return;
  }

  const item={
   id:id||("item-"+Date.now()),
   category,
   item_name,
   description,
   price,
   available:dialog.querySelector("#editorAvailable").checked,
   sort_order:existing.sort_order??editableMenuItems.length
  };

  const saveButton=dialog.querySelector("#saveMenuItemButton");
  // Menu changes are already protected by the signed-in staff session.
  // Do not use the browser prompt here: Android WebView can suppress prompt()
  // and make the Save button appear to do nothing.
  if(saveButton){saveButton.disabled=true;saveButton.textContent="CHECKING STAFF SESSION…";}
  try{
   // Revalidate the staff session immediately before a write. This prevents a
   // stale browser token from silently blocking a new menu item.
   if(!bdHasSavedSession()||!await bdRefreshSession())throw new Error("Your staff session has expired. Sign in again, then save the menu item.");
   await bdCurrentStaffUser();
   if(saveButton)saveButton.textContent="SAVING…";
   await bdSaveMenuItem(item,Boolean(id));

   // Read the exact row back so the admin never reports success unless the
   // database actually contains the new/updated item.
   const saved=await bdGetMenuItems();
   const verified=saved.find(x=>String(x.id)===String(item.id));
   if(!verified)throw new Error("The database did not return the menu item after saving. Check the menu_items table/Data API access in Supabase.");
   close();
   await loadMenuAvailability();
   alert(id?"Menu item saved successfully.":"Menu item added successfully.");
  }catch(e){
   console.error("Menu item save failed:",e);
   if(saveButton){saveButton.disabled=false;saveButton.textContent="SAVE MENU ITEM";}
   const detail=String(e?.message||"").replace(/\s+/g," ").trim();
   alert("MENU SAVE FAILED\n\n"+(detail||"Unknown error")+"\n\nIf this mentions permissions or Data API access, the menu_items table needs authenticated SELECT/INSERT/UPDATE access in Supabase.");
  }
 });
}
async function removeMenuItem(id,button){
 if(!id||id.startsWith("legacy-")){alert("The one-time menu upgrade has not been installed yet.");return;}
 const item=editableMenuItems.find(x=>String(x.id)===String(id));
 if(!item)return;
 // Android WebView can suppress confirm()/prompt(). Use a two-tap inline confirmation instead.
 if(button&&!button.dataset.confirmDelete){
  button.dataset.confirmDelete="1";
  button.textContent="TAP AGAIN";
  button.classList.add("deleteConfirm");
  setTimeout(()=>{if(button.isConnected&&button.dataset.confirmDelete==="1"){button.dataset.confirmDelete="";button.textContent="DELETE";button.classList.remove("deleteConfirm");}},4000);
  return;
 }
 if(button){button.disabled=true;button.textContent="DELETING…";}
 try{
  if(!await bdRefreshSession())throw new Error("Your staff session has expired. Sign in again, then delete the menu item.");
  await bdDeleteMenuItem(id);
  editableMenuItems=editableMenuItems.filter(x=>String(x.id)!==String(id));
  await loadMenuAvailability();
 }catch(e){
  console.error("Menu item delete failed:",e);
  if(button){button.disabled=false;button.dataset.confirmDelete="";button.textContent="DELETE";button.classList.remove("deleteConfirm");}
  alert("Could not delete that menu item.\n\n"+String(e?.message||"Unknown error"));
 }
}

async function toggleMenuItem(name,button){
 const item=editableMenuItems.find(x=>x.item_name===name);
 const available=item?item.available!==false:menuAvailability[name]!==false;
 if(button){button.disabled=true;button.textContent="SAVING…";}
 try{
  if(!item) throw new Error("This menu item is not in the menu_items table.");
  // Availability is a simple field update. Do not send the whole item back:
  // this avoids unrelated unique constraints or schema fields from blocking
  // the Available/Sold Out action.
  await bdRequest(`${BD_URL}/rest/v1/menu_items?id=eq.${encodeURIComponent(item.id)}`,{
   method:"PATCH",
   headers:{...bdHeaders(),"Prefer":"return=minimal"},
   body:JSON.stringify({available:!available})
  });
  item.available=!available;
  // Keep the public availability table in lockstep with the owner-controlled record.
  await bdSetMenuAvailability(item.item_name,item.available);
  await loadMenuAvailability();
 }catch(e){
  await loadMenuAvailability();
  const detail=String(e?.message||"Unknown error").replace(/\\s+/g," ").trim();
  alert("Could not update that menu item.\\n\\n"+detail);
 }
}

async function changePrepMinutes(value){
 const minutes=Number(value);
 if(![15,20,30,45,60].includes(minutes)) return;
 try{ await bdSetPrepMinutes(minutes); prepMinutes=minutes; }
 catch(e){ alert("Could not update pickup lead time."); await loadRestaurantControls(); }
}

async function toggleOrdering(){
 if(orderingOpen===null) return;
 const btn=document.querySelector("#orderingToggle");
 if(btn) btn.disabled=true;
 try{
  await bdSetOrderingOpen(!orderingOpen);
  await loadRestaurantControls();
 }catch(e){
  if(btn) btn.disabled=false;
  alert("Could not change online ordering. Check that restaurant controls are installed in Supabase.");
 }
}

let orderSessionRefresh=null;
async function getOrdersWithSessionRefresh(){
 const accessToken=bdToken();
 try{
  return await bdGetOrders();
 }catch(error){
  if(error.status!==401||!bdHasSavedSession())throw error;
  if(bdToken()===accessToken){
   orderSessionRefresh??=bdRefreshSession().finally(()=>{orderSessionRefresh=null;});
   if(!await orderSessionRefresh)throw error;
  }
  return bdGetOrders();
 }
}

async function loadOrders(){
 const list=document.querySelector("#orders");

 try{
  const orders=await getOrdersWithSessionRefresh();
  if(document.body.dataset.adminLocked==="true")return;
  window.bdCurrentOrders=orders;
  const newIds=orders.filter(o=>o.status==="New"&&!knownOrderIds.has(o.id)).map(o=>o.id);
  if(newIds.length){ newIds.forEach(id=>bdUnacknowledgedOrderIds.add(id));bdUpdateOrderAlert(); }
  knownOrderIds=new Set(orders.map(o=>o.id));
  for(const id of bdUnacknowledgedOrderIds){if(!orders.some(o=>o.id===id&&o.status==="New"))bdUnacknowledgedOrderIds.delete(id)}
  bdUpdateOrderAlert();
  firstOrderLoad=false;

  const today=new Date().toDateString();
  const todays=orders.filter(o=>new Date(o.created_at).toDateString()===today);
  const sales=todays.filter(o=>o.status==="Completed").reduce((s,o)=>s+Number(o.total||0),0);
  const completed=todays.filter(o=>o.status==="Completed").length;
  const salesEl=document.querySelector("#salesToday"),ordersEl=document.querySelector("#ordersToday"),avgEl=document.querySelector("#avgTicket");
  if(salesEl) salesEl.textContent=`$${sales.toFixed(2)}`;
  if(ordersEl) ordersEl.textContent=todays.length;
  if(avgEl) avgEl.textContent=completed?`$${(sales/completed).toFixed(2)}`:"$0.00";
  if(typeof renderCloseout==="function")renderCloseout();
  renderInventoryPanel();
  if(activeAdminView==="kitchen")renderKitchenDisplay();

  const newCount=document.querySelector("#newCount");
  const readyCount=document.querySelector("#readyCount");
  if(newCount) newCount.textContent=orders.filter(o=>o.status==="New").length;
  if(readyCount) readyCount.textContent=orders.filter(o=>o.status==="Ready").length;

  const count=document.querySelector("#openCount");
  if(count){
   count.textContent=orders.filter(o=>!["Completed","Voided"].includes(o.status)).length;
  }

  if(!orders.length){
   list.innerHTML="<p>No orders yet.</p>";
   return;
  }

  const visibleOrders=(currentFilter==="all"?orders:orders.filter(o=>o.status===currentFilter))
    .filter(o=>!hideCompleted||o.status!=="Completed");

  list.innerHTML=visibleOrders.map(o=>`
   <article class="order ${o.status==="New"?"new":""} ${isLate(o)?"late":""}">
    <div class="orderTop">
     <div>
      <h2>${esc(o.customer_name)}</h2>
      <div><b class="ticketLabel">Ticket #${ticketCode(o)}</b> <a class="phoneLink" href="tel:${esc(String(o.phone||'').replace(/[^+\d]/g,''))}">${esc(o.phone)}</a> • Pickup: ${esc(o.pickup_time)} • <span class="serviceTimer ${isLate(o)?"lateTimer":""}">${isLate(o)?"OVERDUE • ":""}${waitTime(o.created_at)}</span></div>
     </div>
     <strong>$${Number(o.total).toFixed(2)}</strong>
    </div>

    <div class="status status-${esc(o.status)}">
     ${esc(o.status)}
    </div>

    <div class="items">
     ${(o.items||[]).map(i=>`
      <div class="orderItem">
       <b>${Number(i.quantity)>1?`${Number(i.quantity)} × `:""}${esc(windowTicketItemName(i))}</b>
       ${i.options?`<small>${esc(windowTicketItemOptions(i))}</small>`:""}
       ${i.notes?`<small>Note: ${esc(i.notes)}</small>`:""}
       <span>$${(Number(i.price||0)*Math.max(1,Number(i.quantity)||1)).toFixed(2)}</span>
      </div>
     `).join("")}
    </div>

    ${o.notes?`<p><b>Order note:</b> ${esc(o.notes)}</p>`:""}

    ${canSpeakKitchenOrders()?`<div class="speechActions"><button type="button" onclick="speakKitchenOrder(\'${o.id}\')">🔊 READ ORDER</button>${(o.items||[]).map((i,n)=>`<button type="button" onclick="speakKitchenOrder(\'${o.id}\',${n})">Read Item ${n+1}</button>`).join("")}</div>`:""}

    ${typeof bdPaymentSelector==="function"?bdPaymentSelector(o):""}\n    ${nextStatus(o.status)?`<button class="nextStatus" onclick="changeStatus('${o.id}','${nextStatus(o.status)}')">${statusActionLabel(o.status)}</button>`:""}

    <select onchange="changeStatus('${o.id}',this.value)">
     ${statuses.map(s=>
      `<option value="${s}" ${o.status===s?"selected":""}>${s}</option>`
     ).join("")}
    </select>

    <div class="orderUtility"><button type="button" onclick="printOrderReceipt('${o.id}')">PRINT RECEIPT</button>${o.status==="Ready"?`<button type="button" class="readyText" onclick="textCustomerReady('${o.id}')">TEXT READY</button>`:""}<button type="button" onclick="repeatOrderAtWindow('${o.id}')">REPEAT AT WINDOW</button>${o.status==="Completed"?`<button type="button" class="voidOrder" onclick="voidOrder('${o.id}')">VOID / REFUND</button>`:""}<button type="button" class="deleteOrderButton" data-order-id="${o.id}" onclick="deleteOrder('${o.id}',this)">Delete Order</button></div>
   </article>
  `).join("");

 }catch(e){
  if(e.status===401&&!bdHasSavedSession()){
   bdSignOut();
   alert("Your staff session expired. Please sign in again.");
   location.reload();
   return;
  }
  list.innerHTML=e.status===403?"<p>This staff account does not have access to orders.</p>":"<p>Could not load orders. Check the connection.</p>";
 }
}


let lastSpokenOrderId=null;
let spokenTicketIds=[];
let kitchenAudioContext=null, kitchenAudioSource=null, kitchenVoiceWorker=null;
let kitchenVoiceTimeout=null;

function prepareKitchenAudio(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext||!window.Worker)return;
 try{
  kitchenAudioContext ??= new AudioContext();
  if(kitchenAudioContext.state==="suspended")kitchenAudioContext.resume().catch(()=>{});
  if(!kitchenVoiceWorker){
   kitchenVoiceWorker=new Worker("kitchen-voice-worker.js?v=1",{type:"module"});
   kitchenVoiceWorker.onerror=()=>{kitchenVoiceWorker?.terminate();kitchenVoiceWorker=null;};
  }
 }catch(_){}
}

function cancelNaturalKitchenSpeech(){
 clearTimeout(kitchenVoiceTimeout);
 if(kitchenVoiceWorker?.onmessage){
  kitchenVoiceWorker.terminate();
  kitchenVoiceWorker=null;
 }
 if(kitchenAudioSource){
  kitchenAudioSource.onended=null;
  kitchenAudioSource.stop();
  kitchenAudioSource.disconnect();
  kitchenAudioSource=null;
 }
}

function playNaturalKitchenSpeech(text,finish,fallback){
 if(!kitchenAudioContext||!window.Worker)return false;
 try{
  kitchenVoiceWorker ??= new Worker("kitchen-voice-worker.js?v=1",{type:"module"});
  const fail=()=>{
   cancelNaturalKitchenSpeech();
   fallback();
  };
  kitchenVoiceWorker.onerror=fail;
  kitchenVoiceWorker.onmessage=({data})=>{
   if(data.failed||kitchenAudioContext.state!=="running"){fail();return;}
   clearTimeout(kitchenVoiceTimeout);
   kitchenVoiceWorker.onmessage=null;
   try{
    const buffer=kitchenAudioContext.createBuffer(1,data.audio.length,data.samplingRate);
    buffer.copyToChannel(data.audio,0);
    const source=kitchenAudioContext.createBufferSource();
    source.buffer=buffer;
    source.connect(kitchenAudioContext.destination);
    source.onended=()=>{
     source.disconnect();
     kitchenAudioSource=null;
     finish();
    };
    source.start();
    kitchenAudioSource=source;
   }catch(_){fail();}
  };
  kitchenVoiceTimeout=setTimeout(fail,45000);
  kitchenVoiceWorker.postMessage({text});
  return true;
 }catch(_){
  cancelNaturalKitchenSpeech();
  return false;
 }
}
function canSpeakKitchenOrders(){return !!(window.BakersDawgsAndroid&&typeof window.BakersDawgsAndroid.speak==="function")||("speechSynthesis" in window);}
function updateSpeechReadbackUI(){
 const supported=canSpeakKitchenOrders();
 document.querySelectorAll("button[onclick='repeatLastOrder()'],button[onclick='stopOrderSpeech()']").forEach(button=>button.hidden=!supported);
 if(!supported){
  const status=document.getElementById("voiceAssistantStatus");
  if(status)status.textContent="Voice read-back is available in the Baker's Dawgs Admin app.";
 }
}
function orderSpeechText(o, itemIndex=null){
 const items=Array.isArray(o.items)?o.items:[];
 const chosen=itemIndex===null?items:(items[itemIndex]?[items[itemIndex]]:[]);
 const lines=chosen.map((i,n)=>{
  const label=itemIndex===null?`Item ${n+1}`:`Item ${itemIndex+1}`;
  return [label, Number(i.quantity||1)>1?`Quantity ${i.quantity}`:"", windowTicketItemName(i), i.options?windowTicketItemOptions(i):"", i.notes?`Note: ${i.notes}`:""].filter(Boolean).join(". ");
 });
 return [itemIndex===null?`Order ${ticketCode(o)} for ${o.customer_name||"customer"}.`:"", ...lines, itemIndex===null&&o.notes?`Order note: ${o.notes}`:""].filter(Boolean).join(". ");
}
function bestKitchenVoice(){
 const voices=speechSynthesis.getVoices();
 const english=voices.filter(v=>/^en(-|_)/i.test(v.lang||""));
 const naturalHints=/natural|neural|enhanced|premium|google|samsung|microsoft|siri/i;
 return english.find(v=>naturalHints.test(v.name||""))||english.find(v=>/en-US/i.test(v.lang||""))||english[0]||voices[0]||null;
}
function speakKitchenOrder(id,itemIndex=null){
 const o=(window.bdCurrentOrders||[]).find(x=>String(x.id)===String(id));
 if(!o){alert("Order is no longer on the board.");return;}
 if(window.bdKitchenVoiceNavigation)window.bdKitchenVoiceNavigation.focusOrder(id);
 lastSpokenOrderId=o.id;
 speakKitchenText(orderSpeechText(o,itemIndex),[o.id]);
}
function speakKitchenText(text,ticketIds=[]){
 cancelNaturalKitchenSpeech();
 spokenTicketIds=ticketIds;
 const bridge=window.BakersDawgsAndroid;
 window.bdKitchenSpeaking=true;
 if(kitchenRecognition){try{kitchenRecognition.abort();}catch(_){}}
 const finish=()=>{
  if(spokenTicketIds!==ticketIds)return;
  spokenTicketIds=[];
  window.bdKitchenSpeaking=false;
  if(kitchenListening)scheduleKitchenRestart();
 };
 const fallback=()=>{
  if(bridge&&typeof bridge.speak==="function"){
   window.bdKitchenSpeaking=false;
   if(kitchenListening)scheduleKitchenRestart();
   bridge.speak(text);
   return;
  }
  if(!("speechSynthesis" in window)){finish();return;}
  const u=new SpeechSynthesisUtterance(text);
  const voice=bestKitchenVoice();
  if(voice){u.voice=voice;u.lang=voice.lang||"en-US";}
  u.rate=.88;u.pitch=1;u.volume=1;
  u.onend=finish;u.onerror=finish;
  speechSynthesis.speak(u);
 };
 if("speechSynthesis" in window)speechSynthesis.cancel();
 if(kitchenAudioContext&&window.Worker&&bridge){
  bridge.stopListening?.();
  bridge.stopSpeaking?.();
  kitchenStarting=false;
  kitchenRecognizing=false;
 }
 if(!playNaturalKitchenSpeech(text,finish,fallback))fallback();
}

function repeatLastOrder(){
 if(!lastSpokenOrderId){alert("Tap Read Order on an order first.");return;}
 speakKitchenOrder(lastSpokenOrderId);
}
function stopOrderSpeech(){
 cancelNaturalKitchenSpeech();
 spokenTicketIds=[];
 window.bdKitchenSpeaking=false;
 if(kitchenListening)scheduleKitchenRestart();
 if(window.BakersDawgsAndroid&&typeof window.BakersDawgsAndroid.stopSpeaking==="function")window.BakersDawgsAndroid.stopSpeaking();
 if("speechSynthesis" in window)speechSynthesis.cancel();
}
function stopCompletedTicketSpeech(id){
 if(spokenTicketIds.some(ticketId=>String(ticketId)===String(id)))stopOrderSpeech();
}
let kitchenRecognition=null,kitchenListening=false,kitchenPauseTimer=null,kitchenStarting=false,kitchenRecognizing=false;
let kitchenRestartTimer=null,kitchenRetryDelay=400;
function voiceStatus(msg){const el=document.querySelector("#voiceAssistantStatus");if(el)el.textContent=msg;}
function clearKitchenRestart(){clearTimeout(kitchenRestartTimer);kitchenRestartTimer=null;}
function scheduleKitchenRestart(delay=kitchenRetryDelay){
 clearKitchenRestart();
 if(!kitchenListening)return;
 kitchenRestartTimer=setTimeout(()=>{
  kitchenRestartTimer=null;
  // Stop may have been pressed after the speech service ended.
  if(kitchenListening)startKitchenCapture();
 },delay);
}
function onNativeVoiceStatus(msg){
 if(!kitchenListening)return;
 // Installed older APKs end each recognition session. Keep them hands-free too.
 if(/No command heard\.|Command received\./i.test(msg)&&/Tap Start Listening/i.test(msg)){
  kitchenStarting=false;kitchenRecognizing=false;
  voiceStatus("Listening stays on — ready for your next kitchen command.");
  scheduleKitchenRestart();return;
 }
 if(/listening for kitchen commands|already listening/i.test(msg)){
  kitchenStarting=false;kitchenRecognizing=true;kitchenRetryDelay=400;
 }
 voiceStatus(msg);
}
function onNativeVoiceError(msg){
 kitchenListening=false;kitchenStarting=false;kitchenRecognizing=false;clearKitchenRestart();voiceStatus(msg);
}
function onNativeVoiceCommand(transcript){if(kitchenListening)handleKitchenCommand(transcript);}
function handleKitchenCommand(transcript){
 const said=String(transcript||"").toLowerCase().trim();
 if(/stop listening|pause baker|baker pause|pause assistant/.test(said)){stopKitchenListening("Voice assistant paused.");return;}
 if(/(?:pause|stop) (?:for )?(10|ten|30|thirty) minutes?/.test(said)){
  pauseKitchenListening(/30|thirty/.test(said)?30:10);return;
 }
 if(/repeat (that|last) order|repeat order|read (the )?order|repeat everything/.test(said)){repeatLastOrder();return;}
 const m=said.match(/(?:read|repeat) (?:item|hot dog|hot dawg) (one|two|three|four|five|\d+)/);
 if(m&&lastSpokenOrderId){const words={one:1,two:2,three:3,four:4,five:5};const n=words[m[1]]||Number(m[1]);speakKitchenOrder(lastSpokenOrderId,n-1);}
}
document.addEventListener("click",event=>{
 const button=event.target.closest("button");
 if(/speakKitchenOrder|repeatLastOrder|startKitchenListening|changeStatus/.test(button?.getAttribute("onclick")||""))prepareKitchenAudio();
},true);
function startKitchenListening(){
 clearTimeout(kitchenPauseTimer);clearKitchenRestart();
 kitchenListening=true;kitchenRetryDelay=400;
 startKitchenCapture();
}
function startKitchenCapture(){
 if(!kitchenListening||window.bdKitchenSpeaking||kitchenRecognizing||kitchenStarting)return;
 if(window.BakersDawgsAndroid&&typeof window.BakersDawgsAndroid.startListening==="function"){
  kitchenStarting=true;voiceStatus("Starting microphone…");
  try{window.BakersDawgsAndroid.startListening();}
  catch(e){onNativeVoiceError("Could not start microphone: "+e.message);}
  return;
 }
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){kitchenListening=false;voiceStatus("Voice commands are unavailable in this browser. Read Order buttons may still work.");return;}
 if(!kitchenRecognition){
  kitchenRecognition=new SR();kitchenRecognition.lang="en-US";kitchenRecognition.continuous=true;kitchenRecognition.interimResults=false;
  kitchenRecognition.onresult=e=>{
   for(const r of Array.from(e.results).slice(e.resultIndex)){
    if(!kitchenListening||window.bdKitchenSpeaking)break;
    if(r.isFinal!==false){kitchenRetryDelay=400;handleKitchenCommand(r[0].transcript);}
   }
  };
  kitchenRecognition.onstart=()=>{
   kitchenStarting=false;kitchenRecognizing=true;
   if(!kitchenListening){kitchenRecognition.abort();return;}
   voiceStatus("Listening for kitchen commands — stays on until Stop Listening.");
  };
  kitchenRecognition.onend=()=>{
   kitchenStarting=false;kitchenRecognizing=false;
   if(kitchenListening){voiceStatus("Listening stays on — reconnecting microphone…");scheduleKitchenRestart();}
  };
  kitchenRecognition.onerror=e=>{
   if(!kitchenListening)return;
   if(["not-allowed","service-not-allowed","audio-capture","language-not-supported"].includes(e.error)){
    stopKitchenListening(e.error==="audio-capture"?"Microphone unavailable. Check the microphone and try Start Listening again.":"Microphone permission or speech service is unavailable. Check settings, then tap Start Listening.");
   }else{
    kitchenRetryDelay=e.error==="no-speech"?400:Math.min(kitchenRetryDelay*2,5000);
    voiceStatus("Listening stays on — waiting for the speech service…");
   }
  };
 }
 kitchenStarting=true;
 try{kitchenRecognition.start();voiceStatus("Listening for kitchen commands — stays on until Stop Listening.");}
 catch(e){
  kitchenStarting=false;
  if(e.name==="InvalidStateError"||/already started/i.test(String(e.message||"")))kitchenRecognizing=true;
  else{kitchenRetryDelay=Math.min(kitchenRetryDelay*2,5000);voiceStatus("Listening stays on — reconnecting microphone…");scheduleKitchenRestart();}
 }
}
function stopKitchenListening(message="Microphone off — tap Start Listening when you want voice commands."){
 kitchenListening=false;kitchenStarting=false;kitchenRecognizing=false;clearTimeout(kitchenPauseTimer);clearKitchenRestart();
 if(window.BakersDawgsAndroid&&typeof window.BakersDawgsAndroid.stopListening==="function")window.BakersDawgsAndroid.stopListening();
 if(kitchenRecognition){try{kitchenRecognition.abort();}catch(e){}}
 voiceStatus(message);
}
function pauseKitchenListening(minutes){
 stopKitchenListening(`Paused for ${minutes} minutes`);
 kitchenPauseTimer=setTimeout(()=>startKitchenListening(),minutes*60000);
}


async function changeStatus(id,status){
 const order=(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id));
 if(status==="Voided"){await voidOrder(id);return;}
 if(status==="Completed" && order && !order.payment_method){
  alert("Select how the customer paid before completing this order.");
  return;
 }
 if(status==="Completed")stopCompletedTicketSpeech(id);
 try{
  await bdUpdateOrder(id,{status});
  if(status==="Completed")stopCompletedTicketSpeech(id);
  if(status==="Accepted"){
   bdUnacknowledgedOrderIds.delete(id);bdUpdateOrderAlert();
  }
  await loadOrders();
  if(status==="Accepted"&&order)speakKitchenOrder(id);
  if(status==="Completed"&&order){
   const reward=await availableLoyaltyReward(order.phone);
   if(reward)alert(`Baker’s Dawgs Rewards${reward}`);
  }
 }catch(e){
  alert("Could not update order.");
 }
}

async function voidOrder(id){
 const order=(window.bdCurrentOrders||[]).find(o=>String(o.id)===String(id));if(!order)return;
 if(!await requireManagerApproval("void or refund this order"))return;
 const reason=prompt("Why is this order being voided or refunded? (Required)");if(!reason?.trim()){alert("A reason is required so the closeout remains clear.");return;}
 if(!confirm(`Void ticket #${ticketCode(order)}? It will stay in the record but will no longer count as completed sales.`))return;
 try{await bdUpdateOrder(id,{status:"Voided",notes:`${order.notes||""}${order.notes?" • ":""}VOID / REFUND: ${reason.trim()}`});await loadOrders();}
 catch(e){alert("Could not void this order.");}
}

async function deleteOrder(id,button){
 // Delete is a single intentional action. Manager approval is the confirmation,
 // so do not require a second tap that can be lost when the order board rerenders.
 if(!await requireManagerApproval("permanently delete this order"))return;
 if(button){button.disabled=true;button.textContent="Deleting…";button.classList.remove("deleteConfirm");}
 try{
  // Use the current authenticated staff token first. A valid access token is
  // enough for the RLS delete policy; some installed/PWA sessions may not
  // retain a refresh token even though the staff session is still valid.
  try{
   await bdCurrentStaffUser();
  }catch(firstError){
   if(!await bdRefreshSession()){
    const error=new Error("Your staff sign-in expired. Sign in again, then delete the order.");
    error.status=401;
    throw error;
   }
   await bdCurrentStaffUser();
  }
  await bdDeleteOrder(id);
  window.bdCurrentOrders=(window.bdCurrentOrders||[]).filter(order=>String(order.id)!==String(id));
  await loadOrders();
  alert("Order deleted.");
 }catch(e){
  if(button){button.disabled=false;button.textContent="Delete Order";}
  if(e?.status===401||e?.status===403){alert("Your staff sign-in expired. Sign in again, then delete the order.");}
  else alert(e?.message||"Could not delete order. Check your connection and try again.");
 }
}

function toggleCompleted(){
 hideCompleted=!hideCompleted;
 const btn=document.querySelector("#completedToggle");
 if(btn) btn.textContent=hideCompleted?"Show Completed":"Hide Completed";
 loadOrders();
}

function filterOrders(status){
 currentFilter=status;
 if(status==="Completed"&&hideCompleted){
  hideCompleted=false;
  const btn=document.querySelector("#completedToggle");
  if(btn) btn.textContent="Hide Completed";
 }
 loadOrders();
}

const recoveryToken=bdRecoveryToken();
if(recoveryToken){
 const loginBox=document.querySelector("#login");
 const recoveryBox=document.querySelector("#recovery");
 if(loginBox) loginBox.style.display="none";
 if(recoveryBox){ recoveryBox.classList.remove("hidden"); recoveryBox.style.display="grid"; }
 const save=document.querySelector("#savePasswordBtn");
 if(save) save.onclick=async function(){
  const p=document.querySelector("#newPassword").value;
  const c=document.querySelector("#confirmPassword").value;
  if(!strongPassword(p)){ alert("Use at least 12 characters with an uppercase letter, lowercase letter, number, and symbol."); return; }
  if(p!==c){ alert("Passwords do not match."); return; }
  save.disabled=true;
  try{
   await bdUpdatePassword(recoveryToken,p);
   history.replaceState(null,"",location.pathname);
   document.querySelector("#newPassword").value="";
   document.querySelector("#confirmPassword").value="";
   document.querySelector("#password").value="";
   if(recoveryBox){ recoveryBox.classList.add("hidden"); recoveryBox.style.display="none"; }
   document.querySelector("#pinGate")?.classList.add("hidden");
   const board=document.querySelector("#app");
   if(board){ board.classList.add("hidden"); board.style.display="none"; }
   if(loginBox){ loginBox.classList.remove("hidden"); loginBox.style.display="grid"; }
   save.disabled=false;
   alert("Password updated. Sign in with your new password.");
   document.querySelector("#email")?.focus();
  }catch(e){
   save.disabled=false;
   alert("Could not update password. Request a new reset link and try again.");
  }
 };
}else if(bdHasSavedSession()){
 document.body.dataset.adminLocked="true";
 showPinGate();
}else{
 const loginBox=document.querySelector("#login");
 if(loginBox)loginBox.style.display="grid";
}

setInterval(()=>{
 if(document.body.dataset.adminLocked==="false"&&bdHasSavedSession()){
  loadOrders();
  loadRestaurantControls();
 }else{
  checkCounterAlerts();
 }
},5000);

const loginBtn=document.querySelector("#loginBtn");
if(loginBtn){ loginBtn.onclick=async function(e){ e.preventDefault(); await login(); }; }
const forgotBtn=document.querySelector("#forgotBtn");
if(forgotBtn){ forgotBtn.onclick=async function(e){ e.preventDefault(); await forgotPassword(); }; }
const passwordInput=document.querySelector("#password");
if(passwordInput) passwordInput.addEventListener("keydown",e=>{if(e.key==="Enter") login();});

const pinUnlockBtn=document.querySelector("#pinUnlockBtn");
if(pinUnlockBtn)pinUnlockBtn.onclick=unlockWithPin;
const staffPinInput=document.querySelector("#staffPin");
if(staffPinInput)staffPinInput.addEventListener("keydown",e=>{if(e.key==="Enter")unlockWithPin();});
setBiometricButtonLabels();


/* Anna's Homemade Slaw reorder tracking: local-only until supplier workflow is configured. */
const ANNA_SLAW_KEY="bdAnnaSlawRequestsV1";
function annaSlawRows(){try{const v=JSON.parse(localStorage.getItem(ANNA_SLAW_KEY)||"[]");return Array.isArray(v)?v:[]}catch(_){return []}}
function annaSlawSave(rows){localStorage.setItem(ANNA_SLAW_KEY,JSON.stringify(rows));annaSlawRender()}
function annaSlawAddRequest(){
 const gallons=Number(document.getElementById("annaSlawGallons")?.value);
 const raw=document.getElementById("annaSlawPrice")?.value||"";
 const price=raw.trim()===""?null:Number(raw);
 if(!Number.isFinite(gallons)||gallons<=0||gallons>100||!Number.isFinite(gallons*4)||Math.round(gallons*4)!==gallons*4){alert("Enter gallons in quarter-gallon increments.");return}
 if(price!==null&&(!Number.isFinite(price)||price<0)){alert("Enter a valid price or leave it blank.");return}
 const rows=annaSlawRows();rows.push({id:Date.now()+"-"+Math.random().toString(36).slice(2,7),created:new Date().toISOString(),gallons,price,status:"Needed"});
 try{annaSlawSave(rows)}catch(e){alert("Could not save on this device. Export existing records and free storage.");return}
 alert("Slaw request recorded on this device. Contact Anna separately to place the order.");
}
function annaSlawStatus(id,status){if(!["Needed","Ordered","Received"].includes(status))return;annaSlawSave(annaSlawRows().map(r=>r.id===id?{...r,status}:r))}
function annaSlawRender(){
 const el=document.getElementById("annaSlawRequests");if(!el)return;
 el.replaceChildren();const rows=annaSlawRows().slice().reverse();
 if(!rows.length){el.textContent="No slaw requests recorded yet.";return}
 for(const r of rows){const p=document.createElement("p");p.style.padding="8px";p.style.borderBottom="1px solid #ccc";
 const date=new Date(r.created).toLocaleString();p.append(document.createTextNode(date+" — "+r.gallons+" gallon(s) — "+(r.price==null?"Price TBD":"$"+(r.price*r.gallons).toFixed(2)+" estimated")+" — "));
 const sel=document.createElement("select");for(const status of ["Needed","Ordered","Received"]){const o=document.createElement("option");o.value=status;o.textContent=status;sel.append(o)}sel.value=r.status;sel.onchange=()=>annaSlawStatus(r.id,sel.value);p.append(sel);el.append(p)}
}
function annaSlawReport(){return "Anna's Homemade Slaw — Reorder Report\nCreated: "+new Date().toLocaleString()+"\nNot automatically sent to supplier\n\n"+annaSlawRows().map(r=>new Date(r.created).toLocaleString()+" | "+r.gallons+" gallon(s) | "+r.status+" | "+(r.price==null?"Price TBD":"$"+r.price.toFixed(2)+"/gallon")).join("\n")}
function annaSlawExport(){const blob=new Blob([annaSlawReport()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="annas-slaw-reorder-report.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function annaSlawPrint(){const w=window.open("","_blank");if(!w){alert("Allow popups to print, or download the report.");return}const pre=w.document.createElement("pre");pre.textContent=annaSlawReport();w.document.body.append(pre);w.document.title="Anna's Slaw Reorder Report";w.print()}
annaSlawRender();
