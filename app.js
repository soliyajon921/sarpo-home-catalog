let products = JSON.parse(localStorage.getItem("products")) || [];

function save() {
  localStorage.setItem("products", JSON.stringify(products));
}

function render() {
  const list = document.getElementById("list");
  list.innerHTML = "";

  products.forEach((p, i) => {
    list.innerHTML += `
      <div class="card product">
        <div>
          <h3>${p.name}</h3>
          <div class="price">💰 ${p.price} so‘m</div>
          <div class="count">📦 Qoldi: ${p.count}</div>
        </div>
        <div class="actions">
          <button class="plus" onclick="plus(${i})">+</button>
          <button class="minus" onclick="minus(${i})">−</button>
          <button class="delete" onclick="removeItem(${i})">🗑</button>
        </div>
      </div>
    `;
  });
}

function addProduct() {
  const name = document.getElementById("name").value;
  const price = document.getElementById("price").value;
  const count = document.getElementById("count").value;

  if (!name || !price || !count) {
    alert("Hamma joyni to‘ldiring");
    return;
  }

  products.push({
    name: name,
    price: price,
    count: Number(count)
  });

  save();
  render();

  document.getElementById("name").value = "";
  document.getElementById("price").value = "";
  document.getElementById("count").value = "";
}

function plus(i) {
  products[i].count++;
  save();
  render();
}

function minus(i) {
  if (products[i].count > 0) {
    products[i].count--;
    save();
    render();
  }
}

function removeItem(i) {
  if (confirm("Mahsulotni o‘chirmoqchimisiz?")) {
    products.splice(i, 1);
    save();
    render();
  }
}

render();
