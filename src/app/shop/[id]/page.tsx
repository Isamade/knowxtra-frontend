"use client";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck, Truck, RefreshCw, X, ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../../config";

interface ProductType {
  title: string;
  price: string;
  rawPrice: number;
  img: string;
  desc: string;
  specs: string[];
  external_url?: string;
  is_digital?: boolean;
}

export default function ProductDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [currency, setCurrency] = useState("NGN");

  const productsData: Record<string, ProductType> = {
    "1": {
      title: "Leadership Journal Vol. 1",
      price: "₦49,900",
      rawPrice: 49900,
      img: "/images/leadership_journal.png",
      desc: "An exclusive, high-end editorial journal capturing pivotal leadership paradigms, executive research, and capacity blueprints tailored specifically for the progressive African corporate ecosystem.",
      specs: ["Premium Hardcover layout", "240 gold-rimmed archival pages", "Includes digital access pass", "Written by certified capacity experts"],
      external_url: "https://amazon.com",
      is_digital: false
    },
    "2": {
      title: "Corporate Strategy Guide",
      price: "₦59,900",
      rawPrice: 59900,
      img: "/images/strategy_guide.png",
      desc: "A highly actionable, strategic guide for modern corporate managers. Outlines institutional capacity audits, operational restructuring frameworks, and key performance pipelines to match international standards.",
      specs: ["Sleek modular layout", "Interactive strategy checklists", "Case studies from top African brands", "180 full-color pages"],
      external_url: "https://amazon.com",
      is_digital: false
    },
    "3": {
      title: "Capacity Masterclass Access",
      price: "₦199,000",
      rawPrice: 199000,
      img: "/images/masterclass_flyer.png",
      desc: "Lifetime premium digital credentials and pass keys for the flagship KnowXtra Online Academy. Delivers comprehensive, interactive modules designed to raise institutional performance to global benchmarks.",
      specs: ["24 detailed interactive video modules", "Direct cohort Slack community access", "Certificate signed by global advisors", "1-on-1 monthly strategic check-in"],
      external_url: "https://amazon.com",
      is_digital: true
    }
  };

  const defaultProduct = productsData[id] || productsData["1"];
  const [product, setProduct] = useState<ProductType>(defaultProduct);

  useEffect(() => {
    const localDefault = productsData[id] || productsData["1"];
    setProduct(localDefault);

    if (!id) return;
    fetch(`${API_BASE_URL}/api/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch product details");
        return res.json();
      })
      .then((data) => {
        if (data && data.title) {
          setProduct({
            title: data.title,
            price: data.price,
            rawPrice: data.rawPrice,
            img: data.img,
            desc: data.desc,
            specs: data.specs || [],
            external_url: data.external_url || "",
            is_digital: data.is_digital || false
          });
        }
      })
      .catch((err) => {
        console.warn("Using fallback product details due to backend connectivity error:", err);
      });
  }, [id]);

  const handleBuyNow = () => {
    const targetUrl = product.external_url || "https://amazon.com";
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="container" style={{ paddingTop: 'calc(var(--spacing-xl) + 40px)', paddingBottom: 'var(--spacing-xl)', maxWidth: '1100px' }}>
      <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-navy)', fontWeight: 600, marginBottom: '2rem' }}>
        <ArrowLeft size={18} /> Back to Shop
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '4rem', alignItems: 'center' }}>
        {/* Product Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.8 }}
          style={{ borderRadius: '24px', overflow: 'hidden', height: '500px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', background: '#0a0f1d', padding: '2.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <img src={product.img.startsWith('http') ? `${product.img}?auto=format&fit=crop&w=1000&q=80` : product.img} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </motion.div>

        {/* Product Details */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.8, delay: 0.1 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
        >
          <div>
            <h1 className="text-3d" style={{ fontSize: 'clamp(1.75rem, 4.5vw, 2.75rem)', lineHeight: 1.1, marginBottom: '0.5rem' }}>{product.title}</h1>
            <p style={{ color: 'var(--accent-gold)', fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 700, margin: 0, fontFamily: 'var(--font-sans)' }}>{product.price}</p>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px' }}>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-main)', lineHeight: 1.7, margin: 0 }}>
              {product.desc}
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--primary-navy)' }}>Specifications</h4>
            <ul style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(product.specs || []).map((spec, i) => (
                <li key={i} style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>{spec}</li>
              ))}
            </ul>
          </div>

          <button 
            onClick={() => {
              setCartDrawerOpen(true);
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                localStorage.setItem("knowxtra_cart", JSON.stringify({
                  id, 
                  title: product.title, 
                  price: product.price, 
                  rawPrice: product.rawPrice, 
                  img: product.img, 
                  quantity, 
                  is_digital: product.is_digital
                }));
              }
            }} 
            style={{ 
              width: '100%', 
              padding: '1.25rem', 
              background: 'var(--primary-navy)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '16px', 
              fontWeight: 600, 
              fontSize: '1.1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'background 0.3s'
            }}
          >
            <ShoppingBag size={20} /> Purchase Resource
          </button>

          {/* Mini Features */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '1rem', textAlign: 'center' }}>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={24} style={{ color: 'var(--accent-gold)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-heading)' }}>Secure Payment</span>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={24} style={{ color: 'var(--accent-gold)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-heading)' }}>Nationwide Delivery</span>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={24} style={{ color: 'var(--accent-gold)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-heading)' }}>Easy Returns</span>
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {cartDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: '#000',
                zIndex: 999
              }}
            />

            {/* Slide-out Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                width: '100%',
                maxWidth: '450px',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              {/* Drawer Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary-navy)', fontFamily: 'var(--font-serif)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShoppingBag size={24} /> Session Cart
                </h3>
                <button
                  onClick={() => setCartDrawerOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-heading)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.5rem',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(0,0,0,0.05)'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Content */}
              <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', flex: 1, overflowY: 'auto' }}>
                <div>
                  <p style={{ color: 'var(--text-muted)', margin: '0 0 1rem', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Configure the quantity for your purchase:
                  </p>

                  {/* Product row item */}
                  <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', background: 'rgba(15,23,42,0.03)', padding: '1rem', borderRadius: '16px', flexWrap: 'wrap' }}>
                    <img 
                      src={product.img.startsWith('http') ? `${product.img}?auto=format&fit=crop&w=150&q=80` : product.img} 
                      alt={product.title} 
                      style={{ width: '64px', height: '64px', borderRadius: '12px', objectFit: 'contain', background: '#0a0f1d', padding: '0.2rem' }} 
                    />
                    <div style={{ flex: 1, minWidth: '150px' }}>
                      <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-heading)', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{product.title}</h4>
                      <p style={{ margin: '0.2rem 0 0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {product.is_digital ? "Digital Access Pass" : "Physical Resource"}
                      </p>
                      
                      {/* Inline Quantity Selector inside Drawer */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.15rem 0.4rem', width: 'fit-content' }}>
                        <button 
                          onClick={() => {
                            const newQty = Math.max(1, quantity - 1);
                            setQuantity(newQty);
                            if (typeof window !== "undefined") {
                              localStorage.setItem("knowxtra_cart", JSON.stringify({
                                id, title: product.title, price: product.price, rawPrice: product.rawPrice, img: product.img, quantity: newQty, is_digital: product.is_digital
                              }));
                            }
                          }} 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '0 0.4rem', fontWeight: 'bold', color: 'var(--primary-navy)' }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '0.95rem', fontWeight: 700, width: '20px', textAlign: 'center', color: 'var(--text-heading)' }}>
                          {quantity}
                        </span>
                        <button 
                          onClick={() => {
                            const newQty = quantity + 1;
                            setQuantity(newQty);
                            if (typeof window !== "undefined") {
                              localStorage.setItem("knowxtra_cart", JSON.stringify({
                                id, title: product.title, price: product.price, rawPrice: product.rawPrice, img: product.img, quantity: newQty, is_digital: product.is_digital
                              }));
                            }
                          }} 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '0 0.4rem', fontWeight: 'bold', color: 'var(--primary-navy)' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* pricing summary container */}
                <div style={{ borderLeft: '4px solid var(--accent-gold)', background: 'rgba(15, 23, 42, 0.03)', padding: '1.25rem', borderRadius: '16px' }}>
                  <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>Estimated Investment Subtotal:</span>
                  <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.8rem', color: 'var(--primary-navy)', fontWeight: 700 }}>
                    ₦{(product.rawPrice * quantity).toLocaleString()}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Excludes gateway and delivery fees</span>
                </div>

                {/* Action Buttons grouped closely */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <Link href="/shop/checkout" style={{ textDecoration: 'none' }}>
                    <button
                      style={{
                        width: '100%',
                        padding: '1.1rem',
                        background: 'var(--primary-navy)',
                        border: 'none',
                        color: 'white',
                        borderRadius: '14px',
                        fontWeight: 600,
                        fontSize: '1.05rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'opacity 0.2s'
                      }}
                    >
                      Secure Checkout
                    </button>
                  </Link>

                  <button
                    onClick={() => setCartDrawerOpen(false)}
                    style={{
                      width: '100%',
                      padding: '0.9rem',
                      background: 'transparent',
                      border: '1px solid rgba(15,23,42,0.15)',
                      color: 'var(--text-heading)',
                      borderRadius: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.95rem'
                    }}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
