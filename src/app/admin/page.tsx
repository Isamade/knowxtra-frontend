"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit2, Trash2, LogOut, FileText, Calendar, ShoppingBag, MessageSquare, Save, X, User, Upload, Loader2, Key, Lock, Package } from "lucide-react";
import { API_BASE_URL } from "../../config";

type TabType = "quotes" | "articles" | "events" | "products" | "orders";

const TAB_FIELDS: Record<TabType, { key: string; label: string; type: "text" | "textarea" | "number" | "checkbox" }[]> = {
  quotes: [
    { key: "text", label: "Quote Text", type: "textarea" },
    { key: "author", label: "Author Name", type: "text" },
    { key: "title", label: "Author Title / Role", type: "text" }
  ],
  articles: [
    { key: "category", label: "Category", type: "text" },
    { key: "title", label: "Title", type: "text" },
    { key: "author", label: "Author", type: "text" },
    { key: "date", label: "Date (e.g., June 10, 2026)", type: "text" },
    { key: "img", label: "Image URL", type: "text" },
    { key: "excerpt", label: "Excerpt Summary", type: "textarea" },
    { key: "content", label: "Article Paragraphs (one paragraph per line)", type: "textarea" }
  ],
  events: [
    { key: "category", label: "Category", type: "text" },
    { key: "title", label: "Event Title", type: "text" },
    { key: "location", label: "Location", type: "text" },
    { key: "date", label: "Date & Time (e.g. 2026-10-24T09:00)", type: "text" },
    { key: "price", label: "Display Price (e.g., ₦150,000 or Free)", type: "text" },
    { key: "img", label: "Event Flyer Image", type: "text" },
    { key: "seatsTotal", label: "Total Seats / Capacity", type: "number" },
    { key: "desc", label: "Brief Description", type: "textarea" },
    { key: "highlights", label: "Highlights / Bullet Points (one item per line)", type: "textarea" }
  ],
  products: [
    { key: "title", label: "Product Title", type: "text" },
    { key: "price", label: "Display Price (e.g., ₦49,900)", type: "text" },
    { key: "rawPrice", label: "Numeric Price (e.g., 49900)", type: "number" },
    { key: "img", label: "Image URL", type: "text" },
    { key: "desc", label: "Product Description", type: "textarea" },
    { key: "specs", label: "Specifications (one item per line)", type: "textarea" },
    { key: "external_url", label: "External Purchase Link (URL)", type: "text" },
    { key: "is_digital", label: "Is Digital Product (check if no shipping is needed)", type: "checkbox" }
  ],
  orders: []
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [adminUser, setAdminUser] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("quotes");
  const [items, setItems] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Form modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Change Password states
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Authentication check
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("knowxtra_admin_token");
      const user = localStorage.getItem("knowxtra_admin_user");
      if (!token) {
        router.push("/admin/login");
      } else {
        setAuthorized(true);
        setAdminUser(user || "Administrator");
      }
    }
  }, [router]);

  // Fetch items when tab changes
  useEffect(() => {
    if (authorized) {
      fetchItems();
    }
  }, [activeTab, authorized]);

  // Prefetch products for orders lookup
  useEffect(() => {
    if (authorized && productsList.length === 0) {
      fetch(`${API_BASE_URL}/api/products`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setProductsList(data);
        })
        .catch((err) => console.error("Error prefetching products:", err));
    }
  }, [authorized, productsList.length]);

  const getHeaders = () => {
    const token = localStorage.getItem("knowxtra_admin_token");
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    };
  };

  const fetchItems = async () => {
    setLoading(true);
    setError("");
    try {
      let url = `${API_BASE_URL}/api/${activeTab}`;
      let init: RequestInit = {};

      if (activeTab === "orders") {
        url = `${API_BASE_URL}/api/admin/orders`;
        init = { headers: getHeaders() };
      }

      const res = await fetch(url, init);
      if (!res.ok) throw new Error(`Failed to load ${activeTab}`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch items.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("knowxtra_admin_token");
    localStorage.removeItem("knowxtra_admin_user");
    router.push("/admin/login");
  };

  const openCreateForm = () => {
    const defaults: Record<string, any> = {};
    TAB_FIELDS[activeTab].forEach(f => {
      defaults[f.key] = f.type === "number" ? 0 : f.type === "checkbox" ? false : "";
    });
    setFormValues(defaults);
    setEditingId(null);
    setFormOpen(true);
  };

  const openEditForm = (item: any) => {
    const values: Record<string, any> = {};
    TAB_FIELDS[activeTab].forEach(f => {
      const val = item[f.key];
      if (Array.isArray(val)) {
        values[f.key] = val.join("\n");
      } else {
        values[f.key] = val !== undefined ? val : f.type === "checkbox" ? false : "";
      }
    });
    setFormValues(values);
    setEditingId(item.id);
    setFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Are you sure you want to delete this ${activeTab.slice(0, -1)}?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/${activeTab}/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      if (res.status === 401) {
        handleLogout();
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Delete request failed");
      }

      setItems(items.filter(item => item.id !== id));
    } catch (err: any) {
      alert(`Error deleting item: ${err.message}`);
    }
  };

  const compressAndUploadImage = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const imgElement = new Image();
        imgElement.src = event.target?.result as string;
        imgElement.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = imgElement.width;
          let height = imgElement.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }
          ctx.drawImage(imgElement, 0, 0, width, height);

          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error("Failed to compress image"));
              return;
            }
            resolve(uploadBlob(blob, file.name));
          }, "image/webp", 0.82);
        };
        imgElement.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const uploadBlob = async (blob: Blob, originalName: string) => {
    const token = localStorage.getItem("knowxtra_admin_token");
    const formData = new FormData();
    const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
    const newFile = new File([blob], `${baseName}.webp`, { type: "image/webp" });
    formData.append("image", newFile);

    const res = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      },
      body: formData
    });

    if (res.status === 401) {
      handleLogout();
      throw new Error("Session expired. Please log in again.");
    }

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to upload image");
    }

    return data.url;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Process payload
       const payload: Record<string, any> = {};
      TAB_FIELDS[activeTab].forEach(f => {
        const val = formValues[f.key];
        if (f.type === "number") {
          payload[f.key] = Number(val);
        } else if (f.type === "checkbox") {
          payload[f.key] = Boolean(val);
        } else if (f.key === "content" || f.key === "highlights" || f.key === "specs") {
          payload[f.key] = String(val)
            .split("\n")
            .map(s => s.trim())
            .filter(Boolean);
        } else {
          payload[f.key] = val;
        }
      });

      const url = editingId 
        ? `${API_BASE_URL}/api/${activeTab}/${editingId}`
        : `${API_BASE_URL}/api/${activeTab}`;

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.status === 401) {
        handleLogout();
        return;
      }

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.error || "Save request failed");
      }

      setFormOpen(false);
      fetchItems();
    } catch (err: any) {
      alert(`Error saving item: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!oldPassword || !newPassword || !confirmNewPassword) {
      setPasswordError("All fields are required");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/change-password`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to change password");
      }

      setPasswordSuccess("Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: any) {
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!authorized) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", color: "var(--text-muted)" }}>
        LOADING PORTAL CONSOLE...
      </div>
    );
  }

  return (
    <div style={{ paddingTop: "140px", paddingBottom: "80px" }}>
      <div className="container">
        
        {/* Header row */}
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "40px", 
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "20px"
        }}>
          <div>
            <h1 style={{ 
              fontFamily: "var(--font-serif), serif", 
              fontSize: "2.2rem", 
              fontWeight: 700,
              color: "var(--text-heading)",
              margin: 0
            }}>
              PORTAL CONSOLE
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              <User size={14} color="var(--primary-navy)" />
              <span>LOGGED IN AS: <strong style={{ color: "var(--text-heading)" }}>{adminUser.toUpperCase()}</strong></span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setPasswordError("");
                setPasswordSuccess("");
                setPasswordModalOpen(true);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(15, 22, 53, 0.06)",
                color: "var(--primary-navy)",
                border: "1px solid rgba(15, 22, 53, 0.15)",
                borderRadius: "8px",
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 600
              }}
            >
              <Key size={16} />
              <span>CHANGE PASSWORD</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(255, 69, 58, 0.12)",
                color: "#ff453a",
                border: "1px solid rgba(255, 69, 58, 0.3)",
                borderRadius: "8px",
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 600
              }}
            >
              <LogOut size={16} />
              <span>LOGOUT</span>
            </motion.button>
          </div>
        </div>

        {/* Tab row */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "30px", overflowX: "auto", paddingBottom: "5px" }}>
          {(["quotes", "articles", "events", "products", "orders"] as TabType[]).map((tab) => {
            const isActive = activeTab === tab;
            const Icon = tab === "quotes" ? MessageSquare : tab === "articles" ? FileText : tab === "events" ? Calendar : tab === "products" ? ShoppingBag : Package;
            return (
              <motion.button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: isActive ? "var(--primary-navy)" : "rgba(15, 22, 53, 0.04)",
                  color: isActive ? "#fff" : "var(--text-muted)",
                  border: `1px solid ${isActive ? "var(--primary-navy)" : "rgba(15, 22, 53, 0.1)"}`,
                  borderRadius: "8px",
                  padding: "12px 20px",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  whiteSpace: "nowrap"
                }}
              >
                <Icon size={16} />
                <span>{tab}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Console Action Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ 
            fontFamily: "var(--font-serif), serif", 
            fontSize: "1.3rem", 
            fontWeight: 700,
            color: "var(--text-heading)",
            margin: 0,
            textTransform: "uppercase",
            letterSpacing: "1px"
          }}>
            Manage {activeTab}
          </h3>
          {activeTab !== "orders" && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={openCreateForm}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(15, 22, 53, 0.06)",
                color: "var(--primary-navy)",
                border: "1px solid rgba(15, 22, 53, 0.18)",
                borderRadius: "8px",
                padding: "10px 18px",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 600
              }}
            >
              <Plus size={16} />
              <span>ADD NEW {activeTab.slice(0, -1).toUpperCase()}</span>
            </motion.button>
          )}
        </div>

        {/* Content list block */}
        <div style={{
          background: "rgba(243, 237, 227, 0.6)",
          border: "1px solid rgba(15, 22, 53, 0.1)",
          borderRadius: "12px",
          padding: "24px",
          minHeight: "300px"
        }}>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px", color: "var(--text-muted)" }}>
              FETCHING RECENT RECORDS...
            </div>
          ) : error ? (
            <div style={{ color: "#ff453a", textAlign: "center", padding: "40px" }}>{error}</div>
          ) : items.length === 0 ? (
            <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "80px 20px" }}>
              {activeTab === "orders" ? "NO ORDERS PLACED YET." : "NO RECORDS FOUND IN COLLECTION. CLICK THE BUTTON ABOVE TO UPLOAD A NEW ONE."}
            </div>
          ) : activeTab === "orders" ? (
            <OrdersView items={items} products={productsList} getHeaders={getHeaders} onRefresh={fetchItems} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}>
              {items.map((item) => (
                <div 
                  key={item.id} 
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.75)",
                    border: "1px solid rgba(15, 22, 53, 0.08)",
                    borderRadius: "8px",
                    gap: "20px",
                    width: "100%"
                  }}
                >
                  <div style={{ overflow: "hidden", flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--accent-gold)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
                      ID: #{item.id} {item.category ? `• ${item.category}` : ""}
                    </div>
                    <h4 style={{ 
                      fontSize: "1.1rem", 
                      fontWeight: 700, 
                      color: "var(--text-heading)", 
                      margin: "6px 0",
                      display: "-webkit-box",
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {item.title || item.text || "Untitled"}
                    </h4>
                    <p style={{ 
                      fontSize: "0.85rem", 
                      color: "var(--text-muted)", 
                      margin: 0,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {item.author ? `By ${item.author}` : item.location ? `Loc: ${item.location}` : item.desc || item.excerpt || ""}
                    </p>
                  </div>
                  
                  {/* Actions buttons */}
                  <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openEditForm(item)}
                      style={{
                        background: "rgba(15, 22, 53, 0.05)",
                        color: "var(--primary-navy)",
                        border: "1px solid rgba(15, 22, 53, 0.15)",
                        borderRadius: "6px",
                        padding: "8px 12px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "0.8rem",
                        fontWeight: 600
                      }}
                    >
                      <Edit2 size={14} />
                      <span>EDIT</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDelete(item.id)}
                      style={{
                        background: "rgba(255, 69, 58, 0.08)",
                        color: "#ff453a",
                        border: "1px solid rgba(255, 69, 58, 0.25)",
                        borderRadius: "6px",
                        padding: "8px 12px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "0.8rem",
                        fontWeight: 600
                      }}
                    >
                      <Trash2 size={14} />
                      <span>DELETE</span>
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload/Edit Modal */}
      <AnimatePresence>
        {formOpen && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(15, 22, 53, 0.4)",
            backdropFilter: "blur(6px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px"
          }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{
                width: "100%",
                maxWidth: "600px",
                maxHeight: "90vh",
                background: "rgba(243, 237, 227, 0.98)",
                border: "1px solid rgba(15, 22, 53, 0.2)",
                borderRadius: "16px",
                overflowY: "auto",
                boxShadow: "0 20px 50px rgba(15, 22, 53, 0.25)"
              }}
            >
              {/* Modal header */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "20px 24px",
                borderBottom: "1px solid rgba(15, 22, 53, 0.12)"
              }}>
                <h3 style={{ 
                  fontFamily: "var(--font-serif), serif", 
                  fontSize: "1.3rem", 
                  fontWeight: 700,
                  color: "var(--text-heading)",
                  margin: 0
                }}>
                  {editingId ? "EDIT RECORD" : "UPLOAD NEW RECORD"}
                </h3>
                <button 
                  onClick={() => setFormOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    padding: "4px"
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form contents */}
              <form onSubmit={handleFormSubmit} style={{ padding: "24px" }}>
                <div style={{ display: "grid", gap: "20px", marginBottom: "30px" }}>
                  {TAB_FIELDS[activeTab].map((field) => (
                    <div key={field.key}>
                      <label style={{
                        display: "block",
                        fontSize: "0.75rem",
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        color: "var(--text-muted)",
                        marginBottom: "8px"
                      }}>
                        {field.label}
                      </label>
                      {field.key === "img" ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {formValues[field.key] ? (
                            <div style={{
                              position: "relative",
                              width: "100%",
                              maxHeight: "220px",
                              borderRadius: "8px",
                              overflow: "hidden",
                              border: "1px solid var(--border-color)",
                              background: "#fff",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center"
                            }}>
                              <img 
                                src={formValues[field.key]} 
                                alt="Preview" 
                                style={{ 
                                  maxHeight: "218px", 
                                  maxWidth: "100%", 
                                  objectFit: "contain" 
                                }} 
                              />
                              <button
                                type="button"
                                onClick={() => setFormValues({ ...formValues, [field.key]: "" })}
                                style={{
                                  position: "absolute",
                                  top: "10px",
                                  right: "10px",
                                  background: "rgba(255, 69, 58, 0.9)",
                                  color: "#fff",
                                  border: "none",
                                  borderRadius: "50%",
                                  width: "30px",
                                  height: "30px",
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  cursor: "pointer",
                                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
                                }}
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <label style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              width: "100%",
                              height: "150px",
                              border: "2px dashed rgba(15, 22, 53, 0.2)",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.5)",
                              cursor: uploadingImage ? "not-allowed" : "pointer",
                              transition: "all 0.2s ease"
                            }}>
                              <div style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                color: "var(--text-muted)"
                              }}>
                                {uploadingImage ? (
                                  <>
                                    <motion.div
                                      animate={{ rotate: 360 }}
                                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                    >
                                      <Loader2 size={24} color="var(--primary-navy)" />
                                    </motion.div>
                                    <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>COMPRESSING & UPLOADING...</span>
                                  </>
                                ) : (
                                  <>
                                    <Upload size={24} color="var(--primary-navy)" />
                                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--primary-navy)" }}>
                                      SELECT OR DRAG IMAGE FILE
                                    </span>
                                    <span style={{ fontSize: "0.7rem" }}>
                                      Max 10MB • Resized & Optimized Automatically
                                    </span>
                                  </>
                                )}
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingImage}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  
                                  setUploadingImage(true);
                                  setUploadError("");
                                  try {
                                    const uploadedUrl = await compressAndUploadImage(file);
                                    setFormValues({ ...formValues, [field.key]: uploadedUrl });
                                  } catch (err: any) {
                                    setUploadError(err.message || "Failed to upload image");
                                  } finally {
                                    setUploadingImage(false);
                                  }
                                }}
                                style={{ display: "none" }}
                              />
                            </label>
                          )}
                          {uploadError && (
                            <div style={{ color: "#ff453a", fontSize: "0.8rem", fontWeight: 500 }}>
                              {uploadError}
                            </div>
                          )}
                        </div>
                      ) : field.type === "textarea" ? (
                        <textarea
                          required
                          value={formValues[field.key] || ""}
                          onChange={(e) => setFormValues({ ...formValues, [field.key]: e.target.value })}
                          rows={field.key === "content" || field.key === "highlights" || field.key === "specs" ? 6 : 3}
                          style={{
                            width: "100%",
                            background: "rgba(255, 255, 255, 0.85)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "8px",
                            padding: "12px",
                            color: "var(--text-main)",
                            fontSize: "0.95rem",
                            outline: "none",
                            resize: "vertical",
                            fontFamily: "inherit"
                          }}
                        />
                      ) : field.type === "checkbox" ? (
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0" }}>
                          <input
                            type="checkbox"
                            id={`field-${field.key}`}
                            checked={!!formValues[field.key]}
                            onChange={(e) => setFormValues({ ...formValues, [field.key]: e.target.checked })}
                            style={{
                              width: "20px",
                              height: "20px",
                              cursor: "pointer",
                              accentColor: "var(--primary-navy)"
                            }}
                          />
                          <label htmlFor={`field-${field.key}`} style={{ fontSize: "0.95rem", color: "var(--text-main)", cursor: "pointer", userSelect: "none" }}>
                            Confirm
                          </label>
                        </div>
                      ) : (
                        <input
                          required
                          type={field.type}
                          value={formValues[field.key] !== undefined ? formValues[field.key] : ""}
                          onChange={(e) => setFormValues({ ...formValues, [field.key]: e.target.value })}
                          style={{
                            width: "100%",
                            background: "rgba(255, 255, 255, 0.85)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "8px",
                            padding: "12px 16px",
                            color: "var(--text-main)",
                            fontSize: "0.95rem",
                            outline: "none"
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Submit buttons */}
                <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    style={{
                      background: "rgba(15, 22, 53, 0.05)",
                      color: "var(--text-main)",
                      border: "1px solid rgba(15, 22, 53, 0.15)",
                      borderRadius: "8px",
                      padding: "12px 20px",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      background: "var(--primary-navy)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      padding: "12px 24px",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      cursor: submitting ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <Save size={16} />
                    <span>{submitting ? "SAVING..." : "SAVE CHANGES"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Change Password Modal */}
        {passwordModalOpen && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.4)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 99999,
            padding: "20px"
          }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              style={{
                background: "#f3ede3",
                borderRadius: "16px",
                width: "100%",
                maxWidth: "480px",
                boxShadow: "0 24px 48px rgba(0,0,0,0.15)",
                border: "1px solid rgba(15, 22, 53, 0.12)",
                padding: "32px",
                display: "flex",
                flexDirection: "column",
                gap: "24px"
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Lock size={20} color="var(--primary-navy)" />
                  <h3 style={{
                    fontFamily: "var(--font-serif), serif",
                    fontSize: "1.4rem",
                    margin: 0,
                    color: "var(--text-heading)"
                  }}>
                    Change Password
                  </h3>
                </div>
                <button
                  onClick={() => setPasswordModalOpen(false)}
                  style={{
                    background: "rgba(15, 22, 53, 0.05)",
                    border: "none",
                    borderRadius: "50%",
                    padding: "6px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {passwordError && (
                  <div style={{
                    background: "rgba(255, 69, 58, 0.1)",
                    border: "1px solid rgba(255, 69, 58, 0.3)",
                    color: "#ff453a",
                    borderRadius: "8px",
                    padding: "12px",
                    fontSize: "0.9rem",
                    fontWeight: 500
                  }}>
                    {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div style={{
                    background: "rgba(52, 199, 89, 0.1)",
                    border: "1px solid rgba(52, 199, 89, 0.3)",
                    color: "#30d158",
                    borderRadius: "8px",
                    padding: "12px",
                    fontSize: "0.9rem",
                    fontWeight: 500
                  }}>
                    {passwordSuccess}
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Current Password */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--primary-navy)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      style={{
                        width: "100%",
                        background: "rgba(255, 255, 255, 0.85)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "8px",
                        padding: "12px 16px",
                        color: "var(--text-main)",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    />
                  </div>

                  {/* New Password */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--primary-navy)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{
                        width: "100%",
                        background: "rgba(255, 255, 255, 0.85)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "8px",
                        padding: "12px 16px",
                        color: "var(--text-main)",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    />
                  </div>

                  {/* Confirm New Password */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--primary-navy)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      style={{
                        width: "100%",
                        background: "rgba(255, 255, 255, 0.85)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "8px",
                        padding: "12px 16px",
                        color: "var(--text-main)",
                        fontSize: "0.95rem",
                        outline: "none"
                      }}
                    />
                  </div>
                </div>

                {/* Footer Buttons */}
                <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(false)}
                    style={{
                      background: "rgba(15, 22, 53, 0.05)",
                      color: "var(--text-main)",
                      border: "1px solid rgba(15, 22, 53, 0.15)",
                      borderRadius: "8px",
                      padding: "12px 20px",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    style={{
                      background: "var(--primary-navy)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      padding: "12px 24px",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      cursor: passwordLoading ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    {passwordLoading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        >
                          <Loader2 size={16} />
                        </motion.div>
                        <span>UPDATING...</span>
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        <span>UPDATE PASSWORD</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface OrdersViewProps {
  items: any[];
  products: any[];
  getHeaders: () => Record<string, string>;
  onRefresh: () => void;
}

function OrdersView({ items, products, getHeaders, onRefresh }: OrdersViewProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handlePaymentStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/payment-status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ payment_status: newStatus })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to update payment status");
      }
      onRefresh();
    } catch (err: any) {
      alert(err.message || "An error occurred");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleShippingStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/shipping-status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ shipping_status: newStatus })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to update shipping status");
      }
      onRefresh();
    } catch (err: any) {
      alert(err.message || "An error occurred");
    } finally {
      setUpdatingId(null);
    }
  };

  const getProductTitle = (prodId: number) => {
    const p = products.find((prod) => prod.id === prodId);
    return p ? p.title : `Product ID: #${prodId}`;
  };

  const formatAmount = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString()}`;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}>
      {items.map((order) => {
        const isDigital = order.shipping_status === "n/a";
        const dateStr = order.created_at ? new Date(order.created_at).toLocaleDateString("en-NG", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }) : "Unknown Date";

        return (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "rgba(255, 255, 255, 0.85)",
              border: "1px solid rgba(15, 22, 53, 0.08)",
              borderRadius: "12px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.02)",
              position: "relative"
            }}
          >
            {/* Top row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--accent-gold)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
                  REF: {order.reference}
                </span>
                <h4 style={{ margin: "4px 0", color: "var(--primary-navy)", fontSize: "1.15rem", fontWeight: 700 }}>
                  {getProductTitle(order.product_id)}
                </h4>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  Quantity: <strong style={{ color: "var(--primary-navy)" }}>{order.quantity}</strong> • {dateStr}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary-navy)" }}>
                  {formatAmount(order.amount)}
                </span>
                {updatingId === order.id && (
                  <span style={{ fontSize: "0.75rem", color: "var(--accent-gold)", display: "flex", alignItems: "center", gap: "4px" }}>
                    <Loader2 size={12} style={{ animation: "spin 1.5s linear infinite", display: "inline-block" }} /> updating...
                  </span>
                )}
              </div>
            </div>

            <hr style={{ border: "none", borderTop: "1px solid rgba(15, 22, 53, 0.06)", margin: 0 }} />

            {/* Middle Section: Customer & Delivery Info */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
              {/* Customer Column */}
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: "6px" }}>
                  Customer
                </div>
                <div style={{ fontSize: "0.9rem", color: "var(--text-heading)", fontWeight: 700 }}>
                  {order.first_name} {order.last_name}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{order.email}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{order.phone}</div>
              </div>

              {/* Delivery Column */}
              <div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: "6px" }}>
                  Delivery Address
                </div>
                {isDigital ? (
                  <span style={{ display: "inline-block", background: "rgba(128, 128, 128, 0.1)", color: "gray", padding: "4px 10px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: 600 }}>
                    Digital Product (No Shipping)
                  </span>
                ) : (
                  <div style={{ fontSize: "0.85rem", color: "var(--text-heading)", lineHeight: "1.4" }}>
                    {order.address}<br />
                    {order.city}, {order.state}
                  </div>
                )}
              </div>
            </div>

            <hr style={{ border: "none", borderTop: "1px solid rgba(15, 22, 53, 0.06)", margin: 0 }} />

            {/* Bottom Section: Status Adjustments */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center" }}>
              {/* Payment Status Dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  Payment Status:
                </span>
                <select
                  value={order.payment_status}
                  onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                  disabled={updatingId === order.id}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "6px",
                    border: "1px solid rgba(15, 22, 53, 0.12)",
                    background: order.payment_status === "paid" ? "rgba(16, 185, 129, 0.1)" : order.payment_status === "failed" ? "rgba(239, 68, 68, 0.1)" : "rgba(245, 158, 11, 0.1)",
                    color: order.payment_status === "paid" ? "#10B981" : order.payment_status === "failed" ? "#EF4444" : "#D97706",
                    fontWeight: 600,
                    outline: "none",
                    cursor: "pointer"
                  }}
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              {/* Shipping Status Dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  Shipping Status:
                </span>
                <select
                  value={order.shipping_status}
                  onChange={(e) => handleShippingStatusChange(order.id, e.target.value)}
                  disabled={isDigital || updatingId === order.id}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "6px",
                    border: "1px solid rgba(15, 22, 53, 0.12)",
                    background: isDigital ? "rgba(128, 128, 128, 0.1)" : order.shipping_status === "delivered" ? "rgba(16, 185, 129, 0.1)" : order.shipping_status === "shipped" ? "rgba(59, 130, 246, 0.1)" : "rgba(245, 158, 11, 0.1)",
                    color: isDigital ? "gray" : order.shipping_status === "delivered" ? "#10B981" : order.shipping_status === "shipped" ? "#3B82F6" : "#D97706",
                    fontWeight: 600,
                    outline: "none",
                    cursor: isDigital ? "not-allowed" : "pointer"
                  }}
                >
                  {isDigital ? (
                    <option value="n/a">N/A</option>
                  ) : (
                    <>
                      <option value="pending">Pending</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
