const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const {webcrypto}=require('node:crypto');
function harness({savedSession=false}={}){
 const dom=new JSDOM(fs.readFileSync('admin.html','utf8'),{url:'https://bakersdawgs.com/admin.html',runScripts:'outside-only'});
 const w=dom.window,orders=[],dialogs=[],requests=[];
 Object.defineProperty(w,'crypto',{value:webcrypto});w.TextEncoder=TextEncoder;w.AbortController=AbortController;
 w.alert=x=>dialogs.push(x);w.confirm=()=>true;w.prompt=()=>null;
 w.fetch=async(url,options={})=>{
  const method=options.method||'GET';requests.push({url,method,body:options.body});
  let value=[];const u=new URL(url,'https://bakersdawgs.com');
  if(u.pathname.includes('/orders')){
   const id=u.searchParams.get('id')?.slice(3);
   if(method==='POST') {const row=JSON.parse(options.body);if(orders.some(o=>o.id===row.id))return new Response('{}',{status:409});orders.push({...row,created_at:new Date().toISOString()});return new Response(null,{status:201});}
   if(method==='PATCH'){const row=orders.find(o=>o.id===id);if(row)Object.assign(row,JSON.parse(options.body));value=row?[row]:[];}
   else if(method==='DELETE'){const i=orders.findIndex(o=>o.id===id);if(i>=0)orders.splice(i,1);return new Response(null,{status:204});}
   else value=id?orders.filter(o=>o.id===id):orders;
  }else if(u.pathname.includes('/rpc/bd_loyalty_status'))value={progress:0,rewards:0};
  else if(u.pathname.includes('/auth/v1/user'))value={id:'e915fbd7-f087-471a-8a22-1c544ab6a263'};
  else if(u.pathname.includes('restaurant_settings'))value=[{id:1,ordering_open:true,prep_minutes:20}];
  return new Response(JSON.stringify(value),{status:200});
 };
 if(savedSession)w.localStorage.setItem('bdRefreshToken','test-refresh');
 w.eval(['config.js','db.js','daily-closeout.js','admin.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+`\nwindow.auditState={get cart(){return windowSaleCart},get draft(){return windowSaleDraft},get saving(){return windowSaleSaving},setMenu(items){editableMenuItems=items},setDiscount(v){windowSaleDiscount=v},approve(){managerApprovalUntil=Date.now()+60000},unlock(){showBoard()}};`);
 w.localStorage.setItem('bdAccessToken','test-access');w.setupAdminViews();w.setAdminView('window');
 w.auditState.setMenu([{id:'dog',item_name:'Hot Dawg',price:3.28,category:'Hot Dogs',available:true},{id:'sold',item_name:'Sold Out',price:4,available:false}]);w.renderWindowOrder();
 return {dom,w,orders,dialogs,requests};
}
function cleanup(t,h){t.after(()=>h.dom.window.close());}
test('cash sale saves once, shows confirmation and resets customer/payment',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;w.addWindowSaleItem('dog');w.document.querySelector('#windowCustomerName').value='Anna';w.document.querySelector('#windowCustomerPhone').value='8285551234';w.document.querySelector('#windowPayment').value='Cash';
 await Promise.all([w.submitWindowSale(true),w.submitWindowSale(true)]);
 assert.equal(orders.length,1);assert.equal(orders[0].total,3.50);assert.equal(orders[0].status,'Completed');assert.equal(w.auditState.cart.length,0);
 assert.match(w.document.querySelector('.windowSaleConfirmation').textContent,/Sale completed/);assert.equal(w.document.querySelector('#windowCustomerName').value,'');assert.equal(w.document.querySelector('#windowPayment').value,'');assert.equal(w.bdDailySummary().completedCount,1);
});
test('missing payment blocks completion; clear cancellation keeps items',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;w.addWindowSaleItem('dog');await w.submitWindowSale(true);assert.equal(orders.length,0);assert.equal(w.auditState.cart.length,1);
 w.confirm=()=>false;w.clearWindowSale();assert.equal(w.auditState.cart.length,1);w.confirm=()=>true;w.clearWindowSale();assert.equal(w.auditState.cart.length,0);
});
test('failed save keeps the order; retry reuses its UUID',async t=>{
 const h=harness();cleanup(t,h);const {w}=h;w.addWindowSaleItem('dog');w.document.querySelector('#windowPayment').value='Cash';const ids=[];let fail=true;
 w.bdCreateStaffOrder=async order=>{ids.push(order.id);if(fail)throw new Error('offline');};
 await w.submitWindowSale(true);assert.equal(w.auditState.cart.length,1);assert.equal(w.document.querySelector('#windowPayment').value,'Cash');assert.equal(w.auditState.saving,false);
 fail=false;await w.submitWindowSale(true);assert.equal(ids[0],ids[1]);assert.equal(w.auditState.cart.length,0);
});
test('lost insert response reconciles the existing sale, including JSONB key order',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;const base=w.fetch;let lose=true;
 w.fetch=async(url,opts={})=>{const result=await base(url,opts);if(opts.method==='POST'&&String(url).includes('/orders')&&lose){lose=false;orders[0].items=orders[0].items.map(i=>({notes:i.notes,quantity:i.quantity,price:i.price,name:i.name,options:i.options}));throw new TypeError('Network response lost');}return result;};
 w.addWindowSaleItem('dog');w.document.querySelector('#windowPayment').value='Cash';await w.submitWindowSale(true);assert.equal(orders.length,1);assert.equal(w.auditState.cart.length,0);
});
test('kitchen ticket progresses through ready and completed; voided is not open',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;w.addWindowSaleItem('dog');await w.submitWindowSale(false);assert.equal(orders[0].status,'New');
 const id=orders[0].id;for(const status of ['Accepted','Cooking','Ready'])await w.changeStatus(id,status);assert.equal(w.nextStatus('Ready'),'Completed');
 await w.changeStatus(id,'Completed');assert.equal(orders[0].status,'Ready');await w.setOrderPayment(id,'Cash');await w.changeStatus(id,'Completed');assert.equal(orders[0].status,'Completed');
 await w.changeStatus(id,'New');w.auditState.approve();w.prompt=()=> 'Duplicate ticket';await w.voidOrder(id);assert.equal(orders[0].status,'Voided');assert.equal(w.document.querySelector('#openCount').textContent,'0');assert.equal(w.bdDailySummary().completedCount,0);
});
test('delete requires approval and verifies removal',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;w.addWindowSaleItem('dog');await w.submitWindowSale(false);const id=orders[0].id;
 await w.deleteOrder(id);assert.equal(orders.length,1);w.auditState.approve();await w.deleteOrder(id);assert.equal(orders.length,0);assert.ok(h.dialogs.includes('Order deleted.'));
});
test('discount, quantities, sold-out item and loyalty controls',async t=>{
 const h=harness();cleanup(t,h);const {w}=h;w.addWindowSaleItem('sold');assert.equal(w.auditState.cart.length,0);w.addWindowSaleItem('dog');w.changeWindowSaleQuantity(0,1);assert.equal(w.auditState.cart[0].quantity,2);
 w.auditState.approve();const answers=['1.00','Manager comp'];w.prompt=()=>answers.shift();await w.applyWindowDiscount();assert.equal(w.windowSubtotal(),5.56);w.document.querySelector('#windowPayment').value='Cash';await w.submitWindowSale(true);assert.equal(h.orders[0].total,5.94);
 w.checkWindowLoyalty();w.document.querySelector('#loyaltyPhone').value='8285551234';await w.document.querySelector('#checkLoyaltyButton').onclick();assert.match(w.document.querySelector('#loyaltyResultBox').textContent,/0 of 5 paid hot dogs/);
});
test('a reward can be added once and saved as a zero-dollar completed sale',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;
 w.auditState.setMenu([{id:'classic',item_name:'Carolina Classic Hot Dawg',price:3.28,category:'Hot Dawgs',available:true}]);
 w.bdGetLoyaltyStatus=async phone=>{assert.equal(phone,'8285551234');return {progress:0,rewards:1};};
 w.checkWindowLoyalty();w.document.querySelector('#loyaltyPhone').value='+1 (828) 555-1234';
 await w.document.querySelector('#checkLoyaltyButton').onclick();
 assert.match(w.document.querySelector('#windowLoyaltyStatus').textContent,/FREE HOT DOG AVAILABLE/);
 w.document.querySelector('#windowLoyaltyStatus button').click();
 w.changeWindowSaleQuantity(0,1);
 assert.equal(w.auditState.cart[0].quantity,1);
 await w.submitWindowSale(false);
 assert.equal(orders.length,0);
 w.bdGetLoyaltyStatus=async()=>({progress:0,rewards:0});
 await w.submitWindowSale(true);
 assert.equal(orders.length,1);
 assert.equal(orders[0].status,'Completed');
 assert.equal(orders[0].total,0);
 assert.equal(orders[0].items[0].options,'Carolina Classic Hot Dawg');
});
test('native exports and receipts use Android save and print',t=>{
 const h=harness();cleanup(t,h);const calls=[];h.w.BakersDawgsAndroid={saveText:(...args)=>calls.push(['save',...args]),printText:(...args)=>calls.push(['print',...args])};h.w.downloadDailyReport();h.w.printDailyReport();h.w.downloadSystemBackup();assert.deepEqual(calls.map(x=>x[0]),['save','print','save']);assert.match(calls[0][1],/Closeout_.*\.txt/);
});
test('repeat ticket replaces old customer details; password requirements enforced',t=>{
 const h=harness();cleanup(t,h);const {w}=h;w.document.querySelector('#windowCustomerName').value='Old customer';w.bdCurrentOrders=[{id:'1234',customer_name:'New customer',phone:'8285551234',items:[{name:'Hot Dawg',price:3.28,quantity:1}]}];w.repeatOrderAtWindow('1234');assert.equal(w.document.querySelector('#windowCustomerName').value,'New customer');assert.equal(w.strongPassword('short'),false);assert.equal(w.strongPassword('LongPassword123!'),true);
});
test('birthday reward requires ID confirmation and stays tied to the customer phone',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;
 w.auditState.setMenu([
  {id:'classic',item_name:'Carolina Classic Hot Dawg',price:3.28,category:'Hot Dawgs',available:true},
  {id:'loaded',item_name:'Loaded Hot Dawg',price:4,category:'Hot Dawgs',available:true}
 ]);
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
 w.addBirthdayReward();
 const form=w.document.querySelector('.birthdayRewardDialog form');
 assert.match(form.textContent,/Check a valid ID/);
 assert.deepEqual(Array.from(form.elements.style.options,option=>option.value),['Carolina Classic Hot Dawg']);
 form.elements.phone.value='828';
 form.requestSubmit();
 assert.equal(w.auditState.cart.length,0);
 form.elements.phone.value='(828) 555-1234';
 form.requestSubmit();
 assert.equal(w.auditState.cart[0].name,'Free Hot Dawg (Birthday)');
 assert.equal(w.auditState.cart[0].price,0);
 assert.equal(w.document.querySelector('button[onclick="addBirthdayReward()"]').disabled,true);
 w.changeWindowSaleQuantity(0,1);
 assert.equal(w.auditState.cart[0].quantity,1);
 await w.submitWindowSale(false);
 assert.equal(orders.length,0);
 w.document.querySelector('#windowCustomerPhone').value='8285559999';
 await w.submitWindowSale(true);
 assert.equal(orders.length,0);
 w.document.querySelector('#windowCustomerPhone').value='+1 828-555-1234';
 await w.submitWindowSale(true);
 assert.equal(orders.length,1);
 assert.equal(orders[0].total,0);
 assert.equal(orders[0].payment_method,null);
 assert.equal(orders[0].status,'Completed');
 assert.equal(orders[0].items[0].options,'Carolina Classic Hot Dawg');
});

