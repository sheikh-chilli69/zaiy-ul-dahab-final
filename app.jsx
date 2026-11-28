import React, { useEffect, useMemo, useState } from "react";
import "./style.css";

const money = (n) => "Rs. " + Number(n || 0).toLocaleString("en-PK");
const WHATSAPP_NUMBER = "923158691384";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Gold Ring", price: 25000, image: "/assets/shopimage1.jpg", category: "Collection" },
  { id: 2, name: "Diamond Necklace", price: 85000, image: "/assets/shopimage1.jpg", category: "Collection" },
  { id: 3, name: "Earrings", price: 18000, image: "/assets/shopimage1.jpg", category: "Collection" },
  { id: 4, name: "Bracelet", price: 32000, image: "/assets/shopimage1.jpg", category: "Collection" },
];

function App() {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("Home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [notice, setNotice] = useState("");
  const [orders, setOrders] = useState([]);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImage, setNewImage] = useState("/assets/shopimage1.jpg");

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("app_products") || "null");
      if (saved && saved.length) { setProducts(saved); return; }
    } catch (e) {}
    setProducts(DEFAULT_PRODUCTS);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => products.filter(p => (p.name + " " + p.category).toLowerCase().includes(query.toLowerCase()) && (category === "All" || p.category === category)), [products, query, category]);

  const add = (p) => {
    setCart(c => [...c, p]);
    setNotice(p.name + " cart mein add ho gaya");
    setTimeout(() => setNotice(""), 2200);
  };

  const checkout = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const customer = f.get("customer"), phone = f.get("phone"), address = f.get("address");
    const total = cart.reduce((s, p) => s + Number(p.price), 0);
    const itemsText = cart.map(p => `• ${p.name} - ${money(p.price)}`).join("\n");
    const message = `*NEW ORDER - ZAIY-UL-NIYAB*%0A%0A*Name:* ${customer}%0A*Phone:* ${phone}%0A*Address:* ${address}%0A%0A*Items:*%0A${encodeURIComponent(itemsText)}%0A%0A*Total:* ${money(total)}`;

    // 1. ADMIN ME SAVE
    const newOrder = { id: Date.now(), customer, phone, address, items: cart, total, status: "Pending", date: new Date().toLocaleString("en-PK") };
    const old = JSON.parse(localStorage.getItem("app_orders") || "[]");
    old.unshift(newOrder);
    localStorage.setItem("app_orders", JSON.stringify(old));

    // 2. WHATSAPP KHOLO
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
    setCart([]);
    setNotice("Order WhatsApp pe bhej diya gaya!");
    setPage("Home");
  };

  const remove = (id) => {
    const next = products.filter(p => p.id !== id);
    setProducts(next);
    localStorage.setItem("app_products", JSON.stringify(next));
  };

  const addProduct = (e) => {
    e.preventDefault();
    const np = { id: Date.now(), name: newName, price: Number(newPrice), image: newImage, category: "Collection" };
    const next = [...products, np];
    setProducts(next);
    localStorage.setItem("app_products", JSON.stringify(next));
    setNewName(""); setNewPrice("");
    setNotice("Product add ho gaya");
  };

  const showOrders = () => {
    setOrders(JSON.parse(localStorage.getItem("app_orders") || "[]"));
    setPage("Orders");
  };

  return <>
    <div className="announcement">TIMELESS CRAFT. MODERN ELEGANCE. &nbsp; | &nbsp; ZAIY-UL-NIYAB</div>
    <header><button className="brand" onClick={() => setPage("Home")}>ZAIY-UL-NIYAB<small> LUXURY JEWELLERY</small></button><nav>{["Home", "Shop", "About", "Contact", "Cart", "Admin"].map(x => <button className={page === x ? "active" : ""} onClick={() => setPage(x)} key={x}>{x}{x === "Cart" && cart.length ? ` (${cart.length})` : ""}</button>)}</nav></header>
    {notice && <div className="notice" onClick={() => setNotice("")}>{notice} ×</div>}
    {page === "Home" && <><section className="hero"><div className="hero-copy"><p className="eyebrow">A LITTLE LUXURY, EVERY DAY</p><h1>Jewellery that tells<br /><em>your story.</em></h1><p>Discover thoughtfully selected pieces made to mark your moments.</p><button className="primary" onClick={() => setPage("Shop")}>EXPLORE COLLECTION</button></div><img src="/assets/homeimage.jpg" onError={e => e.currentTarget.src = "/assets/homerings1.jpg"} /></section><section className="section"><p className="eyebrow">CURATED FOR YOU</p><h2>Featured Collection</h2><ProductGrid products={products.slice(0, 4)} add={add} /><button className="outline" onClick={() => setPage("Shop")}>VIEW ALL PIECES</button></section></>}
    {page === "Shop" && <section className="section"><p className="eyebrow">THE COLLECTION</p><h1 className="page-title">Find your forever piece</h1><div className="filters"><input placeholder="Search jewellery..." value={query} onChange={e => setQuery(e.target.value)} /><select value={category} onChange={e => setCategory(e.target.value)}><option>All</option>{[...new Set(products.map(p => p.category))].map(c => <option key={c}>{c}</option>)}</select></div><ProductGrid products={filtered} add={add} />{!filtered.length && <p>No products found.</p>}</section>}
    {page === "About" && <section className="section narrow"><p className="eyebrow">OUR STORY</p><h1 className="page-title">Beauty in every detail.</h1><p>Zaiy-ul-Niyab celebrates personal style through timeless jewellery, thoughtful details and pieces for every occasion.</p><img className="about-image" src="/assets/homerings2.jpg" /></section>}
    {page === "Contact" && <section className="section narrow"><p className="eyebrow">WE'RE HERE TO HELP</p><h1 className="page-title">Get in touch</h1><form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Name: " + f.get("name") + "\nMessage: " + f.get("message"))}`, "_blank"); setNotice("WhatsApp khul gaya!"); }}><input name="name" placeholder="Your name" required /><input name="email" type="email" placeholder="Email address" required /><textarea name="message" placeholder="How can we help?" required /><button className="primary">SEND MESSAGE</button></form></section>}
    {page === "Cart" && <section className="section narrow"><p className="eyebrow">YOUR SELECTION</p><h1 className="page-title">Shopping bag</h1>{cart.length === 0 ? <p>Your cart is empty. <button className="text-btn" onClick={() => setPage("Shop")}>Explore the collection</button></p> : <><div className="cart-list">{cart.map((p, i) => <div className="cart-row" key={i}><img src={p.image} /><div><b>{p.name}</b><p>{money(p.price)}</p></div><button onClick={() => setCart(c => c.filter((_, j) => j !== i))}>Remove</button></div>)}</div><h3 className="total">Total: {money(cart.reduce((s, p) => s + Number(p.price), 0))}</h3><form className="form" onSubmit={checkout}><h2>Delivery details</h2><input name="customer" placeholder="Full name" required /><input name="phone" placeholder="Phone number" required /><textarea name="address" placeholder="Complete delivery address" required /><button className="primary">PLACE ORDER VIA WHATSAPP</button></form></>}</section>}
    {page === "Admin" && <section className="section"><p className="eyebrow">STORE MANAGEMENT</p><h1 className="page-title">Admin dashboard</h1><p className="muted">Orders isi browser me save hote hain.</p><form className="admin-form" onSubmit={addProduct}><input placeholder="Product name" value={newName} onChange={e => setNewName(e.target.value)} required /><input type="number" min="1" placeholder="Price (PKR)" value={newPrice} onChange={e => setNewPrice(e.target.value)} required /><input placeholder="Image path e.g. /assets/shopimage1.jpg" value={newImage} onChange={e => setNewImage(e.target.value)} /><button className="primary">ADD PRODUCT</button></form><button className="outline" onClick={showOrders}>VIEW ORDERS</button><div className="admin-list">{products.map(p => <div key={p.id}><img src={p.image} /><span>{p.name}<small>{money(p.price)}</small></span><button onClick={() => remove(p.id)}>Delete</button></div>)}</div></section>}
    {page === "Orders" && <section className="section"><h1 className="page-title">Customer orders</h1><button className="outline" onClick={() => setPage("Admin")}>Back to admin</button>{orders.length ? orders.slice().reverse().map(o => <article className="order" key={o.id}><b>Order #{o.id}</b><p>{o.customer} · {o.phone}</p><p>{o.address}</p><p>{o.items.map(i => i.name).join(", ")}</p><strong>{money(o.total)} — {o.status}</strong></article>) : <p>No orders yet.</p>}</section>}
    <footer><div className="footer-brand">ZAIY-UL-NIYAB</div><p>Timeless pieces. Meaningful moments.</p><small>© {new Date().getFullYear()} Zaiy-ul-Niyab Jewellery</small></footer>
  </>
}

function ProductGrid({ products, add }) {
  return <div className="grid">{products.map(p => <article className="product" key={p.id}><div className="product-image"><img src={p.image} onError={e => e.currentTarget.src = "/assets/caty.jpg"} /><button onClick={() => add(p)}>+ ADD TO BAG</button></div><div className="product-info"><span>{p.category || "COLLECTION"}</span><h3>{p.name}</h3><b>{money(p.price)}</b></div></article>)}</div>
}

export default App;