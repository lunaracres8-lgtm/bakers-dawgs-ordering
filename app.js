
async function applyBusinessBranding(){
 let b=null;
 try{const cloud=await bdGetBusinessBranding();if(cloud)b={businessName:cloud.business_name,tagline:cloud.tagline,phone:cloud.phone,email:cloud.email,logo:cloud.logo_url,background:cloud.background_url,primary:cloud.primary_color,accent:cloud.accent_color,specialEnabled:cloud.special_enabled,specialTitle:cloud.special_title,specialMessage:cloud.special_message};}catch(e){}
 if(!b){try{b=JSON.parse(localStorage.getItem("bdBusinessBranding")||"{}");}catch(e){b={};}}
 if(!b||!Object.keys(b).length)return;
 localStorage.setItem("bdBusinessBranding",JSON.stringify(b));
 const name=b.businessName||"Baker's Dawgs";
 const title=document.getElementById("brandBusinessNameDisplay");if(title){if(/^baker[’']s dawgs$/i.test(name))title.innerHTML="BAKER'S <span>DAWGS</span>";else title.textContent=name.toUpperCase();}
 const foot=document.getElementById("brandFooterName");if(foot)foot.textContent=name;
 const tagline=document.getElementById("brandTaglineDisplay");if(tagline&&b.tagline)tagline.textContent=b.tagline;
 if(b.primary)document.documentElement.style.setProperty("--brand-primary",b.primary);
 if(b.accent)document.documentElement.style.setProperty("--brand-accent",b.accent);
 if(b.background){document.body.style.backgroundImage='linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),url("'+String(b.background).replace(/["']/g,"")+'")';document.body.style.backgroundSize="cover";document.body.style.backgroundAttachment="fixed";}
 if(b.logo){let logo=document.getElementById("customBrandLogo");if(!logo){logo=document.createElement("img");logo.id="customBrandLogo";logo.alt=name+" logo";logo.style.cssText="max-width:140px;max-height:100px;object-fit:contain;display:block;margin:0 auto 8px";document.querySelector("header")?.prepend(logo);}logo.src=b.logo;}
 const existingSpecial=document.getElementById("customTodaySpecial");const rawSpecial=String(b.specialMessage||"");const schedule=rawSpecial.match(/\[\[BD_DAY:(every|[0-6])\]\]/),hours=rawSpecial.match(/\[\[BD_HOURS:(manual|standard|daily)\]\]/);const specialMessage=rawSpecial.replace(/\n?\[\[BD_DAY:(every|[0-6])\]\]/,"").replace(/\n?\[\[BD_HOURS:(manual|standard|daily)\]\]/,"").trim();window.bdAutoHours=hours?hours[1]:"manual";const scheduledToday=!schedule||schedule[1]==="every"||Number(schedule[1])===new Date().getDay();if(b.specialEnabled&&scheduledToday&&(b.specialTitle||specialMessage)){const card=existingSpecial||document.createElement("div");card.id="customTodaySpecial";card.className="cakePromo customTodaySpecial";card.innerHTML=`<b>${String(b.specialTitle||"Today’s Special").replace(/[<>&]/g,"")}</b><span>${specialMessage.replace(/[<>&]/g,"")}</span>`;if(!existingSpecial)document.querySelector(".deliveryNotice")?.insertAdjacentElement("afterend",card);}else existingSpecial?.remove();
 document.title=name+" | Order Ahead";
 if(typeof refreshOrderingStatus==="function")refreshOrderingStatus();
}

const canFlavors=["Mountain Dew","Pepsi","Diet Pepsi"];
const canNames=canFlavors.map(flavor=>flavor+" (12 oz can)");
const isCanListing=name=>/^(canned drinks?|canned soda|can soda|12 oz can)$/i.test(name)||/\(12 oz can\)$/i.test(name);
const defaultMenu=[["Hot Dawgs","Carolina Classic","Anna's Homemade Slaw, mustard, chili & onions",3.28],["Hot Dawgs","Sauerkraut & Mustard Dawg","Sauerkraut & yellow mustard",3.28],["Hot Dawgs","Chili & Cheez Dawg","Chili & cheese",3.28],["Hot Dawgs","Chili, Onion & Mustard Dawg","Chili, fresh onions & yellow mustard",3.28],["Hot Dawgs","Sweet Relish & Mustard Dawg","Sweet relish & yellow mustard",3.28],["Hot Dawgs","Loaded Dawg","Choose 6–8 toppings",4.25],["Hot Dawg Combos","Carolina Classic Combo","Includes chips and a canned drink",6.56],["Hot Dawg Combos","Sauerkraut & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["Hot Dawg Combos","Chili & Cheez Dawg Combo","Includes chips and a canned drink",6.56],["Hot Dawg Combos","Chili, Onion & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["Hot Dawg Combos","Sweet Relish & Mustard Dawg Combo","Includes chips and a canned drink",6.56],["Drinks & Sides","Mountain Dew (12 oz can)","Ice cold",1.5],["Drinks & Sides","Pepsi (12 oz can)","Ice cold",1.5],["Drinks & Sides","Diet Pepsi (12 oz can)","Ice cold",1.5],["Drinks & Sides","Wild Cherry Pepsi (bottle)","Ice cold",2],["Drinks & Sides","Bottled Water","",1],["Drinks & Sides","Chips","",1.8],
["Drinks & Sides", "Sweet Tea", "Sweet tea with ice", 1.75],
["Drinks & Sides", "Small Slaw Cup", "Anna's Homemade Slaw", 3.50],
["Drinks & Sides", "Large Slaw Cup", "Anna's Homemade Slaw", 6.50]];
let menu=defaultMenu.map(item=>[...item]);

const toppings=[
"Yellow Mustard","Spicy Mustard","Chili","Cheese",
"Fresh Onions","Anna's Homemade Slaw","Sauerkraut","Sweet Relish",
"Grilled Onions"
];

let cart=JSON.parse(localStorage.getItem("bdCart")||"[]");
if(cart.length){
 const savedMenu=JSON.parse(localStorage.getItem("bdCartMenu")||"null");
 menu=savedMenu||[
["Hot Dawgs","Carolina Classic Hot Dawg","Mustard, Anna's Homemade Slaw, chili and onions",3.28],
["Hot Dawgs","Sauerkraut & Mustard Dawg","Sauerkraut and mustard",3.28],
["Hot Dawgs","Chili & Cheez Dawg","Chili and cheese",3.28],
["Hot Dawgs","Chili, Onion & Mustard Dawg","Chili, onions and mustard",3.28],
["Hot Dawgs","Sweet Relish & Mustard Dawg","Sweet relish and mustard",3.28],
["Hot Dawgs","Loaded Hot Dawg","Choose 6–8 toppings",4.25],
["Hot Dawg Combos","Carolina Classic Hot Dawg Combo","Hot Dawg, bag of chips, and drink • $7.00 total with tax",6.56],
["Hot Dawg Combos","Sauerkraut & Mustard Dawg Combo","Hot Dawg, bag of chips, and drink • $7.00 total with tax",6.56],
["Hot Dawg Combos","Chili & Cheez Dawg Combo","Hot Dawg, bag of chips, and drink • $7.00 total with tax",6.56],
["Hot Dawg Combos","Chili, Onion & Mustard Dawg Combo","Hot Dawg, bag of chips, and drink • $7.00 total with tax",6.56],
["Hot Dawg Combos","Sweet Relish & Mustard Dawg Combo","Hot Dawg, bag of chips, and drink • $7.00 total with tax",6.56],
["Drinks & Sides","Pepsi (12 oz can)","Ice cold",1.50],
["Drinks & Sides","Wild Cherry Pepsi (bottle)","Ice cold",2.00],
["Drinks & Sides","Mountain Dew (12 oz can)","Ice cold",1.50],
["Drinks & Sides","Bottled Water","",1.00],
["Drinks & Sides","Sweet Tea with Ice","Homemade sweet tea • No refills",1.75],
["Drinks & Sides","Lemonade Sweet Tea with Ice","Made with our homemade sweet tea • No refills",2.75],
["Drinks & Sides","Chips","",1.80],
["Desserts","Chocolate Cake","Homestyle chocolate cake • $5 per slice",5.00],
["Drinks & Sides","Diet Pepsi (12 oz can)","Ice cold",1.50],
];
}
let active=null;
let orderingOpen=true;
let orderingStatusKnown=false;
function restaurantLocalNow(){
 return new Date(new Date().toLocaleString("en-US",{timeZone:"America/New_York"}));
}
function isWithinAutoHours(){
 const mode=window.bdAutoHours||"manual";if(mode==="manual")return true;
 const now=restaurantLocalNow(),day=now.getDay(),minutes=now.getHours()*60+now.getMinutes(),inRange=(start,end)=>minutes>=start&&minutes<end;
 if(mode==="daily")return inRange(660,840);
 if(day>=1&&day<=3)return inRange(660,840);
 if(day===4||day===5)return inRange(660,840)||inRange(1020,1200);
 return false;
}
let prepMinutes=20;
let menuAvailability={};
let lastCustomer=JSON.parse(localStorage.getItem("bdCustomer")||"{}");
const money=n=>"$"+n.toFixed(2);
const TAX_RATE=0.0675;
const taxFor=subtotal=>Math.round(subtotal*TAX_RATE*100)/100;
const totalWithTax=subtotal=>Math.round((subtotal+taxFor(subtotal))*100)/100;
let cats=[...new Set(menu.map(x=>x[0]))];

const menuEl=document.querySelector("#menu");

let selectedCategory=null;
function renderCanChoices(){
 const choices=canNames.map((name,index)=>{
  const itemIndex=menu.findIndex(item=>item[1]===name);
  if(itemIndex<0)return "";
  const soldOut=menuAvailability[name]===false||menuAvailability["12 oz can"]===false;
  return `<button class="add" type="button" onclick="customize(${itemIndex})" ${soldOut?"disabled":""}>${canFlavors[index]}${soldOut?" · Sold Out":""}</button>`;
 }).join("");
 const item=menu.find(entry=>canNames.includes(entry[1]));
 return item?`<article class="item"><div class="foodIcon" aria-hidden="true">🥤</div><h3>12 oz Can</h3><div class="price">${money(item[3])} <small>+ tax</small></div><div class="canChoices">${choices}</div></article>`:"";
}
function render(cat=selectedCategory){
 selectedCategory=cat;
 document.querySelectorAll(".menuCategories button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.category===cat)));
 const firstCanIndex=menu.findIndex(item=>canNames.includes(item[1]));
 menuEl.innerHTML=cats.filter(c=>!cat||c===cat).map(c=>
 `<section class="category">
 <h2>${c}</h2><p class="categoryIntro">${c==="Hot Dawgs"?"Every style is available on its own. Choose your toppings before adding.":c==="Hot Dawg Combos"?"Your favorite hot dog, plus chips and a canned drink.":c==="Drinks & Sides"?"Finish your order with something cold and a bag of chips.":"A little something sweet."}</p>
 <div class="grid">${
 menu.map((x,i)=>x[0]!==c?"":canNames.includes(x[1])?(firstCanIndex===i?renderCanChoices():""):
 `<article class="item ${/carolina classic/i.test(x[1])?"favoriteItem":""} ${menuAvailability[x[1]]===false?"soldout":""}">
 ${/carolina classic/i.test(x[1])?`<span class="itemBadge">CUSTOMER FAVORITE</span>`:""}
 <div class="foodIcon" aria-hidden="true">${(c==="Hot Dawgs"||c==="Hot Dawg Combos")?"🌭":c==="Smoked Sausages"?"🔥":c==="Sandwiches"?"🥪":(c==="Cakes"||c==="Desserts")?"🍰":"🥤"}</div>
 <h3>${bdMenuLabel(x[1])}</h3>
 <p class="desc">${x[2]}</p>
 <div class="price">${money(x[3])} <small>+ tax</small></div>
 ${menuAvailability[x[1]]===false?`<div class="soldoutLabel">SOLD OUT</div><button class="add" disabled>Sold Out</button>`:`<button class="add" onclick="customize(${i})">Customize & Add</button>`}
 </article>`).join("")
 }</div></section>`).join("");
}


function returnToAdmin(){
 sessionStorage.removeItem("bdReturnToAdmin");
 location.href="admin.html";
}
function showStaffReturnIfLocked(){
 const params=new URLSearchParams(location.search);
 const locked=params.get("admin_locked")==="1" || sessionStorage.getItem("bdReturnToAdmin")==="1";
 const box=document.querySelector("#staffReturn");
 if(box) box.classList.toggle("hidden",!locked);
}

function goMenu(){
 if(orderingStatusKnown&&!orderingOpen) return showOrderingPaused();
 render(null);
 menuEl.scrollIntoView({behavior:"smooth"});
}

function showCat(c){
 render(c);
 menuEl.scrollIntoView();
}

function orderCarolinaClassic(){
 const i=menu.findIndex(item=>item[0]==="Hot Dawgs"&&/carolina classic/i.test(String(item[1]||"")));
 if(i<0){showCat("Hot Dawgs");return;}
 if(menuAvailability[menu[i][1]]===false)return alert("Sorry, the Carolina Classic is sold out right now.");
 if(orderingStatusKnown&&!orderingOpen)return showOrderingPaused();
 const price=Number(menu[i][3]);
 modalBody.innerHTML=`<h2>Quick Order: Carolina Classic</h2>
 <p>Anna's Homemade Slaw, yellow mustard, fresh onions & chili — all included.</p>
 <p><b>${money(price)} each + tax</b></p>
 <label class="label" for="classicQuickQty">How many Carolina Classics?</label>
 <input id="classicQuickQty" class="field" type="number" min="1" max="20" value="1" inputmode="numeric" oninput="updateClassicQuickTotal()">
 <div class="total">Total including tax <b id="classicQuickTotal">${money(totalWithTax(price))}</b></div>
 <button class="checkout" onclick="addClassicQuickOrder()">ADD TO ORDER & CHECK OUT</button>
 <button class="checkout" onclick="customize(${i})">CUSTOMIZE TOPPINGS</button>`;
 openModal();
}

function updateClassicQuickTotal(){
 const i=menu.findIndex(item=>item[0]==="Hot Dawgs"&&/carolina classic/i.test(String(item[1]||"")));
 if(i<0)return;
 const qty=Math.min(20,Math.max(1,Math.floor(Number(document.getElementById("classicQuickQty")?.value)||1)));
 document.getElementById("classicQuickTotal").textContent=money(totalWithTax(qty*Number(menu[i][3])));
}

function addClassicQuickOrder(){
 const i=menu.findIndex(item=>item[0]==="Hot Dawgs"&&/carolina classic/i.test(String(item[1]||"")));
 if(i<0)return alert("Carolina Classic is unavailable.");
 if(menuAvailability[menu[i][1]]===false)return alert("Carolina Classic is sold out.");
 if(orderingStatusKnown&&!orderingOpen)return showOrderingPaused();
 const raw=Number(document.getElementById("classicQuickQty")?.value);
 if(!Number.isInteger(raw)||raw<1||raw>20)return alert("Choose between 1 and 20 hot dogs.");
 for(let n=0;n<raw;n++)cart.push({i,tops:["Yellow Mustard","Chili","Fresh Onions","Anna's Homemade Slaw"],notes:"",extra:0});
 save();
 openCart();
}

function startBuildYourDawg(){
 const loadedIndex=menu.findIndex(item=>/^loaded (?:hot )?dawg$/i.test(item[1]));
 if(loadedIndex<0){goMenu();return;}
 customize(loadedIndex);
}

function includedToppings(name){
 const style=String(name||'').toLowerCase();
 if(/carolina classic/.test(style))return ["Yellow Mustard","Chili","Fresh Onions","Anna's Homemade Slaw"];
 if(/sauerkraut.*mustard/.test(style))return ["Sauerkraut","Yellow Mustard"];
 if(/chili.*cheez|chili.*cheese/.test(style))return ["Chili","Cheese"];
 if(/chili.*onion.*mustard/.test(style))return ["Chili","Fresh Onions","Yellow Mustard"];
 if(/relish.*mustard/.test(style))return ["Sweet Relish","Yellow Mustard"];
 return [];
}

function customize(i){
 if(menuAvailability[menu[i][1]]===false||(canNames.includes(menu[i][1])&&menuAvailability["12 oz can"]===false)) return alert("Sorry, that item is sold out right now.");
 if(orderingStatusKnown&&!orderingOpen) return showOrderingPaused();
 active=i;
 let x=menu[i];
 let food=x[0]==="Hot Dawgs"||x[0]==="Hot Dawg Combos"||x[0]==="Smoked Sausages";
 let isCarolinaClassic=/carolina classic/i.test(String(x[1]||""));
 let defaultToppings=includedToppings(x[1]);
 let ques=x[1].includes("Quesadilla");

 modalBody.innerHTML=
 `<h2>${bdMenuLabel(x[1])}</h2>
 <div class="bigprice">${money(x[3])} <small>+ tax</small></div>
 <p>${x[2]}</p>
 ${food?`<h3>Make it your way</h3><p class="toppingHelp">Checked toppings are included. Tap to add or remove.</p><p id="toppingSelection" class="toppingSelection" aria-live="polite"></p>
 <div class="checks">${
 toppings.map(t=>`<label><input type="checkbox" onchange="updateToppingSelection()" value="${t}" ${defaultToppings.includes(t)?"checked":""}> ${t}</label>`).join("")
 }</div>`:""}
 ${ques?'<label><input id="chiliAdd" type="checkbox"> Add chili +$0.50</label>':""}
 <label class="label">Special instructions</label>
 <textarea id="itemNotes" class="field" placeholder="Example: no onions, extra mustard"></textarea>
 <label class="label">Quantity</label>
 <input id="qty" class="field" type="number" min="1" max="20" value="1">
 <button class="checkout" onclick="addCustomized()">Add to Order</button>`;

 updateToppingSelection();
 openModal();
}

function updateToppingSelection(){
 const target=document.getElementById("toppingSelection");
 if(target)target.textContent="Selected: "+([...document.querySelectorAll(".checks input:checked")].map(input=>input.value).join(", ")||"Plain — no toppings");
}

function addCustomized(){
 const q=Number(document.getElementById("qty").value);
 if(!Number.isInteger(q)||q<1||q>20)return alert("Choose between 1 and 20 items.");
 let tops=[...document.querySelectorAll(".checks input:checked")].map(x=>x.value);
 let notes=itemNotes.value;
 let extra=document.querySelector("#chiliAdd")?.checked?.5:0;
 let isLoaded=/^loaded (?:hot )?dawg$/i.test(menu[active]?.[1]);
 if(isLoaded&&(tops.length<6||tops.length>8)){
  alert("Choose 6 to 8 toppings for the Loaded Hot Dawg.");
  return;
 }

 for(let n=0;n<q;n++){
  cart.push({i:active,tops,notes,extra});
 }

 save();
 closeModal();
}

function save(){
 localStorage.setItem("bdCart",JSON.stringify(cart));
 if(cart.length)localStorage.setItem("bdCartMenu",JSON.stringify(menu));
 else localStorage.removeItem("bdCartMenu");
 update();
}

function update(){
 cartCount.textContent=cart.length;
 document.getElementById("cartBar").classList.toggle("emptyCart",!cart.length);
 const subtotal=cart.reduce((s,x)=>s+menu[x.i][3]+(x.extra||0),0);
 cartTotal.textContent=totalWithTax(subtotal).toFixed(2);
}

function pickupOptions(){
 const now=new Date();
 now.setMinutes(now.getMinutes()+prepMinutes);
 const rounded=Math.ceil(now.getMinutes()/15)*15; now.setMinutes(rounded,0,0);
 let out=`<option value="">Choose a pickup time</option>`;
 for(let i=0;i<16;i++){
  const d=new Date(now.getTime()+i*15*60000);
  const value=d.toTimeString().slice(0,5);
  const label=d.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
  out+=`<option value="${value}">${label}</option>`;
 }
 return out;
}

function showOrderingPaused(){
 modalBody.innerHTML=`<h2>Online Ordering Is Paused</h2><p>Baker’s Dawgs is not accepting online pickup orders right now. Please check back soon.</p><button class="checkout" onclick="closeModal()">OK</button>`;
 openModal();
}

async function refreshMenuAvailability(){
 try{
  const rows=await bdGetMenuAvailability();
  menuAvailability=Object.fromEntries((rows||[]).map(r=>[r.item_name,r.available!==false]));
  if(menuAvailability["12 oz can"]===undefined)menuAvailability["12 oz can"]=menuAvailability["Canned Drinks"];
  render();
 }catch(e){}
}
function canonicalCategory(category){
 const raw=String(category||"").trim().toLowerCase();
 if(raw==="drinks and sides"||raw==="drinks & sides"||raw==="drinks/sides") return "Drinks & Sides";
 return String(category||"").trim();
}
async function loadEditableMenu(){
 try{
  if(window.bdCustomerOrderSubmitting||active!==null)return;
  const rows=await bdGetMenuItems();
  if(window.bdCustomerOrderSubmitting||active!==null)return;
  const latestMenu=rows.filter(item=>canonicalCategory(item.category)!=="Archived")
   .sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))
   .flatMap(item=>{
    const category=canonicalCategory(item.category);
    const price=Number(item.price);
    if(category==="Drinks & Sides"&&isCanListing(item.item_name)){
     return /^12 oz can$/i.test(item.item_name)?canNames.map(name=>[category,name,"Ice cold",price]):[];
    }
    return [[category,item.item_name,item.description||"",price]];
   }).map(x=>{
   const included=includedToppings(x[1]);
   if(!included.length)return x;
   const description=included.join(", ")+(x[0]==="Hot Dawg Combos"?" • With chips & a canned drink":"");
   return [x[0],x[1],description,x[3]];
  });
  const rank={"Hot Dawgs":0,"Hot Dawg Combos":1,"Drinks & Sides":2,"Desserts":3};
  latestMenu.sort((a,b)=>(rank[a[0]]??9)-(rank[b[0]]??9)||Number(/carolina classic/i.test(b[1]))-Number(/carolina classic/i.test(a[1])));
  if(cart.length){
   // Saved cart lines point at menu indexes, so add new choices without moving existing rows.
   const existingNames=new Set(menu.map(item=>item[1]));
   menu.push(...latestMenu.filter(item=>!existingNames.has(item[1])));
   localStorage.setItem("bdCartMenu",JSON.stringify(menu));
  }else menu=latestMenu;
  cats=[...new Set(menu.map(x=>x[0]))];
  menuAvailability=Object.fromEntries(rows.filter(x=>canonicalCategory(x.category)!=="Archived").map(x=>[x.item_name,x.available!==false]));
  if(Object.hasOwn(menuAvailability,"Carolina Classic"))menuAvailability["Carolina Classic Hot Dawg"]=menuAvailability["Carolina Classic"];
  render();update();
 }catch(e){}
}

async function refreshOrderingStatus(){
 try{
  const settings=await bdGetRestaurantSettings();
  // The staff open/pause switch is authoritative, including outside scheduled hours.
  orderingOpen=settings?.ordering_open!==false;
  prepMinutes=Number(settings?.prep_minutes)||20;
  orderingStatusKnown=true;
  document.body.classList.toggle("ordering-paused",!orderingOpen);
  const hero=document.querySelector(".hero");
  if(hero){ hero.textContent=orderingOpen?"ORDER NOW":"ONLINE ORDERING PAUSED"; hero.disabled=!orderingOpen; }
  const status=document.getElementById("pickupStatus");
  if(status){status.textContent=orderingOpen?"Accepting pickup orders · Allow about "+prepMinutes+" minutes":"Online ordering paused";status.dataset.open=String(orderingOpen);}
  const hours=document.getElementById("businessHours");
  if(hours){const mode=window.bdAutoHours||"manual";if(mode==="standard")hours.textContent="Mon–Wed: 11 AM–2 PM · Thu–Fri: 11 AM–2 PM & 5–8 PM";else if(mode==="daily")hours.textContent="Every day: 11 AM–2 PM";}
  const banner=document.querySelector("#orderingBanner");
  if(banner){ banner.classList.toggle("hidden",orderingOpen); }
 }catch(e){
  orderingStatusKnown=false;
  const status=document.getElementById("pickupStatus");if(status){status.textContent="Pickup status unavailable · Call (828) 205-1139";delete status.dataset.open;}
 }
}

function openCart(){
 if(orderingStatusKnown&&!orderingOpen) return showOrderingPaused();
 let subtotal=cart.reduce((s,x)=>s+menu[x.i][3]+(x.extra||0),0);
 let tax=taxFor(subtotal);
 let total=totalWithTax(subtotal);

 modalBody.innerHTML=
 `<h2>Your Pickup Order</h2>
 ${cart.length?
 cart.map((x,n)=>
 `<div class="cartrow">
 <div>
 <b>${menu[x.i][1]}</b>
 <small>${
 [x.tops?.join(", "),x.extra?"Add chili":null,x.notes]
 .filter(Boolean).join(" • ")
 }</small>
 </div>
 <span>${money(menu[x.i][3]+(x.extra||0))}
 <button class="remove" onclick="removeItem(${n})">×</button>
 </span>
 </div>`).join("")
 :"<p>Your order is empty.</p>"}

 ${typeof comboOffer==="function"?comboOffer():""}
 <button type="button" class="continueShopping" onclick="closeModal();goMenu()">KEEP ADDING ITEMS</button>
 <div class="total" style="padding-bottom:4px">Subtotal <b>${money(subtotal)}</b></div>
 <div class="total" style="padding-top:4px;padding-bottom:4px">NC sales tax (6.75%) <b>${money(tax)}</b></div>
 <div class="total" style="padding-top:8px">Total <b>${money(total)}</b></div>

 <label class="label">Your name</label>
 <input id="name" class="field" autocomplete="name" value="${String(lastCustomer.name||"").replace(/"/g,"&quot;")}">

 <label class="label">Phone number</label>
 <input id="phone" class="field" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="828-555-1234" value="${String(lastCustomer.phone||"").replace(/"/g,"&quot;")}">

 <label class="label">Pickup time</label>
 <select id="time" class="field">${pickupOptions()}</select>

 <label class="label">Order notes</label>
 <textarea id="notes" class="field"></textarea>

 <div class="botCheck" style="margin:16px 0;padding:14px;border:2px solid #ddd;border-radius:10px">
  <label style="display:flex;gap:10px;align-items:center;font-weight:800">
   <input id="humanCheck" type="checkbox" style="width:22px;height:22px"> I’m a real person placing this order
  </label>
  <small style="display:block;margin-top:7px">Required before the order can be sent.</small>
 </div>
 <input id="websiteField" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-10000px;width:1px;height:1px;opacity:0">
 <button id="placeOrderBtn" class="checkout" onclick="placeOrder()">${window.BD_CONFIG?.SQUARE_CHECKOUT_ENABLED===true?"PAY BY CARD":"PLACE PICKUP ORDER"}</button>
 <p class="notice">Payment at pickup.</p>`;

 openModal();
}

function removeItem(n){
 cart.splice(n,1);
 save();
 openCart();
}

let modalReturnFocus=null;
function openModal(){
 if(!document.getElementById("customerTrackingResult")&&typeof stopCustomerTracking==="function")stopCustomerTracking();
 if(modal.classList.contains("hidden"))modalReturnFocus=document.activeElement;
 modal.classList.remove("hidden");
 document.body.classList.add("modalOpen");
 modal.querySelector(".sheet").focus();
}
function closeModal(){
 active=null;
 if(typeof stopCustomerTracking==="function")stopCustomerTracking();
 modal.classList.add("hidden");
 document.body.classList.remove("modalOpen");
 modalReturnFocus?.focus();
}
document.addEventListener("keydown",event=>{
 if(modal.classList.contains("hidden"))return;
 if(event.key==="Escape"){closeModal();return;}
 if(event.key!=="Tab")return;
 const elements=[...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,a[href]')].filter(el=>el.tabIndex>=0&&el.getAttribute("aria-hidden")!=="true");
 const first=elements[0],last=elements[elements.length-1];
 if(event.shiftKey&&(document.activeElement===first||document.activeElement===modal.querySelector(".sheet"))){event.preventDefault();last?.focus();}
 else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===modal.querySelector(".sheet"))){event.preventDefault();first?.focus();}
});

function printLastCustomerReceipt(){
 const r=JSON.parse(localStorage.getItem("bdLastCustomerReceipt")||"null");if(!r)return;
 const rows=r.items.map(i=>`<tr><td>${String(i.name).replace(/[<>&]/g,"")}</td><td>$${Number(i.price||0).toFixed(2)}</td></tr>`).join("");
 const w=window.open("","_blank");if(!w){alert("Allow pop-ups to print your receipt.");return;}
 w.document.write(`<main style="font:16px Arial;max-width:360px;margin:20px auto"><h1>Baker's Dawgs</h1><h2>Order #${r.ticket}</h2><p>Pickup: ${String(r.pickup).replace(/[<>&]/g,"")}</p><table style="width:100%">${rows}</table><hr><h2>Total: $${Number(r.total).toFixed(2)}</h2><p>Pay at pickup. Thank you!</p></main>`);w.document.close();w.focus();w.print();
}

function backdrop(e){
 if(e.target.id==="modal")closeModal();
}

async function squareCheckoutRequest(payload){
 const {SUPABASE_URL,SUPABASE_ANON_KEY}=window.BD_CONFIG;
 const response=await fetch(SUPABASE_URL+"/functions/v1/square-checkout",{
  method:"POST",
  headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},
  body:JSON.stringify(payload)
 });
 const result=await response.json();
 if(!response.ok)throw new Error(result.error||"Square checkout is unavailable.");
 return result;
}

async function confirmSquareReturn(){
 const id=new URL(location.href).searchParams.get("square_order");
 if(!id)return;
 modal.classList.remove("hidden");
 const message=document.createElement("p");
 const retry=document.createElement("button");
 retry.type="button";
 retry.className="checkout";
 retry.textContent="CHECK PAYMENT AGAIN";
 retry.onclick=confirmSquareReturn;
 modalBody.replaceChildren(message);
 message.textContent="Checking your Square payment…";
 try{
  const result=await squareCheckoutRequest({action:"confirm",id});
  if(!result.paid){
   message.textContent="Square has not confirmed payment yet. Check again before starting another checkout.";
   modalBody.append(retry);
   return;
  }
  const pending=JSON.parse(localStorage.getItem("bdPendingSquareCheckout")||"null");
  if(pending?.id===id){
   localStorage.removeItem("bdPendingSquareCheckout");
   cart=[];
   save();
   update();
  }
  const url=new URL(location.href);
  url.searchParams.delete("square_order");
  history.replaceState(null,"",url);
  message.textContent="Paid through Square. Your pickup order number is "+id.replace(/\D/g,"").slice(-4).padStart(4,"0")+".";
 }catch{
  message.textContent="Payment verification is temporarily unavailable. Check again before starting another checkout.";
  modalBody.append(retry);
 }
}

async function placeOrder(){
 // Lock immediately, before network checks, so rapid taps cannot create duplicate tickets.
 if(window.bdCustomerOrderSubmitting)return;
 window.bdCustomerOrderSubmitting=true;
 const submitBtn=document.querySelector('#placeOrderBtn');
 if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='SENDING ORDER…';}
 try{
 const customerName=document.querySelector("#name")?.value.trim()||"";
 const customerPhone=document.querySelector("#phone")?.value.trim()||"";
 if(customerName||customerPhone){ lastCustomer={name:customerName,phone:customerPhone}; localStorage.setItem("bdCustomer",JSON.stringify(lastCustomer)); }
 try{
  const settings=await bdGetRestaurantSettings();
  // The staff open/pause switch is authoritative, including outside scheduled hours.
  orderingOpen=settings?.ordering_open!==false;
  orderingStatusKnown=true;
  if(!orderingOpen) return showOrderingPaused();
 }catch(e){
  return alert("We could not confirm that online ordering is open. Please try again.");
 }
 if(!cart.length)return alert("Add something first.");
 try{
  const rows=await bdGetMenuAvailability();
  const liveAvailability=Object.fromEntries((rows||[]).map(r=>[r.item_name,r.available!==false]));
  const soldOutInCart=cart.find(x=>{
   const name=menu[x.i][1];
   return liveAvailability[name]===false||(canNames.includes(name)&&liveAvailability["12 oz can"]===false);
  });
  if(soldOutInCart) return alert(`${menu[soldOutInCart.i][1]} is now sold out. Please remove it from your order.`);
 }catch(e){
  return alert("We could not confirm menu availability. Please try again.");
 }

 const nameEl=document.querySelector("#name");
 const phoneEl=document.querySelector("#phone");
 const timeEl=document.querySelector("#time");
 const notesEl=document.querySelector("#notes");
 const humanEl=document.querySelector("#humanCheck");
 const honeypot=document.querySelector("#websiteField");
 if(honeypot?.value) return alert("Order verification failed. Please refresh and try again.");
 if(!nameEl?.value.trim()||!phoneEl?.value.trim()||!timeEl?.value)
  return alert("Enter your name, phone number and pickup time.");
 const digits=phoneEl.value.replace(/\D/g,"");
 if(digits.length<10) return alert("Enter a valid phone number with area code.");
 if(!humanEl?.checked) return alert("Please confirm that you’re a real person before placing the order.");

 let subtotal=cart.reduce((s,x)=>s+menu[x.i][3]+(x.extra||0),0);
 let tax=taxFor(subtotal);
 let total=totalWithTax(subtotal);
 const orderId=bdNewUuid();
 let order={
  id:orderId,
  customer_name:nameEl.value.trim(),
  phone:phoneEl.value.trim(),
  pickup_time:timeEl.value,
  notes:notesEl?.value.trim()||"",
  items:cart.map(x=>({
   name:menu[x.i][1],
   options:[
    x.tops?.join(", "),
    x.extra?"Add chili":null
   ].filter(Boolean).join(" • "),
   notes:x.notes||"",
   price:menu[x.i][3]+(x.extra||0)
  })),
  total,
  status:"New"
 };

 try{
 if(window.BD_CONFIG?.SQUARE_CHECKOUT_ENABLED===true){
  const pending=JSON.parse(localStorage.getItem("bdPendingSquareCheckout")||"null");
  const signature=JSON.stringify({...order,id:null});
  const checkoutId=pending?.signature===signature ? pending.id : orderId;
  localStorage.setItem("bdPendingSquareCheckout",JSON.stringify({id:checkoutId,signature}));
  const checkoutOrder={...order,items:order.items.map((line,index)=>({...line,addChili:Boolean(cart[index].extra)}))};
  const result=await squareCheckoutRequest({action:"start",id:checkoutId,order:checkoutOrder,expectedTotalCents:Math.round(total*100)});
  location.assign(result.checkoutUrl);
  return;
 }
 let saved=await bdCreateOrder(order);
 const customerTicket=String(saved?.id||orderId).replace(/\D/g,"").slice(-4).padStart(4,"0");
  localStorage.setItem("bdLastCustomerReceipt",JSON.stringify({phone:phoneEl.value.trim(),ticket:customerTicket,pickup:timeEl.value,total,items:order.items,repeatItems:cart.map(x=>({name:menu[x.i][1],category:menu[x.i][0],tops:x.tops||[],notes:x.notes||"",extra:x.extra||0}))}));
  cart=[];
  save();

  modalBody.innerHTML=
  `<div class="orderSuccess"><div class="successCheck">✓</div><h2>Order Received!</h2>
  <p class="successLead">Your order is in the kitchen. It will be ready around your pickup time.</p><p><b>PAY AT PICKUP</b><br>No online payment was taken. Please pay at the restaurant when you pick up your order.</p>
  <div class="orderNumber">ORDER #${customerTicket}</div></div>
  <p><b>Pickup:</b> ${timeEl.value}<br><b>Subtotal:</b> ${money(subtotal)}<br><b>NC sales tax (6.75%):</b> ${money(tax)}<br><b>Total:</b> ${money(total)}</p>
  <button class="checkout" onclick="showOrderProgress()">TRACK MY ORDER</button><button class="checkout" onclick="printLastCustomerReceipt()">PRINT RECEIPT</button><button class="checkout" onclick="closeModal()">DONE</button>`;
 }catch(e){
  if(submitBtn){ submitBtn.disabled=false; submitBtn.textContent=window.BD_CONFIG?.SQUARE_CHECKOUT_ENABLED===true?"PAY BY CARD":"PLACE PICKUP ORDER"; }
  console.error("Baker's Dawgs customer order insert failed:", e);
  let detail=String(e?.message||"Unknown database error");
  try{
   const parsed=JSON.parse(detail);
   detail=[parsed.code?("Code: "+parsed.code):"",parsed.message||"",parsed.details||"",parsed.hint||"",e?.status?("HTTP "+e.status):""].filter(Boolean).join("\\n");
  }catch(_){
   if(e?.status) detail += "\\nHTTP "+e.status;
  }
  alert("ORDER ERROR\\n\\n"+detail);
 }
 }finally{
  window.bdCustomerOrderSubmitting=false;
  if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=window.BD_CONFIG?.SQUARE_CHECKOUT_ENABLED===true?"PAY BY CARD":"PLACE PICKUP ORDER";}
 }
}

applyBusinessBranding();
render();
update();
showStaffReturnIfLocked();
refreshOrderingStatus();
refreshMenuAvailability();
loadEditableMenu();
setInterval(refreshOrderingStatus,5000);
window.addEventListener("focus",refreshOrderingStatus);
window.addEventListener("online",refreshOrderingStatus);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshOrderingStatus();});
setInterval(refreshMenuAvailability,30000);
setInterval(loadEditableMenu,30000);

if(window.BD_CONFIG?.SQUARE_CHECKOUT_ENABLED===true)confirmSquareReturn();