test('new orders alert on initial load, acknowledgement reads all tickets, acceptance reads automatically',async t=>{
 const h=harness();cleanup(t,h);const {w}=h;const spoken=[];w.BakersDawgsAndroid={speak:text=>spoken.push(text)};
 h.orders.push({id:'order-1234',customer_name:'Anna',status:'New',created_at:new Date().toISOString(),items:[{name:'Carolina Classic',quantity:2,options:'Slaw, mustard, chili, onions',notes:'Extra slaw'}],total:7},{id:'order-5678',customer_name:'John',status:'New',created_at:new Date().toISOString(),items:[{name:'Hot Dawg'}],total:3.5});
 await w.loadOrders();assert.equal(w.document.querySelector('#newOrderBanner').hidden,false);w.bdAcknowledgeNewOrders();assert.equal(w.document.querySelector('#newOrderBanner').hidden,true);assert.match(spoken[0],/Anna/);assert.match(spoken[0],/John/);assert.match(spoken[0],/Quantity 2/);assert.match(spoken[0],/Extra slaw/);
 await w.changeStatus('order-1234','Accepted');assert.equal(spoken.length,2);assert.match(spoken[1],/Slaw, mustard, chili, onions/);
 assert.equal(w.document.querySelector('#annaSlawDrawer'),null);
});

