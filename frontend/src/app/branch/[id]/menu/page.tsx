"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Plus, 
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  List,
  Loader2,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchMenu, createProduct, updateProduct, deleteProduct, createCategory, deleteCategory, type MenuCategory, type Product } from "@/services/branch-admin.service";

export default function MenuPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  // Validate that tenantId is a valid GUID, not the literal "{id}"
  const isValidTenantId = tenantId && tenantId !== '{id}' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);
  
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchMenu() {
      if (!isValidTenantId) {
        console.warn("Invalid tenantId:", tenantId);
        setLoading(false);
        return;
      }
      
      try {
        const data = await getBranchMenu(tenantId);
        setCategories(data);
      } catch (err) {
        console.error("Error fetching menu:", err);
        setError("Error al cargar el menú");
      } finally {
        setLoading(false);
      }
    }
    
    fetchMenu();
  }, [tenantId, isValidTenantId]);

  const handleToggleAvailability = async (product: Product) => {
    setSaving(true);
    try {
      await updateProduct(tenantId, product.id, { isAvailable: !product.isAvailable });
      // Update local state
      setCategories(categories.map(cat => ({
        ...cat,
        products: cat.products.map(prod => 
          prod.id === product.id ? { ...prod, isAvailable: !prod.isAvailable } : prod
        )
      })));
    } catch (err) {
      console.error("Error updating product:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("¿Eliminar este producto?")) return;
    
    setSaving(true);
    try {
      await deleteProduct(tenantId, productId);
      setCategories(categories.map(cat => ({
        ...cat,
        products: cat.products.filter(prod => prod.id !== productId)
      })));
    } catch (err) {
      console.error("Error deleting product:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("¿Eliminar esta categoría y todos sus productos?")) return;
    
    setSaving(true);
    try {
      await deleteCategory(tenantId, categoryId);
      // Refresh menu
      const menuData = await getBranchMenu(tenantId);
      setCategories(menuData);
    } catch (err) {
      console.error("Error deleting category:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async (productData: { name: string; price: number; categoryId: string }) => {
    setSaving(true);
    try {
      await createProduct(tenantId, productData);
      // Refresh menu
      const menuData = await getBranchMenu(tenantId);
      setCategories(menuData);
      setIsProductModalOpen(false);
    } catch (err) {
      console.error("Error creating product:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleEditProduct = async (productData: {
    productId: string;
    name: string;
    price: number;
    isAvailable: boolean;
  }) => {
    setSaving(true);
    try {
      await updateProduct(tenantId, productData.productId, {
        name: productData.name,
        price: productData.price,
        isAvailable: productData.isAvailable,
      });
      const menuData = await getBranchMenu(tenantId);
      setCategories(menuData);
      setIsEditProductModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error("Error updating product:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (name: string) => {
    setSaving(true);
    try {
      await createCategory(tenantId, name);
      // Refresh menu
      const menuData = await getBranchMenu(tenantId);
      setCategories(menuData);
      setIsCategoryModalOpen(false);
    } catch (err) {
      console.error("Error creating category:", err);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(value);
  };

  const allProducts = categories.flatMap((category) =>
    category.products.map((product) => ({
      ...product,
      categoryId: category.id,
      categoryName: category.name,
    }))
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const displayProducts = allProducts.filter((product) => {
    const categoryMatch = selectedCategory ? product.categoryId === selectedCategory : true;
    const searchMatch =
      normalizedSearch.length === 0 ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      (product.description || "").toLowerCase().includes(normalizedSearch);

    return categoryMatch && searchMatch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#00C9A7]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Menú</h1>
          <p className="text-slate-500 font-medium">Gestión de productos y categorías</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 font-medium text-sm flex items-center gap-2 hover:bg-slate-50"
          >
            <List className="w-4 h-4" />
            Nueva Categoría
          </button>
          <button 
            onClick={() => setIsProductModalOpen(true)}
            className="btn-gradient px-6 py-3 rounded-xl flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">Nuevo Producto</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Categories Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00C9A7]/10 flex items-center justify-center">
              <List className="w-5 h-5 text-[#00C9A7]" />
            </div>
            <div>
              <h3 className="font-bold text-[#002D58]">Categorías</h3>
              <p className="text-xs text-slate-500">{allProducts.length} productos en total</p>
            </div>
          </div>
        </div>
        <div className="p-4 flex gap-3 overflow-x-auto">
          <button 
            onClick={() => setSelectedCategory(null)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl border min-w-fit cursor-pointer transition-all",
              !selectedCategory ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200 hover:border-slate-300"
            )}
          >
            <span className="font-semibold text-sm text-[#002D58]">Todos</span>
            <span className="text-xs text-slate-500">{allProducts.length}</span>
          </button>
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-2">
              <button 
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border min-w-fit cursor-pointer transition-all",
                  selectedCategory === cat.id ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200 hover:border-slate-300"
                )}
              >
                <span className="font-semibold text-sm text-[#002D58]">{cat.name}</span>
                <span className="text-xs text-slate-500">{cat.products.length}</span>
              </button>
              <button 
                onClick={() => handleDeleteCategory(cat.id)}
                disabled={saving}
                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                title="Eliminar categoría"
              >
                <Trash2 className="w-3 h-3 text-red-400" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl w-80">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar productos..." 
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400"
            />
          </div>
        </div>

        {displayProducts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500">No hay productos. Crea tu primer producto.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Producto</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Categoría</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Precio</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Estado</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayProducts.map((product) => (
                <motion.tr 
                  key={product.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
                        {product.imageUrl || '🍽️'}
                      </div>
                      <div>
                        <p className="font-semibold text-[#002D58]">{product.name}</p>
                        <p className="text-xs text-slate-500">#{product.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {product.categoryName || '-'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-[#002D58]">{formatCurrency(product.price)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleAvailability(product)}
                      disabled={saving}
                      className={cn(
                        "text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1",
                        product.isAvailable 
                          ? "bg-[#10B981]/10 text-[#10B981]" 
                          : "bg-red-100 text-red-600"
                      )}
                    >
                      {product.isAvailable ? (
                        <>
                          <Eye className="w-3 h-3" /> Disponible
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> No disponible
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setIsEditProductModalOpen(true);
                        }}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-slate-400" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        disabled={saving}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Product Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleCreateProduct}
        categories={categories}
        saving={saving}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        key={editingProduct?.id ?? "no-product"}
        isOpen={isEditProductModalOpen}
        product={editingProduct}
        onClose={() => {
          setIsEditProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleEditProduct}
        saving={saving}
      />

      {/* Category Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleCreateCategory}
        saving={saving}
      />
    </div>
  );
}

function EditProductModal({
  isOpen,
  product,
  onClose,
  onSave,
  saving,
}: {
  isOpen: boolean;
  product: Product | null;
  onClose: () => void;
  onSave: (data: { productId: string; name: string; price: number; isAvailable: boolean }) => void;
  saving: boolean;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price ?? 0);
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);

  if (!isOpen || !product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      productId: product.id,
      name,
      price,
      isAvailable,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">Editar Producto</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Precio ($)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                min="0"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-4 h-4 text-[#00C9A7]"
              />
              Producto disponible
            </label>
          </div>

          <div className="flex gap-3 p-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Product Modal Component
function ProductModal({ isOpen, onClose, onSave, categories, saving }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; price: number; categoryId: string }) => void;
  categories: MenuCategory[];
  saving: boolean;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [categoryId, setCategoryId] = useState("");

  if (!isOpen) return null;

  const selectedCategoryId = categoryId || categories[0]?.id || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId) return;
    onSave({ name, price, categoryId: selectedCategoryId });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">Nuevo Producto</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Hamburguesa Clásica"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Precio ($)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                min="0"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Categoría</label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 p-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Category Modal Component
function CategoryModal({ isOpen, onClose, onSave, saving }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  saving: boolean;
}) {
  const [name, setName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(name);
    setName("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">Nueva Categoría</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la categoría</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Entradas, Platos Principales..."
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>
          </div>

          <div className="flex gap-3 p-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
