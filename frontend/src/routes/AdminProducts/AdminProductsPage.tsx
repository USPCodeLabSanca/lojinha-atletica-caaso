import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AdminSidebar } from '../../components/AdminSidebar';
import {
  productsService,
  type CreateProductData,
} from '../../services/products.service';
import type { Product } from '../../types/store';
import './AdminProductsPage.css';

const categories = [
  'Camisetas',
  'Moletons',
  'Bonés',
  'Acessórios',
  'Outros',
];

const emptyForm = {
  name: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
  category: 'Camisetas',
};

type ProductForm = typeof emptyForm;

function readImageFile(event: ChangeEvent<HTMLInputElement>, onRead: (imageUrl: string) => void) {
  const file = event.currentTarget.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    window.alert('Selecione um arquivo de imagem.');
    event.currentTarget.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== 'string') return;
    const img = new Image();
    img.onload = () => {
      const maxWidth = 800;
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      onRead(canvas.toDataURL('image/webp', 0.82));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    productsService
      .getProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
          setError('');
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar produtos.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');
    if (!term) return products;

    return products.filter((product) =>
      `${product.name} ${product.category ?? ''} ${product.description ?? ''}`
        .toLocaleLowerCase('pt-BR')
        .includes(term),
    );
  }, [products, search]);

  const totalStock = useMemo(
    () => products.reduce((total, product) => total + product.stock, 0),
    [products],
  );

  const outOfStock = useMemo(
    () => products.filter((product) => product.stock <= 0).length,
    [products],
  );

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setIsFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description ?? '',
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? '',
      category: product.category ?? 'Outros',
    });
    setError('');
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  function updateField(field: keyof ProductForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const price = Number(form.price.replace(',', '.'));
    const stock = Number(form.stock);

    if (!form.name.trim()) {
      setError('Informe o nome do produto.');
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setError('Informe um preço válido.');
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError('O estoque deve ser um número inteiro igual ou maior que zero.');
      return;
    }

    const data: CreateProductData = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price,
      stock,
      imageUrl: form.imageUrl.trim() || null,
      category: form.category || null,
    };

    try {
      setIsSaving(true);
      if (editingId) {
        await productsService.updateProduct(editingId, data);
      } else {
        await productsService.createProduct(data);
      }

      const updatedList = await productsService.getProducts();
      setProducts(updatedList);
      closeForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o produto.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Excluir "${product.name}"? Essa ação não pode ser desfeita.`,
    );

    if (!confirmed) return;

    try {
      await productsService.deleteProduct(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir o produto.',
      );
    }
  }

  return (
    <>
      <AdminSidebar current="products" />
      <main className="admin-products">
        <header className="admin-products-header">
          <h1>Produtos</h1>
          <button
            type="button"
            className="admin-primary-button"
            onClick={openCreateForm}
          >
            + Novo produto
          </button>
        </header>

        <section className="admin-product-stats" aria-label="Resumo do estoque">
          <article>
            <span>Cadastrados</span>
            <strong>{products.length}</strong>
          </article>
          <article>
            <span>Em estoque</span>
            <strong>{totalStock} un.</strong>
          </article>
          <article>
            <span>Esgotados</span>
            <strong>{outOfStock}</strong>
          </article>
        </section>

        <section className="admin-product-content">
          <div className="admin-product-search">
            <input
              type="search"
              placeholder="Filtrar por nome, categoria ou descrição..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error && !isFormOpen && (
            <p className="admin-error-message">{error}</p>
          )}

          {isLoading ? (
            <div className="admin-empty-state">
              <p>Carregando catálogo...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="admin-empty-state">
              <h3>Nenhum produto encontrado</h3>
              <p>
                {search
                  ? 'Nenhum item corresponde ao filtro atual.'
                  : 'Clique em "+ Novo produto" para adicionar o primeiro item.'}
              </p>
            </div>
          ) : (
            <div className="admin-product-table-wrapper">
              <table className="admin-product-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Preço</th>
                    <th>Estoque</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-name">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} />
                          ) : (
                            <div className="admin-product-placeholder">
                              {product.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <strong>{product.name}</strong>
                            {product.description && (
                              <small>{product.description}</small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{product.category ?? '—'}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <span
                          className={`admin-stock-status ${
                            product.stock > 0 ? 'available' : 'unavailable'
                          }`}
                        >
                          {product.stock > 0 ? 'Disponível' : 'Esgotado'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-product-actions">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="delete"
                            onClick={() => void handleDelete(product)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {isFormOpen && (
          <div
            className="admin-modal-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <section
              className="admin-product-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-product-modal-title"
            >
              <div className="admin-modal-heading">
                <h2 id="admin-product-modal-title">
                  {editingId ? 'Editar produto' : 'Novo produto'}
                </h2>
                <button
                  type="button"
                  className="admin-modal-close"
                  onClick={closeForm}
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>

              <form onSubmit={(event) => void handleSubmit(event)}>
                <label>
                  Nome *
                  <input
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Ex.: Camiseta CAASO"
                    required
                  />
                </label>

                <label>
                  Descrição
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateField('description', event.target.value)
                    }
                    rows={3}
                    placeholder="Detalhes do material, modelagem, etc."
                  />
                </label>

                <div className="admin-form-row">
                  <label>
                    Preço (R$) *
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        updateField('price', event.target.value)
                      }
                      placeholder="49.90"
                      required
                    />
                  </label>

                  <label>
                    Estoque *
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        updateField('stock', event.target.value)
                      }
                      placeholder="10"
                      required
                    />
                  </label>
                </div>

                <div className="admin-form-row">
                  <label>
                    Categoria
                    <select
                      value={form.category}
                      onChange={(event) =>
                        updateField('category', event.target.value)
                      }
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Imagem (URL ou arquivo)
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(event) =>
                        updateField('imageUrl', event.target.value)
                      }
                      placeholder="https://..."
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        readImageFile(event, (imageUrl) =>
                          updateField('imageUrl', imageUrl),
                        )
                      }
                    />
                  </label>
                </div>

                {form.imageUrl && (
                  <div>
                    <img
                      src={form.imageUrl}
                      alt="Pré-visualização"
                      style={{
                        width: '72px',
                        height: '72px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #e8e5da',
                      }}
                    />
                  </div>
                )}

                {error && <p className="admin-error-message">{error}</p>}

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={closeForm}
                    disabled={isSaving}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="admin-primary-button"
                    disabled={isSaving}
                  >
                    {isSaving
                      ? 'Salvando...'
                      : editingId
                        ? 'Salvar alterações'
                        : 'Cadastrar produto'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </>
  );
}