test('window hot dog builder sends separate plain and customized dogs to the kitchen',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;
 w.auditState.setMenu([{id:'classic',item_name:'Carolina Classic',price:3.28,category:'Hot Dawgs',available:true}]);
 w.renderWindowOrder();
 const scrolledTo=[];
 w.HTMLElement.prototype.scrollIntoView=function(){scrolledTo.push(this.id);};
 const buttons=()=>Array.from(w.document.querySelectorAll('#windowHotDogBuilder [data-window-topping]'));
 assert.equal(buttons().length,13);
 for(const topping of ["Ketchup","Mayonnaise","Hot Sauce"])assert.ok(buttons().some(button=>button.dataset.windowTopping===topping));
 buttons()[0].click();
 assert.equal(buttons()[0].getAttribute('aria-pressed'),'true');
 assert.deepEqual(scrolledTo,['addWindowHotDog']);
 w.renderWindowOrder();
 assert.equal(buttons()[0].getAttribute('aria-pressed'),'true');
 buttons()[0].click();
 assert.equal(buttons()[0].getAttribute('aria-pressed'),'false');
 const scrollCount=scrolledTo.length;
 for(const button of buttons().slice(0,5))button.click();
 assert.equal(scrolledTo.length,scrollCount+1);
 assert.match(w.document.querySelector('#addWindowHotDog').textContent,/4\.25/);
 buttons()[4].click();
 assert.match(w.document.querySelector('#addWindowHotDog').textContent,/3\.28/);
 for(const button of buttons().slice(0,4))button.click();
 const addDog=toppings=>{
  for(const button of buttons())if(toppings.includes(button.dataset.windowTopping))button.click();
  w.document.querySelector('#addWindowHotDog').click();
  assert.ok(buttons().every(button=>button.getAttribute('aria-pressed')==='false'));
 };
 addDog([]);
 addDog(['Chili',"Anna's Homemade Slaw","Ketchup","Mayonnaise","Hot Sauce"]);
 addDog(['Chili',"Anna's Homemade Slaw","Ketchup","Mayonnaise","Hot Sauce"]);
 w.addWindowSaleItem('classic');
 assert.deepEqual(Array.from(w.auditState.cart,line=>line.quantity),[1,2,1]);
 await w.submitWindowSale(false);
 assert.equal(orders[0].total,16.08);
 assert.deepEqual(orders[0].items.map(line=>line.price),[3.28,4.25,3.28]);
 assert.deepEqual(orders[0].items.map(line=>[line.name,line.quantity,line.options]),[
  ['Carolina Classic',1,'Build a Hot Dog: Plain (no toppings)'],
  ['Carolina Classic',2,"Build a Hot Dog: Chili, Anna's Homemade Slaw, Ketchup, Mayonnaise, Hot Sauce"],
  ['Carolina Classic',1,'']
 ]);
 w.setAdminView("kitchen");
 const tickets=w.document.querySelector('#kitchenDisplay').textContent;
 assert.match(tickets,/Build a Hot Dog.*Plain \(no toppings\)/);
 assert.match(tickets,/2 × Build a Hot Dog.*Chili, Anna's Homemade Slaw, Ketchup, Mayonnaise, Hot Sauce/);
 w.repeatOrderAtWindow(orders[0].id);
 assert.equal(w.auditState.cart[1].price,4.25);
 assert.equal(w.auditState.cart[1].options,"Build a Hot Dog: Chili, Anna's Homemade Slaw, Ketchup, Mayonnaise, Hot Sauce");
});

