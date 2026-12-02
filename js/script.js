class Product {
  #name;
  #price;
  #stock;

  constructor({name, price, stock}) {
    this.#name = this.#normalizeName(name);
    this.#price = price;
    this.#stock = stock;
  }

  #normalizeName(name) {
    const normalized = name.trim().toLowerCase();
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  describe() {
    return `Товар: ${this.#name}, ціна: ${this.#price} грн`;
  }

  isInStock() {
    return this.#stock > 0;
  }

  sell(quantity) {
    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > this.#stock
    ) {
      return false;
    }

    this.#stock -= quantity;
    return true;
  }

  restock(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return;
    }

    this.#stock += quantity;
  }

  getPriceWithDiscount(percent) {
    return this.#price * (1 - percent / 100);
  }

  get name() {
    return this.#name;
  }

  get price() {
    return this.#price;
  }

  set price(value) {
    if (!Product.isValidPrice(value)) {
      console.error("Ціна має бути більше 0 і не більше 1 000 000.");
      return;
    }

    this.#price = value;
  }

  get stock() {
    return this.#stock;
  }

  static isValidPrice(price) {
    return typeof price === "number" && price > 0 && price <= 1_000_000;
  }
}

class Store {
  #products = [];

  #normalizeName(name) {
    return name.trim().toLowerCase();
  }

  addProduct(product) {
    if (!(product instanceof Product)) {
      console.error("Можна додавати лише екземпляри Product.");
      return false;
    }

    if (this.hasProduct(product.name)) {
      console.error(`Товар «${product.name}» уже є в магазині.`);
      return false;
    }

    this.#products.push(product);
    return true;
  }

  removeByName(name) {
    const normalizedName = this.#normalizeName(name);
    const index = this.#products.findIndex(
      (product) => this.#normalizeName(product.name) === normalizedName,
    );

    if (index === -1) {
      return false;
    }

    this.#products.splice(index, 1);
    return true;
  }

  get count() {
    return this.#products.length;
  }

  getAll() {
    return [...this.#products];
  }

  findByName(name) {
    const normalizedName = this.#normalizeName(name);
    return this.#products.find(
      (product) => this.#normalizeName(product.name) === normalizedName,
    );
  }

  hasProduct(name) {
    const normalizedName = this.#normalizeName(name);
    return this.#products.some(
      (product) => this.#normalizeName(product.name) === normalizedName,
    );
  }

  getInStock() {
    return this.#products.filter((product) => product.isInStock());
  }

  isEverythingInStock() {
    return this.#products.every((product) => product.isInStock());
  }

  getNames() {
    return this.#products.map((product) => product.name);
  }

  getPriceList() {
    return this.#products.map(
      (product) => `${product.name} — ${product.price} грн`,
    );
  }

  getTotalValue() {
    return this.#products.reduce(
      (total, product) => total + product.price * product.stock,
      0,
    );
  }

  getCheapest() {
    return this.#products.reduce((cheapest, product) => {
      if (cheapest === null || product.price < cheapest.price) {
        return product;
      }

      return cheapest;
    }, null);
  }

  sortByPrice(order = "asc") {
    return this.getAll().sort((first, second) => {
      if (order === "desc") {
        return second.price - first.price;
      }

      return first.price - second.price;
    });
  }

  getDiscountedPrices(percent) {
    return this.#products.map((product) => ({
      name: product.name,
      newPrice: product.getPriceWithDiscount(percent),
    }));
  }
}

const store = new Store();

const laptop = new Product({ name: "  НОУТБУК ", price: 25000, stock: 5 });
const phone = new Product({ name: "смартфон", price: 15000, stock: 0 });
const headphones = new Product({ name: "НАВУШНИКИ", price: 3000, stock: 10 });
const mouse = new Product({ name: " миша ", price: 800, stock: 20 });

console.log(store.addProduct(laptop)); // true
console.log(store.addProduct(phone)); // true
console.log(store.addProduct(headphones)); // true
console.log(store.addProduct(mouse)); // true
console.log(store.addProduct(mouse)); // false + помилка в консолі (дубль)
console.log(store.addProduct({ name: "Підробка" })); // false + помилка в консолі
console.log(store.count); // 4

// find / some
console.log(store.findByName("  НОУТБУК").describe());
// "Товар: Ноутбук, ціна: 25000 грн"
console.log(store.findByName("планшет")); // undefined
console.log(store.hasProduct("миша")); // true
console.log(store.hasProduct("планшет")); // false

// filter / every
console.log(store.getInStock().map((p) => p.name));
// ["Ноутбук", "Навушники", "Миша"]
console.log(store.isEverythingInStock()); // false

// map
console.log(store.getNames());
// ["Ноутбук", "Смартфон", "Навушники", "Миша"]
console.log(store.getPriceList());
// ["Ноутбук — 25000 грн", "Смартфон — 15000 грн",
//  "Навушники — 3000 грн", "Миша — 800 грн"]

// reduce
console.log(store.getTotalValue()); // 171000
console.log(store.getCheapest().name); // "Миша"

// sort (не змінює оригінальний порядок!)
console.log(store.sortByPrice().map((p) => p.name));
// ["Миша", "Навушники", "Смартфон", "Ноутбук"]
console.log(store.sortByPrice("desc").map((p) => p.name));
// ["Ноутбук", "Смартфон", "Навушники", "Миша"]
console.log(store.getNames());
// ["Ноутбук", "Смартфон", "Навушники", "Миша"] (порядок не змінився)

// map з новими об'єктами
console.log(store.getDiscountedPrices(10));
// [
//   { name: "Ноутбук", newPrice: 22500 },
//   { name: "Смартфон", newPrice: 13500 },
//   { name: "Навушники", newPrice: 2700 },
//   { name: "Миша", newPrice: 720 },
// ]

// Захист внутрішнього масиву
const all = store.getAll();
all.push("сміття");
all.length = 0;
console.log(store.count); // 4 (внутрішній масив не постраждав)

// splice / findIndex
console.log(store.removeByName("смартфон")); // true
console.log(store.removeByName("смартфон")); // false
console.log(store.getNames()); // ["Ноутбук", "Навушники", "Миша"]
console.log(store.isEverythingInStock()); // true

// порожній магазин
const empty = new Store();
console.log(empty.getCheapest()); // null
console.log(empty.getTotalValue()); // 0
console.log(empty.isEverythingInStock()); // true (!) — так працює every
