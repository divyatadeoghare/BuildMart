import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";

const apiBase = "http://localhost:5000/api";

const fetchJson = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Request failed");
  }
  return res.json();
};

const Navbar = ({ cartCount, user, onLogout }) => (
  <header className="topbar">
    <div className="brand">BuildHub Market</div>
    <div className="actions">
      <span className="pill">{cartCount} items</span>
      {user ? (
        <>
          <span className="pill secondary">
            {user.name} ({user.role})
          </span>
          <button className="ghost" onClick={onLogout}>
            Logout
          </button>
        </>
      ) : (
        <span className="muted">Guest</span>
      )}
    </div>
  </header>
);

const ProductCard = ({ product, onAdd }) => (
  <div className="card">
    <div className="card__title">{product.name}</div>
    <div className="card__meta">{product.category}</div>
    <p className="card__desc">{product.description}</p>
    <div className="card__footer">
      <div>
        <div className="price">${product.price.toFixed(2)}</div>
        <div className="stock">{product.stock} in stock</div>
      </div>
      <button onClick={() => onAdd(product)} disabled={product.stock === 0}>
        Add
      </button>
    </div>
  </div>
);

const Cart = ({ items, onCheckout }) => {
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="panel">
      <div className="panel__header">
        <div>Cart</div>
        <div className="muted">${total.toFixed(2)}</div>
      </div>

      {items.length === 0 ? (
        <p className="muted">No items added yet.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id}>
                <div>
                  <div className="bold">{item.name}</div>
                  <div className="muted">x{item.quantity}</div>
                </div>
                <div className="muted">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </li>
            ))}
          </ul>
          <button className="primary" onClick={onCheckout}>
            Place Order
          </button>
        </>
      )}
    </div>
  );
};

const AuthPanel = ({ onLogin, onRegister }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "login") {
      onLogin({ email: form.email, password: form.password });
    } else {
      onRegister(form);
    }
  };

  return (
    <div className="panel">
      <div className="panel__header">
        <div>{mode === "login" ? "Login" : "Create account"}</div>
        <button
          className="ghost"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Register" : "Have an account?"}
        </button>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        {mode === "register" && (
          <label>
            <span>Name</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
        )}

        <label>
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>

        <label>
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>

        {mode === "register" && (
          <label>
            <span>Role</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
          </label>
        )}

        <button className="primary" type="submit">
          {mode === "login" ? "Login" : "Register"}
        </button>
      </form>
    </div>
  );
};

const App = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      const params = new URLSearchParams();

      if (search) params.append("q", search);
      if (category) params.append("category", category);

      const data = await fetchJson(
        `${apiBase}/products?${params.toString()}`
      );

      setProducts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search, category]);

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((p) => p.id === product._id);

      if (exists) {
        return prev.map((p) =>
          p.id === product._id
            ? { ...p, quantity: p.quantity + 1 }
            : p
        );
      }

      return [
        ...prev,
        {
          id: product._id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  };

  return (
    <div>
      <Navbar cartCount={cart.length} user={user} onLogout={() => setUser(null)} />

      <main className="layout">
        <section className="main">
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onAdd={addToCart} />
            ))}
          </div>
        </section>

        <aside className="sidebar">
          <Cart items={cart} onCheckout={() => alert("Checkout")} />
          <AuthPanel onLogin={() => {}} onRegister={() => {}} />
        </aside>
      </main>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