test('regular Window Sale phone shows rewards and confirms points after payment',async t=>{
 const h=harness();cleanup(t,h);const {w,orders}=h;
 w.auditState.setMenu([{id:'classic',item_name:'Carolina Classic',price:3.28,category:'Hot Dawgs',available:true}]);
 w.renderWindowOrder();
 w.bdGetLoyaltyStatus=async phone=>{
  assert.equal(phone,'8285551234');
  return orders.length?{progress:1,rewards:0}:{progress:0,rewards:1};
 };
 const phone=w.document.querySelector('#windowCustomerPhone');
 phone.value='+1 (828) 555-1234';
 phone.dispatchEvent(new w.Event('input'));
 assert.match(w.document.querySelector('#windowLoyaltyStatus').textContent,/Checking rewards/);
 await new Promise(resolve=>setTimeout(resolve,400));
 const panel=w.document.querySelector('#windowLoyaltyStatus');
 assert.match(panel.textContent,/FREE HOT DOG AVAILABLE/);
 panel.querySelector('button').click();
 w.addWindowSaleItem('classic');
 w.document.querySelector('#windowPayment').value='Cash';
 await w.submitWindowSale(true);
 assert.equal(orders[0].phone,'+1 (828) 555-1234');
 assert.equal(orders[0].items[0].name,'Free Hot Dawg (Loyalty)');
 assert.match(w.document.querySelector('.windowSaleConfirmation').textContent,/1 of 5 paid hot dogs/);
});

