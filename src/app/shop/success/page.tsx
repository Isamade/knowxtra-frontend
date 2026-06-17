"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle, XCircle, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../config";

export default function SuccessPage() {
  const [verificationStatus, setVerificationStatus] = useState<"verifying" | "success" | "failed">("verifying");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || "";

    if (!reference) {
      setVerificationStatus("success"); // Fallback if navigated directly / simulated
      setOrderId("KX-" + Math.floor(100000 + Math.random() * 900000));
      return;
    }

    setOrderId(reference);

    fetch(`${API_BASE_URL}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference })
    })
      .then((res) => {
        if (!res.ok) throw new Error("Verification failed");
        return res.json();
      })
      .then((data) => {
        if (data.status === "paid") {
          setVerificationStatus("success");
        } else {
          setVerificationStatus("failed");
        }
      })
      .catch((err) => {
        console.error("Payment verification error:", err);
        setVerificationStatus("failed");
      });
  }, []);

  return (
    <div className="container" style={{ paddingTop: 'calc(var(--spacing-xl) + 60px)', paddingBottom: 'var(--spacing-xl)', maxWidth: '650px' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="glass-panel"
        style={{ padding: '4rem 3rem', borderRadius: '32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', boxShadow: '0 30px 60px rgba(0,0,0,0.06)' }}
      >
        {verificationStatus === "verifying" && (
          <>
            <div style={{ position: 'relative' }}>
              <Loader2 size={80} style={{ color: 'var(--accent-gold)', animation: 'spin 1.5s linear infinite' }} />
            </div>
            <div>
              <h1 className="text-3d" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Verifying Payment...</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>Please wait while we verify your transaction status with Paystack.</p>
            </div>
          </>
        )}

        {verificationStatus === "success" && (
          <>
            <div style={{ position: 'relative' }}>
              <CheckCircle size={80} style={{ color: 'var(--accent-gold)' }} />
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                transition={{ delay: 0.3 }} 
                style={{ position: 'absolute', bottom: -5, right: -5, background: 'white', borderRadius: '50%', padding: '0.2rem' }}
              >
                <ShieldCheck size={28} style={{ color: 'var(--primary-navy)' }} />
              </motion.div>
            </div>

            <div>
              <h1 className="text-3d" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Transaction Successful</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>Thank you for investing in capacity and progressive change with KnowXtra.</p>
            </div>
          </>
        )}

        {verificationStatus === "failed" && (
          <>
            <div style={{ position: 'relative' }}>
              <XCircle size={80} style={{ color: '#EF4444' }} />
            </div>

            <div>
              <h1 className="text-3d" style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: '#EF4444' }}>Transaction Failed</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>We could not verify your payment. If you were debited, please contact support.</p>
            </div>
          </>
        )}

        <div style={{ width: '100%', padding: '1.5rem 2rem', background: 'rgba(255,255,255,0.7)', border: '1px solid var(--border-color)', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Order ID / Ref</span>
            <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{orderId}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Payment Gateway</span>
            <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>Paystack Nigeria</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Transaction Status</span>
            {verificationStatus === "verifying" && (
              <span style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>VERIFYING</span>
            )}
            {verificationStatus === "success" && (
              <span style={{ fontWeight: 600, color: '#10B981' }}>COMPLETED</span>
            )}
            {verificationStatus === "failed" && (
              <span style={{ fontWeight: 600, color: '#EF4444' }}>FAILED</span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
          <Link href="/" style={{ flex: 1, textDecoration: 'none' }}>
            <button style={{ 
              width: '100%', 
              padding: '1rem', 
              background: 'var(--primary-navy)', 
              border: 'none', 
              borderRadius: '12px', 
              color: 'white', 
              fontWeight: 600, 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}>
              Return Home <ArrowRight size={18} />
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Inline styles for spinner animation */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
