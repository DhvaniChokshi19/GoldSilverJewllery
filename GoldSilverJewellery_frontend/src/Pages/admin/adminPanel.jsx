import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../api/axios";
import { CARD_STYLES, INPUT_CLS } from "./adminConstants";
import {
  Toast,
  Spinner,
  Badge,
  Breadcrumb,
  Label,
  SaveCancel,
  SingleImageUploadField,
} from "./AdminPrimitives";
import { Rates10gModal, RatesPanel } from "./RatesManager";

const EMPTY_COLLECTION = { name: "", isVisible: true };
const EMPTY_CATEGORY = { name: "", label: "", isVisible: true, order: 0 };
const EMPTY_SUBCATEGORY = { name: "", label: "", isVisible: true };
const EMPTY_PRODUCT = {
  name: "",
  label: "",
  productCode: "",
  weight: "",
  price: "",
  isVisible: true,
  isFeatured: false,
  isBestseller: false,
};

// 1. COLLECTIONS PANEL
function CollectionsPanel({ onSelect, showToast }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [form, setForm] = useState(EMPTY_COLLECTION);

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/api/collections/admin/all");
      if (data.success) setList(data.data);
    } catch {
      showToast("Failed to load collections", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };
  const openNew = () => {
    setForm(EMPTY_COLLECTION);
    setEditingId(null);
    setShowForm(true);
  };
  const openEdit = (c) => {
    setForm({ name: c.name, isVisible: c.isVisible });
    setEditingId(c._id);
    setShowForm(true);
  };
  const cancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/collections/${editingId}` : "/api/collections";
      const { data } = await axiosInstance[editingId ? "put" : "post"](url, form);
      if (data.success) {
        showToast(editingId ? "Updated!" : "Created!");
        cancel();
        load();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleVis = async (id) => {
    try {
      const { data } = await axiosInstance.patch(`/api/collections/${id}/toggle-visibility`);
      if (data.success) {
        setList((p) =>
          p.map((c) => (c._id === id ? { ...c, isVisible: data.data.isVisible } : c))
        );
        showToast("Updated");
      }
    } catch {
      showToast("Failed", "error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete collection and ALL its data?")) return;
    try {
      const { data } = await axiosInstance.delete(`/api/collections/${id}`);
      if (data.success) {
        showToast("Deleted");
        load();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    }
  };

  const handleSeed = async () => {
    if (!window.confirm("Ensure standard Gold & Silver collections exist?")) return;
    setSeeding(true);
    try {
      const { data } = await axiosInstance.post("/api/collections/seed");
      if (data.success) {
        showToast(data.message || "Collections ensured!");
        load();
      } else {
        showToast(data.message || "Failed to populate list", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error populating list", "error");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-normal text-[#1c1917]">Collections</h2>
          <p className="text-xs mt-0.5 text-[#6b635b]">Gold, Silver, Platinum…</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#f5ead2] text-[#1c1917] hover:bg-[#efe0bd] border border-[#dfc9a0] transition disabled:opacity-50"
          >
            {seeding ? "Populating..." : "⚡ Ensure Default Collections"}
          </button>
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition"
            style={{ background: "#854d0e" }}
          >
            + New Collection
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md border border-[#f0e6d3] p-6 mb-6">
          <h3 className="font-semibold mb-4 text-[#1c1917]">
            {editingId ? "Edit" : "New"} Collection
          </h3>
          <form onSubmit={onSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1">
              <Label text="Name *" />
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                required
                placeholder="e.g. Gold"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="isVisible"
                id="col-vis"
                checked={form.isVisible}
                onChange={onChange}
                className="w-4 h-4 accent-[#854d0e]"
              />
              <label htmlFor="col-vis" className="text-sm text-[#1c1917]">
                Visible on storefront
              </label>
            </div>
            <SaveCancel saving={saving} editingId={editingId} onCancel={cancel} label="Collection" />
          </form>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {list.map((col, i) => {
            const s = CARD_STYLES[i % CARD_STYLES.length];
            return (
              <div key={col._id} className={`${s.bg} rounded-2xl p-5 flex flex-col gap-3 shadow-sm`}>
                <div className="flex items-center justify-between">
                  <p className={`font-bold text-xl ${s.text}`}>{col.name}</p>
                  <Badge visible={col.isVisible} onToggle={() => toggleVis(col._id)} />
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1c1917]/80 flex-wrap">
                  <span className="bg-white/60 px-2.5 py-1 rounded-lg">
                    📂 {col.categoryCount ?? 0} Categories
                  </span>
                  <span className="bg-white/60 px-2.5 py-1 rounded-lg">
                    📁 {col.subCategoryCount ?? 0} Sub Categories
                  </span>
                  <span className="bg-white/60 px-2.5 py-1 rounded-lg">
                    📦 {col.productCount ?? 0} Products
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap mt-1">
                  <button
                    type="button"
                    onClick={() => onSelect(col)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/80 hover:bg-white text-[#1c1917] transition"
                  >
                    📂 Categories
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(col)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/60 border border-white/60 text-[#292524] hover:bg-white transition"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => del(col._id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/60 border border-red-200 text-red-600 hover:bg-red-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
          {list.length === 0 && (
            <div className="col-span-2 text-center py-16 text-[#cdb07c]">
              <p className="text-4xl mb-2">💎</p>
              <p>No collections yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 2. CATEGORIES PANEL
function CategoriesPanel({ collection, onSelect, onBack, showToast }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [existing, setExisting] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/api/categories/admin/by-collection/${collection._id}`);
      if (data.success) setList(data.data);
    } catch {
      showToast("Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }, [collection._id, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };
  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setImageFile(f);
    setPreview(URL.createObjectURL(f));
  };
  const clearImg = () => {
    setImageFile(null);
    setPreview("");
    setExisting("");
  };
  const openNew = () => {
    setForm(EMPTY_CATEGORY);
    clearImg();
    setEditingId(null);
    setShowForm(true);
  };
  const openEdit = (c) => {
    setForm({ name: c.name, label: c.label, isVisible: c.isVisible, order: c.order });
    setImageFile(null);
    setPreview("");
    setExisting(c.imageUrl || "");
    setEditingId(c._id);
    setShowForm(true);
  };
  const cancel = () => {
    setShowForm(false);
    setEditingId(null);
    clearImg();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("collectionId", collection._id);
      fd.append("name", form.name);
      fd.append("label", form.label);
      fd.append("isVisible", String(form.isVisible));
      fd.append("order", String(form.order));
      if (imageFile) fd.append("image", imageFile);
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
      const { data } = await axiosInstance[editingId ? "put" : "post"](url, fd);
      if (data.success) {
        showToast(editingId ? "Updated!" : "Created!");
        cancel();
        load();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleVis = async (id) => {
    try {
      const { data } = await axiosInstance.patch(`/api/categories/${id}/toggle-visibility`);
      if (data.success) {
        setList((p) =>
          p.map((c) => (c._id === id ? { ...c, isVisible: data.data.isVisible } : c))
        );
        showToast("Updated");
      }
    } catch {
      showToast("Failed", "error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete category and all its subcategories & products?")) return;
    try {
      const { data } = await axiosInstance.delete(`/api/categories/${id}`);
      if (data.success) {
        showToast("Deleted");
        load();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    }
  };

  const imgSrc = preview || existing;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl text-sm border border-[#e6dccb] text-[#854d0e] hover:bg-[#faf8f5] transition"
        >
          ← Back
        </button>
        <div>
          <Breadcrumb steps={[{ label: "Collections", onClick: onBack }, { label: collection.name }]} />
          <p className="text-xs text-[#6b635b]">Chains, Earrings, Bangles…</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="ml-auto px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition"
          style={{ background: "#854d0e" }}
        >
          + New Category
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md border border-[#f0e6d3] p-6 mb-6">
          <h3 className="font-semibold mb-4 text-[#1c1917]">
            {editingId ? "Edit" : "New"} Category under "{collection.name}"
          </h3>
          <form onSubmit={onSubmit} className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <Label text="Name *" />
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                required
                placeholder="Chains"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Label *" />
              <input
                name="label"
                value={form.label}
                onChange={onChange}
                required
                placeholder="Elegant"
                className={INPUT_CLS}
              />
            </div>
            <SingleImageUploadField
              inputId="cat-img"
              label="Category Image"
              imageFile={imageFile}
              preview={preview}
              existing={existing}
              onSelectFile={onFile}
              onClear={clearImg}
            />
            <div className="flex items-center gap-3 mt-5">
              <input
                type="checkbox"
                name="isVisible"
                id="cat-vis"
                checked={form.isVisible}
                onChange={onChange}
                className="w-4 h-4 accent-[#854d0e]"
              />
              <label htmlFor="cat-vis" className="text-sm text-[#1c1917]">
                Visible on storefront
              </label>
            </div>
            <div className="col-span-2">
              <Label text="Card Preview" />
              <div className="mt-2 rounded-3xl flex items-center justify-between px-6 py-4 max-w-xs shadow-sm bg-[#f5ead2]">
                <div className="text-[#1c1917]">
                  <p className="text-xs opacity-70">{form.label || "Label"}</p>
                  <p className="text-base font-bold">{form.name || "Name"}</p>
                </div>
                {imgSrc && <img src={imgSrc} alt="" className="w-14 h-14 rounded-xl object-cover" />}
              </div>
            </div>
            <SaveCancel saving={saving} editingId={editingId} onCancel={cancel} label="Category" />
          </form>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-[#f0e6d3]">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#fef3c7" }}>
                {["Preview", "Name / Label", "No. of Sub Category", "No. of Products", "Visible", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3.5 text-xs font-semibold text-[#6b4a1f] uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {list.map((cat) => (
                <tr
                  key={cat._id}
                  className={`border-t border-[#f8f4ec] hover:bg-[#faf8f5] transition ${
                    !cat.isVisible ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-5 py-3">
                    <div className="rounded-xl flex items-center gap-2 px-3 py-2 w-36">
                      {cat.imageUrl && (
                        <img src={cat.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover" />
                      )}
                      <div className="text-[#1c1917]">
                        <p className="text-[10px] opacity-70">{cat.label}</p>
                        <p className="text-xs font-bold">{cat.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#1c1917]">{cat.name}</p>
                    <p className="text-xs text-[#a07d4e]">{cat.label}</p>
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#1c1917]">
                    {cat.subCategoryCount ?? 0}
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#1c1917]">
                    {cat.productCount ?? 0}
                  </td>
                  <td className="px-5 py-3">
                    <Badge visible={cat.isVisible} onToggle={() => toggleVis(cat._id)} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onSelect(cat)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#faf7f2] border border-[#e6dccb] text-[#854d0e] hover:bg-[#f0e6d3] transition"
                      >
                        📂 SubCategories
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#e6dccb] text-[#292524] hover:bg-[#faf8f5] transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => del(cat._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-[#dfc9a0]">
                    No categories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// 3. SUBCATEGORIES PANEL
function SubCategoriesPanel({ collection, category, onSelectSub, onAddProduct, onBack, showToast }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_SUBCATEGORY);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [existing, setExisting] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/api/subcategories/admin/by-category/${category._id}`);
      if (data.success) setList(data.data);
    } catch {
      showToast("Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }, [category._id, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };
  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setImageFile(f);
    setPreview(URL.createObjectURL(f));
  };
  const clearImg = () => {
    setImageFile(null);
    setPreview("");
    setExisting("");
  };
  const openNew = () => {
    setForm(EMPTY_SUBCATEGORY);
    clearImg();
    setEditingId(null);
    setShowForm(true);
  };
  const openEdit = (s) => {
    setForm({ name: s.name, label: s.label || "", isVisible: s.isVisible });
    setImageFile(null);
    setPreview("");
    setExisting(s.imageUrl || "");
    setEditingId(s._id);
    setShowForm(true);
  };
  const cancel = () => {
    setShowForm(false);
    setEditingId(null);
    clearImg();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("collectionId", collection._id);
      fd.append("categoryId", category._id);
      fd.append("name", form.name);
      fd.append("label", form.label);
      fd.append("isVisible", String(form.isVisible));
      if (imageFile) fd.append("image", imageFile);
      const url = editingId ? `/api/subcategories/${editingId}` : "/api/subcategories";
      const { data } = await axiosInstance[editingId ? "put" : "post"](url, fd);
      if (data.success) {
        showToast(editingId ? "Updated!" : "Created!");
        cancel();
        load();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleVis = async (id) => {
    try {
      const { data } = await axiosInstance.patch(`/api/subcategories/${id}/toggle-visibility`);
      if (data.success) {
        setList((p) =>
          p.map((s) => (s._id === id ? { ...s, isVisible: data.data.isVisible } : s))
        );
        showToast("Updated");
      }
    } catch {
      showToast("Failed", "error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete subcategory and its products?")) return;
    try {
      const { data } = await axiosInstance.delete(`/api/subcategories/${id}`);
      if (data.success) {
        showToast("Deleted");
        load();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    }
  };

  const imgSrc = preview || existing;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl text-sm border border-[#e6dccb] text-[#854d0e] hover:bg-[#faf8f5] transition"
        >
          ← Back
        </button>
        <div>
          <Breadcrumb
            steps={[
              {
                label: "Collections",
                onClick: () => {
                  onBack();
                  onBack();
                },
              },
              { label: collection.name, onClick: onBack },
              { label: category.name },
            ]}
          />
          <p className="text-xs text-[#6b635b]">Lightweight Chains, Ball Chains…</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => onAddProduct(null)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-[#dfc9a0] text-[#292524] hover:bg-[#faf8f5] transition"
          >
            📦 Add Product to Category
          </button>
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition"
            style={{ background: "#854d0e" }}
          >
            + New SubCategory
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md border border-[#f0e6d3] p-6 mb-6">
          <h3 className="font-semibold mb-4 text-[#1c1917]">
            {editingId ? "Edit" : "New"} SubCategory under "{category.name}"
          </h3>
          <form onSubmit={onSubmit} className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <Label text="Name *" />
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                required
                placeholder="e.g. Lightweight Chains"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Label" />
              <input
                name="label"
                value={form.label}
                onChange={onChange}
                placeholder="e.g. Delicate"
                className={INPUT_CLS}
              />
            </div>
            <SingleImageUploadField
              inputId="sub-img"
              label="SubCategory Image"
              imageFile={imageFile}
              preview={preview}
              existing={existing}
              onSelectFile={onFile}
              onClear={clearImg}
            />
            <div className="flex items-center gap-3 mt-5">
              <input
                type="checkbox"
                name="isVisible"
                id="sub-vis"
                checked={form.isVisible}
                onChange={onChange}
                className="w-4 h-4 accent-[#854d0e]"
              />
              <label htmlFor="sub-vis" className="text-sm text-[#1c1917]">
                Visible on storefront
              </label>
            </div>
            <div className="col-span-2">
              <Label text="Card Preview" />
              <div className="mt-2 rounded-3xl flex items-center justify-between px-6 py-4 max-w-xs shadow-sm bg-[#f5ead2]">
                <div className="text-[#1c1917]">
                  <p className="text-xs opacity-70">{form.label || "Label"}</p>
                  <p className="text-base font-bold">{form.name || "Name"}</p>
                </div>
                {imgSrc && <img src={imgSrc} alt="" className="w-14 h-14 rounded-xl object-cover" />}
              </div>
            </div>
            <SaveCancel saving={saving} editingId={editingId} onCancel={cancel} label="SubCategory" />
          </form>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-[#f0e6d3]">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#fef3c7" }}>
                {["Preview", "Name / Label", "No. of Products", "Visible", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3.5 text-xs font-semibold text-[#6b4a1f] uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((sub) => (
                <tr
                  key={sub._id}
                  className={`border-t border-[#f8f4ec] hover:bg-[#faf8f5] transition ${
                    !sub.isVisible ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-5 py-3">
                    <div className="rounded-xl flex items-center gap-2 px-3 py-2 w-36">
                      {sub.imageUrl && (
                        <img src={sub.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover" />
                      )}
                      <div className="text-[#1c1917]">
                        <p className="text-[10px] opacity-70">{sub.label}</p>
                        <p className="text-xs font-bold">{sub.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#1c1917]">{sub.name}</p>
                    <p className="text-xs text-[#a07d4e]">{sub.label}</p>
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#1c1917]">
                    {sub.productCount ?? 0}
                  </td>
                  <td className="px-5 py-3">
                    <Badge visible={sub.isVisible} onToggle={() => toggleVis(sub._id)} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onSelectSub(sub)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#faf7f2] border border-[#e6dccb] text-[#854d0e] hover:bg-[#f0e6d3] transition"
                      >
                        📦 Products
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(sub)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#e6dccb] text-[#292524] hover:bg-[#faf8f5] transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => del(sub._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-[#dfc9a0]">
                    No subcategories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// 4. PRODUCTS PANEL
function ProductsPanel({ collection, category, subCategory, onBack, showToast }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [keepImages, setKeepImages] = useState([]);
  const fileRef = useRef(null);

  const apiUrl = subCategory
    ? `/api/products/admin/by-subcategory/${subCategory._id}`
    : `/api/products/admin/by-category/${category._id}`;

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(apiUrl);
      if (data.success) setList(data.data);
    } catch {
      showToast("Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const revokePreviews = (urls) => {
    urls.forEach((url) => URL.revokeObjectURL(url));
  };

  useEffect(() => {
    return () => revokePreviews(newPreviews);
  }, [newPreviews]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const onFiles = (e) => {
    const picked = Array.from(e.target.files);
    if (keepImages.length + newFiles.length + picked.length > 5) {
      showToast("Max 5 images", "error");
      return;
    }
    setNewFiles((p) => [...p, ...picked]);
    setNewPreviews((p) => [...p, ...picked.map((f) => URL.createObjectURL(f))]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeNew = (i) => {
    setNewFiles((p) => p.filter((_, j) => j !== i));
    setNewPreviews((p) => {
      if (p[i]) URL.revokeObjectURL(p[i]);
      return p.filter((_, j) => j !== i);
    });
  };

  const removeExisting = (url) => setKeepImages((p) => p.filter((u) => u !== url));
  const totalImgs = keepImages.length + newFiles.length;

  const openNew = () => {
    setForm(EMPTY_PRODUCT);
    setNewFiles([]);
    setNewPreviews([]);
    setKeepImages([]);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      label: p.label || "",
      productCode: p.productCode || "",
      weight: p.weight || "",
      price: p.price,
      isVisible: p.isVisible,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
    });
    setNewFiles([]);
    setNewPreviews([]);
    setKeepImages(p.images || []);
    setEditingId(p._id);
    setShowForm(true);
  };

  const cancel = () => {
    setShowForm(false);
    setEditingId(null);
    setNewFiles([]);
    setNewPreviews([]);
    setKeepImages([]);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (totalImgs === 0) {
      showToast("Upload at least 1 image", "error");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("collectionId", collection._id);
      fd.append("categoryId", category._id);
      fd.append("subCategoryId", subCategory ? subCategory._id : "");
      fd.append("name", form.name);
      fd.append("label", form.label);
      fd.append("productCode", form.productCode);
      fd.append("weight", form.weight);
      fd.append("price", form.price);
      fd.append("isVisible", String(form.isVisible));
      fd.append("isFeatured", String(form.isFeatured));
      fd.append("isBestseller", String(form.isBestseller));
      if (editingId) fd.append("keepImages", JSON.stringify(keepImages));
      newFiles.forEach((f) => fd.append("images", f));
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const { data } = await axiosInstance[editingId ? "put" : "post"](url, fd);
      if (data.success) {
        showToast(editingId ? "Updated!" : "Created!");
        cancel();
        load();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleVis = async (id) => {
    try {
      const { data } = await axiosInstance.patch(`/api/products/${id}/toggle-visibility`);
      if (data.success) {
        setList((p) =>
          p.map((x) => (x._id === id ? { ...x, isVisible: data.data.isVisible } : x))
        );
        showToast("Updated");
      }
    } catch {
      showToast("Failed", "error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      const { data } = await axiosInstance.delete(`/api/products/${id}`);
      if (data.success) {
        showToast("Deleted");
        load();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl text-sm border border-[#e6dccb] text-[#854d0e] hover:bg-[#faf8f5] transition"
        >
          ← Back
        </button>
        <div>
          <Breadcrumb
            steps={[
              { label: collection.name },
              { label: category.name, onClick: onBack },
              subCategory ? { label: subCategory.name } : { label: "Direct Products" },
            ]}
          />
          <p className="text-xs mt-0.5 text-[#6b635b]">
            {list.length} product{list.length !== 1 ? "s" : ""}
            {subCategory ? ` in "${subCategory.name}"` : ` directly in "${category.name}"`}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="ml-auto px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition"
          style={{ background: "#854d0e" }}
        >
          + New Product
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md border border-[#f0e6d3] p-6 mb-6">
          <h3 className="font-semibold mb-4 text-[#1c1917]">
            {editingId ? "Edit" : "New"} Product in "{subCategory ? subCategory.name : category.name}"
          </h3>
          <form onSubmit={onSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1">
              <Label text="Product Name *" />
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                required
                placeholder="e.g. 22K Gold Rope Chain"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Label / Tag" />
              <input
                name="label"
                value={form.label}
                onChange={onChange}
                placeholder="New Arrival"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Product Code (SKU)" />
              <input
                name="productCode"
                value={form.productCode}
                onChange={onChange}
                placeholder="GLD-CH-001"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Weight" />
              <input
                name="weight"
                value={form.weight}
                onChange={onChange}
                placeholder="8.5g"
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label text="Price (₹) *" />
              <input
                name="price"
                value={form.price}
                onChange={onChange}
                required
                placeholder="45000"
                className={INPUT_CLS}
              />
            </div>

            <div className="col-span-2 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label text={`Images (${totalImgs}/5)`} />
                {totalImgs >= 5 && <span className="text-xs text-red-400">Max 5 reached</span>}
              </div>
              {keepImages.length > 0 && (
                <div>
                  <p className="text-xs text-[#a07d4e] mb-1">Saved — hover to remove</p>
                  <div className="flex gap-2 flex-wrap">
                    {keepImages.map((url, i) => (
                      <div key={url} className="relative group">
                        <img
                          src={url}
                          alt={`Product ${i + 1}`}
                          className="w-20 h-20 rounded-xl object-cover border border-[#e6dccb]"
                        />
                        <button
                          type="button"
                          onClick={() => removeExisting(url)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {newPreviews.length > 0 && (
                <div>
                  <p className="text-xs text-green-600 mb-1">New images</p>
                  <div className="flex gap-2 flex-wrap">
                    {newPreviews.map((src, i) => (
                      <div key={src} className="relative group">
                        <img
                          src={src}
                          alt={`Preview ${i + 1}`}
                          className="w-20 h-20 rounded-xl object-cover border border-green-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeNew(i)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {totalImgs < 5 && (
                <label
                  htmlFor="prod-imgs"
                  className="flex flex-col items-center justify-center border-2 border-dashed border-[#e6dccb] rounded-xl py-5 cursor-pointer hover:border-[#cdb07c] hover:bg-[#faf8f5] transition"
                >
                  <span className="text-2xl mb-1">🖼️</span>
                  <span className="text-sm font-medium text-[#854d0e]">Click to add images</span>
                  <span className="text-xs text-[#a07d4e] mt-0.5">
                    {5 - totalImgs} slot{5 - totalImgs !== 1 ? "s" : ""} remaining
                  </span>
                </label>
              )}
              <input
                id="prod-imgs"
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={onFiles}
                className="hidden"
              />
            </div>

            <div className="col-span-2 flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isVisible"
                  checked={form.isVisible}
                  onChange={onChange}
                  className="w-4 h-4 accent-[#854d0e]"
                />
                <span className="text-sm text-[#1c1917]">Visible</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={onChange}
                  className="w-4 h-4 accent-[#854d0e]"
                />
                <span className="text-sm text-[#1c1917]">⭐ Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isBestseller"
                  checked={form.isBestseller}
                  onChange={onChange}
                  className="w-4 h-4 accent-[#854d0e]"
                />
                <span className="text-sm text-[#1c1917]">🔥 Bestseller</span>
              </label>
            </div>
            <SaveCancel saving={saving} editingId={editingId} onCancel={cancel} label="Product" />
          </form>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4">
          {list.map((prod) => (
            <div
              key={prod._id}
              className={`bg-white rounded-2xl shadow-sm border border-[#f0e6d3] p-5 flex gap-4 ${
                !prod.isVisible ? "opacity-60" : ""
              }`}
            >
              <div className="flex-shrink-0">
                {prod.images?.[0] ? (
                  <img
                    src={prod.images[0]}
                    alt=""
                    className="w-24 h-24 rounded-xl object-cover border border-[#f0e6d3]"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-[#faf7f2] flex items-center justify-center text-4xl">
                    💍
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-semibold text-[#1c1917]">{prod.name}</p>
                    {prod.label && <p className="text-xs text-[#a07d4e] mt-0.5">{prod.label}</p>}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {prod.isBestseller && (
                      <span className="px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-600 font-semibold">
                        🔥
                      </span>
                    )}
                    {prod.isFeatured && (
                      <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-semibold">
                        ⭐
                      </span>
                    )}
                    <Badge visible={prod.isVisible} onToggle={() => toggleVis(prod._id)} />
                  </div>
                </div>
                <div className="flex gap-4 mt-2 flex-wrap text-xs text-[#854d0e]">
                  <span className="font-semibold text-sm text-[#1c1917]">₹{prod.price}</span>
                  {prod.weight && <span>⚖ {prod.weight}</span>}
                  {prod.productCode && <span>SKU: {prod.productCode}</span>}
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(prod)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#e6dccb] text-[#292524] hover:bg-[#faf8f5] transition"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => del(prod._id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
              {prod.images?.length > 1 && (
                <div className="flex-shrink-0 flex flex-col gap-1">
                  {prod.images.slice(1, 5).map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover border border-[#f0e6d3]"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
          {list.length === 0 && (
            <div className="text-center py-20 text-[#dfc9a0] bg-white rounded-2xl border border-[#f0e6d3]">
              <p className="text-5xl mb-2">💍</p>
              <p>No products yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminPanel() {
  const [view, setView] = useState("collections");
  const [selCollection, setSelCollection] = useState(null);
  const [selCategory, setSelCategory] = useState(null);
  const [selSubCategory, setSelSubCategory] = useState(null);
  const [toast, setToast] = useState(null);
  const [isRates10gModalOpen, setIsRates10gModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleRatesSaved = () => {
    setRefreshKey((k) => k + 1);
  };

  const goCollections = () => {
    setView("collections");
    setSelCollection(null);
    setSelCategory(null);
    setSelSubCategory(null);
  };
  const goCategories = (col) => {
    setSelCollection(col);
    setSelCategory(null);
    setSelSubCategory(null);
    setView("categories");
  };
  const goSubCategories = (cat) => {
    setSelCategory(cat);
    setSelSubCategory(null);
    setView("subcategories");
  };
  const goProducts = (subCat) => {
    setSelSubCategory(subCat);
    setView("products");
  };
  const goRates = () => {
    setView("rates");
  };
  const backToSubs = () => {
    setView("subcategories");
    setSelSubCategory(null);
  };
  const backToCats = () => {
    setView("categories");
    setSelCategory(null);
    setSelSubCategory(null);
  };

  return (
    <div
      className="min-h-screen px-6 py-10"
      style={{ background: "#faf8f5", fontFamily: "'Georgia', serif" }}
    >
      <Toast toast={toast} />

      <Rates10gModal
        isOpen={isRates10gModalOpen}
        onClose={() => setIsRates10gModalOpen(false)}
        showToast={showToast}
        onRatesSaved={handleRatesSaved}
      />

      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl">💎</span>
            <span className="font-bold text-[#1c1917] text-xl">Jewellery Admin</span>
            <span className="text-[#dfc9a0] mx-2 text-xl">|</span>
            <button
              type="button"
              onClick={goCollections}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                view === "collections"
                  ? "bg-[#f5ead2] text-[#1c1917] font-semibold"
                  : "text-[#a07d4e] hover:text-[#1c1917]"
              }`}
            >
              Collections
            </button>
            <button
              type="button"
              onClick={goRates}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                view === "rates"
                  ? "bg-[#f5ead2] text-[#1c1917] font-semibold"
                  : "text-[#a07d4e] hover:text-[#1c1917]"
              }`}
            >
              Live Rates
            </button>
            {selCollection && (
              <>
                <span className="text-[#dfc9a0]">›</span>
                <button
                  type="button"
                  onClick={() => goCategories(selCollection)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${
                    view === "categories"
                      ? "bg-[#f5ead2] text-[#1c1917] font-semibold"
                      : "text-[#a07d4e] hover:text-[#1c1917]"
                  }`}
                >
                  {selCollection.name}
                </button>
              </>
            )}
            {selCategory && (
              <>
                <span className="text-[#dfc9a0]">›</span>
                <button
                  type="button"
                  onClick={() => goSubCategories(selCategory)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${
                    view === "subcategories"
                      ? "bg-[#f5ead2] text-[#1c1917] font-semibold"
                      : "text-[#a07d4e] hover:text-[#1c1917]"
                  }`}
                >
                  {selCategory.name}
                </button>
              </>
            )}
            {view === "products" && (
              <>
                <span className="text-[#dfc9a0]">›</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#f5ead2] text-[#1c1917] font-semibold text-sm">
                  {selSubCategory ? selSubCategory.name : "Direct Products"}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsRates10gModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#854d0e] hover:bg-[#6b3e0b] text-white font-semibold text-xs shadow-md hover:shadow-lg transition-all"
            title="Set custom prices for 24K, 22K, 20K & Silver per 10gm"
          >
            <span>⚖️</span>
            <span>Set Bullion Rates (10g)</span>
          </button>
        </div>

        {view === "rates" && (
          <RatesPanel
            key={refreshKey}
            showToast={showToast}
            onOpen10gModal={() => setIsRates10gModalOpen(true)}
          />
        )}
        {view === "collections" && (
          <CollectionsPanel onSelect={goCategories} showToast={showToast} />
        )}
        {view === "categories" && selCollection && (
          <CategoriesPanel
            collection={selCollection}
            onSelect={goSubCategories}
            onBack={goCollections}
            showToast={showToast}
          />
        )}
        {view === "subcategories" && selCollection && selCategory && (
          <SubCategoriesPanel
            collection={selCollection}
            category={selCategory}
            onSelectSub={goProducts}
            onAddProduct={goProducts}
            onBack={backToCats}
            showToast={showToast}
          />
        )}
        {view === "products" && selCollection && selCategory && (
          <ProductsPanel
            collection={selCollection}
            category={selCategory}
            subCategory={selSubCategory}
            onBack={backToSubs}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
