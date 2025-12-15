function getToday(){ return new Date().toISOString().split("T")[0]; }

let today = getToday();
let products = JSON.parse(localStorage.getItem("products")) || [];
let dailyReport = JSON.parse(localStorage.getItem("dailyReport")) || { date:today, sales:{}, totalSold:0, totalMoney:0 };
let history = JSON.parse(localStorage.getItem("history")) || [];

/* YANGI KUN TEKSHIRUV */
if(dailyReport.date !== today){
  history.push(dailyReport);
  dailyReport = { date:today, sales:{}, totalSold:0, totalMoney:0 };
  localStorage.setItem("history", JSON.stringify(history));
  localStorage.setItem("dailyReport", JSON.stringify(dailyReport));
}

/* SCROLL FUNCTION */
function scrollToSection(id){
  document.getElementById(id).scrollIntoView({behavior:'smooth'});
}

/* MAHSULOT QO‘SHISH */
function addProduct(){
  const name=document.getElementById("name").value.trim();
  const price=Number(document.getElementById("price").value);
  const stock=Number(document.getElementById("stock").value);
  if(!name||!price||!stock) return alert("Hamma joyni to‘ldiring");
  if(products.find(p=>p.name===name)) return alert("Bu mahsulot allaqachon mavjud");
  products.push({name,price,stock});
  localStorage.setItem("products",JSON.stringify(products));
  document.getElementById("name").value="";
  document.getElementById("price").value="";
  document.getElementById("stock").value="";
  renderProducts();
}

/* MAHSULOTLARNI CHIQARISH */
function renderProducts(){
  const box=document.getElementById("products");
  box.innerHTML="";
  products.forEach((p,i)=>{
    box.innerHTML+=`
      <div class="product">
        <div>
          <h3>${p.name}</h3>
          <div class="price">💰 ${p.price} so‘m</div>
          <div class="stock">📦 Omborda: ${p.stock}</div>
        </div>
        <div class="actions">
          <button class="plus" onclick="addStock(${i})">+</button>
          <button class="minus" onclick="sell(${i})" ${p.stock===0?"disabled":""}>−</button>
        </div>
        ${p.stock===0?`<button class="delete" onclick="deleteProduct(${i})">❌ Mahsulotni o‘chirish</button>`:""}
      </div>`;
  });
  renderReport();
}

/* OMBORGA QO‘SHISH */
function addStock(i){ products[i].stock++; localStorage.setItem("products",JSON.stringify(products)); renderProducts(); }

/* SOTISH */
function sell(i){
  if(products[i].stock===0) return;
  products[i].stock--;
  const name=products[i].name;
  const price=products[i].price;
  if(!dailyReport.sales[name]) dailyReport.sales[name]={qty:0,price};
  dailyReport.sales[name].qty++;
  dailyReport.totalSold++;
  dailyReport.totalMoney+=price;
  localStorage.setItem("products",JSON.stringify(products));
  localStorage.setItem("dailyReport",JSON.stringify(dailyReport));
  renderProducts();
}

/* DELETE */
function deleteProduct(i){ if(!confirm("Bu mahsulotni butunlay o‘chirmoqchimisiz?")) return; products.splice(i,1); localStorage.setItem("products",JSON.stringify(products)); renderProducts(); }

/* HISOBOT */
function renderReport(){
  const list=document.getElementById("reportList");
  list.innerHTML="";
  for(let name in dailyReport.sales){
    const s=dailyReport.sales[name];
    list.innerHTML+=`<div class="report-item"><span>${name} (${s.qty} ta)</span><b>${s.qty*s.price} so‘m</b></div>`;
  }
  document.getElementById("totalSoldBottom").innerText=dailyReport.totalSold;
  document.getElementById("totalMoneyBottom").innerText=dailyReport.totalMoney;
}

/* INITIAL RENDER */
renderProducts();
renderReport();