test('saved staff session opens at the PIN and stays there if renewal fails temporarily',async t=>{
 const h=harness({savedSession:true});cleanup(t,h);const {w}=h;
 const pin=w.document.querySelector('#staffPin');
 const gate=w.document.querySelector('#pinGate');
 assert.equal(w.document.querySelector('#login').style.display,'none');
 assert.equal(gate.style.display,'grid');
 assert.equal(h.requests.length,0);
 const bytes=new TextEncoder().encode('4567');
 const digest=await webcrypto.subtle.digest('SHA-256',bytes);
 w.localStorage.setItem('bdStaffPinHash',Buffer.from(digest).toString('hex'));
 let shouldRenew=false, attempts=0;
 w.bdRefreshSession=async()=>{attempts++;return shouldRenew;};
 pin.value='0000';await w.unlockWithPin();
 assert.equal(attempts,0);
 pin.value='4567';await w.unlockWithPin();
 assert.equal(gate.classList.contains('hidden'),false);
 assert.match(w.document.querySelector('#pinMessage').textContent,/Check your connection/);
 shouldRenew=true;
 pin.value='4567';await w.unlockWithPin();
 assert.equal(gate.classList.contains('hidden'),true);
 assert.equal(w.document.querySelector('#app').style.display,'block');
});

test('counter alerts chime once and keep order details behind the PIN',async t=>{
 const h=harness({savedSession:true});cleanup(t,h);
 const {w,orders}=h;
 Object.defineProperty(w.document,'hidden',{value:false,configurable:true});
 const chimes=[];
 w.playOrderAlert=(duration,preview)=>chimes.push({duration,preview});
 w.toggleCounterAlerts();
 await new Promise(resolve=>setImmediate(resolve));
 orders.push({id:'new-order',status:'New',customer_name:'Private customer'});
 await w.checkCounterAlerts();
 await w.checkCounterAlerts();
 assert.deepEqual(chimes,[{duration:1,preview:true},{duration:5,preview:undefined}]);
 assert.equal(w.document.getElementById('counterAlertsStatus').textContent,'1 new order. Unlock to view.');
 assert.equal(w.document.getElementById('app').classList.contains('hidden'),true);
 assert.ok(!w.document.body.textContent.includes('Private customer'));
 w.toggleCounterAlerts();
 const requestCount=h.requests.length;
 await w.checkCounterAlerts();
 assert.equal(h.requests.length,requestCount);
});

test('completing a paid ticket immediately stops its readout in the browser and app',async t=>{
 for(const native of [false,true]){
  const h=harness();cleanup(t,h);const {w,orders}=h;
  let stops=0;
  if(native)w.BakersDawgsAndroid={speak(){},stopSpeaking(){stops++}};
  else{
   w.speechSynthesis={getVoices:()=>[],speak(){},cancel(){stops++}};
   w.SpeechSynthesisUtterance=class{};
  }
  w.addWindowSaleItem('dog');await w.submitWindowSale(false);
  const id=orders[0].id;
  for(const status of ['Accepted','Cooking','Ready'])await w.changeStatus(id,status);
  const before=stops;
  await w.changeStatus(id,'Completed');
  assert.equal(stops,before);
  await w.setOrderPayment(id,'Cash');
  w.speakKitchenText('Different ticket',['different']);
  const otherTicketStops=stops;
  await w.changeStatus(id,'Completed');
  assert.equal(stops,otherTicketStops);

  await w.changeStatus(id,'Ready');
  w.speakKitchenOrder(id);
  const activeTicketStops=stops;
  const completion=w.changeStatus(id,'Completed');
  assert.equal(stops,activeTicketStops+1);
  await completion;
  assert.equal(orders[0].status,'Completed');
 }
});
