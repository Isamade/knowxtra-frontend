"use client";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck, Truck, RefreshCw } from "lucide-react";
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
}

export default function ProductDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const productsData: Record<string, ProductType> = {
    "1": {
      title: "Leadership Journal Vol. 1",
      price: "₦49,900",
      rawPrice: 49900,
      img: "/images/leadership_journal.png",
      desc: "An exclusive, high-end editorial journal capturing pivotal leadership paradigms, executive research, and capacity blueprints tailored specifically for the progressive African corporate ecosystem.",
      specs: ["Premium Hardcover layout", "240 gold-rimmed archival pages", "Includes digital access pass", "Written by certified capacity experts"],
      external_url: "https://amazon.com"
    },
    "2": {
      title: "Corporate Strategy Guide",
      price: "₦59,900",
      rawPrice: 59900,
      img: "/images/strategy_guide.png",
      desc: "A highly actionable, strategic guide for modern corporate managers. Outlines institutional capacity audits, operational restructuring frameworks, and key performance pipelines to match international standards.",
      specs: ["Sleek modular layout", "Interactive strategy checklists", "Case studies from top African brands", "180 full-color pages"],
      external_url: "https://amazon.com"
    },
    "3": {
      title: "Capacity Masterclass Access",
      price: "₦199,000",
      rawPrice: 199000,
      img: "/images/masterclass_flyer.png",
      desc: "Lifetime premium digital credentials and pass keys for the flagship KnowXtra Online Academy. Delivers comprehensive, interactive modules designed to raise institutional performance to global benchmarks.",
      specs: ["24 detailed interactive video modules", "Direct cohort Slack community access", "Certificate signed by global advisors", "1-on-1 monthly strategic check-in"],
      external_url: "https://amazon.com"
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
            external_url: data.external_url || ""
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
              {product.specs.map((spec, i) => (
                <li key={i} style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>{spec}</li>
              ))}
            </ul>
          </div>

          <button 
            onClick={handleBuyNow} 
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
            <ExternalLink size={20} /> Buy on External Platform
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
    </div>
  );
}
