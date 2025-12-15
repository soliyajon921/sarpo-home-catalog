// ===============================
// 1. Mahsulotlar va hisobotlar
// ===============================
let products = [];
let reportHistory = JSON.parse(localStorage.getItem('reportHistory')) || [];

// ===============================
// 2. DOM elementlarini olish
// ===============================
const productNameInput = document.getElementById('product-name');
const productPriceInput = document.getElementById('product-price');
const productQuantityInput = document.getElementById('product-quantity');
const addBtn = document.getElementById('add-btn');
const cardsContainer = document.getElementById('cards-container');
const dailyReportDiv = document.getElementById('daily-report');
const historyList = document.getElementById('history-list');

// ===============================
// 3. Sahifa yuklanganda mahsulotlarni va kunni tekshirish
// ===============================
window.addEventListener('load', () => {
    // LocalStorage dan mahsulotlarni olish
    const savedProducts = JSON.parse(localStorage.getItem('products'));
    if(savedProducts) products = savedProducts;

    // Bugungi sana
    const today = new Date().toLocaleDateString();
    const lastReport = reportHistory[reportHistory.length - 1];

    // Agar oxirgi hisobot bugungi kun bilan mos kelmasa, eski kun arxivga tushadi
    if(lastReport && lastReport.date !== today){
        reportHistory.push({
            date: lastReport.date,
            products: lastReport.products.filter(p => p.sold > 0).map(p => ({ name: p.name, sold: p.sold, price: p.price })),
            totalSold: lastReport.products.reduce((sum, p) => sum + p.sold, 0),
            totalIncome: lastReport.products.reduce((sum, p) => sum + p.sold * p.price, 0)
        });
        // Bugungi kun uchun sotilganlar 0 ga reset qilinadi
        products.forEach(p => p.sold = 0);
        saveProducts();
    }

    renderProducts();
    updateReport();
});

// ===============================
// 4. Mahsulot qo‘shish
// ===============================
addBtn.addEventListener('click', () => {
    const name = productNameInput.value.trim();
    const price = parseFloat(productPriceInput.value);
    const quantity = parseInt(productQuantityInput.value);

    if(name && !isNaN(price) && !isNaN(quantity) && quantity > 0){
        const product = { id: Date.now(), name, price, quantity, sold: 0 };
        products.push(product);
        saveProducts();
        renderProducts();
        clearInputs();
        updateReport();
    }
});

function clearInputs(){
    productNameInput.value = '';
    productPriceInput.value = '';
    productQuantityInput.value = '';
}

// ===============================
// 5. Mahsulotlarni render qilish
// ===============================
function renderProducts(){
    cardsContainer.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <h3>${product.name}</h3>
            <p>Narxi: ${product.price} so'm</p>
            <p>Miqdori: <span class="quantity">${product.quantity}</span></p>
            <p>Sotilgan: <span class="sold">${product.sold}</span></p>
            <div class="controls">
                <button class="plus">+</button>
                <button class="minus">-</button>
                <button class="delete">O'chirish</button>
            </div>
        `;
        cardsContainer.appendChild(card);

        // + tugma
        card.querySelector('.plus').addEventListener('click', () => {
            if(product.quantity > 0){
                product.quantity -= 1;
                product.sold += 1;
                saveProducts();
                renderProducts();
                updateReport();
            }
        });

        // - tugma
        card.querySelector('.minus').addEventListener('click', () => {
            if(product.sold > 0){
                product.quantity += 1;
                product.sold -= 1;
                saveProducts();
                renderProducts();
                updateReport();
            }
        });

        // O'chirish tugmasi
        card.querySelector('.delete').addEventListener('click', () => {
            products = products.filter(p => p.id !== product.id);
            saveProducts();
            renderProducts();
            updateReport();
        });
    });
}

// ===============================
// 6. Mahsulotlarni localStorage ga saqlash
// ===============================
function saveProducts(){
    localStorage.setItem('products', JSON.stringify(products));
}

// ===============================
// 7. Hisobotni yangilash va arxivlash
// ===============================
function updateReport(){
    const today = new Date().toLocaleDateString();

    // Kunlik hisobot yaratish
    let totalSold = 0;
    let totalIncome = 0;
    let reportHtml = `<h3>Bugungi hisobot (${today})</h3><ul>`;
    products.forEach(p => {
        if(p.sold > 0){
            reportHtml += `<li>${p.name}: ${p.sold} ta sotildi</li>`;
            totalSold += p.sold;
            totalIncome += p.sold * p.price;
        }
    });
    reportHtml += `</ul><p>Jami sotilgan: ${totalSold} ta</p>`;
    reportHtml += `<p>Jami daromad: ${totalIncome} so'm</p>`;
    dailyReportDiv.innerHTML = reportHtml;

    // Bugungi hisobotni reportHistory ga qo'shish yoki yangilash
    const todayReportIndex = reportHistory.findIndex(r => r.date === today);
    if(todayReportIndex >= 0){
        reportHistory[todayReportIndex] = { date: today, products: JSON.parse(JSON.stringify(products)), totalSold, totalIncome };
    } else {
        reportHistory.push({ date: today, products: JSON.parse(JSON.stringify(products)), totalSold, totalIncome });
    }

    localStorage.setItem('reportHistory', JSON.stringify(reportHistory));
    renderHistory();
}

// ===============================
// 8. Hisobotlar tarixini render qilish
// ===============================
function renderHistory(){
    historyList.innerHTML = '';
    reportHistory.forEach(r => {
        const li = document.createElement('li');
        let prodList = r.products.map(p => `${p.name} (${p.sold} ta)`).join(', ');
        li.textContent = `${r.date} - ${r.totalSold} ta mahsulot: ${prodList} - jami: ${r.totalIncome} so'm`;
        historyList.appendChild(li);
    });
}
