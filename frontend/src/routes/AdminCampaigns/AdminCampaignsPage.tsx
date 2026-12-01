import { useEffect, useMemo, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from 'react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { productsService } from '../../services/products.service';
import { campaignsService, type Campaign } from '../../services/campaigns.service';
import type { Product } from '../../types/store';
import './AdminCampaignsPage.css';

type CampaignForm = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  bannerUrl: string;
  productIds: string[];
};

const emptyForm: CampaignForm = {
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  bannerUrl: '',
  productIds: [],
};

function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : date;
}

function formatDateTyping(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function dateToIso(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
}

function readBannerFile(event: ChangeEvent<HTMLInputElement>, onRead: (bannerUrl: string) => void) {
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
      const maxWidth = 1200;
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      onRead(canvas.toDataURL('image/webp', 0.85));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

export default function AdminCampaignsPage() {
  const campaigns = useSyncExternalStore(
    campaignsService.subscribe,
    campaignsService.getSnapshot,
    campaignsService.getSnapshot,
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [form, setForm] = useState<CampaignForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    productsService
      .getProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar produtos.');
        }
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCampaigns = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');
    if (!term) return campaigns;

    return campaigns.filter((campaign) =>
      `${campaign.title} ${campaign.description}`
        .toLocaleLowerCase('pt-BR')
        .includes(term),
    );
  }, [campaigns, search]);

  const activeCount = useMemo(
    () => campaigns.filter((item) => item.active).length,
    [campaigns],
  );

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setIsFormOpen(true);
  }

  function openEditForm(campaign: Campaign) {
    setEditingId(campaign.id);
    setForm({
      title: campaign.title,
      description: campaign.description,
      startDate: campaign.startDate,
      endDate: campaign.endDate,
      bannerUrl: campaign.bannerUrl ?? '',
      productIds: campaign.productIds,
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

  function toggleProduct(productId: string) {
    setForm((current) => ({
      ...current,
      productIds: current.productIds.includes(productId)
        ? current.productIds.filter((id) => id !== productId)
        : [...current.productIds, productId],
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Informe o nome da campanha.');
      return;
    }

    if (form.productIds.length === 0) {
      setError('Selecione pelo menos um produto para a campanha.');
      return;
    }

    const campaign: Campaign = {
      id: editingId ?? crypto.randomUUID(),
      title: form.title.trim(),
      description: form.description.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      bannerUrl: form.bannerUrl.trim() || null,
      productIds: form.productIds,
      active: editingId
        ? campaigns.find((item) => item.id === editingId)?.active ?? true
        : true,
    };

    const updatedCampaigns = editingId
      ? campaigns.map((item) => (item.id === editingId ? campaign : item))
      : [...campaigns, campaign];

    campaignsService.save(updatedCampaigns);
    closeForm();
  }

  function toggleCampaign(campaignId: string) {
    const updated = campaigns.map((campaign) =>
      campaign.id === campaignId
        ? { ...campaign, active: !campaign.active }
        : campaign,
    );

    campaignsService.save(updated);
  }

  function deleteCampaign(campaign: Campaign) {
    const confirmed = window.confirm(
      `Excluir a campanha "${campaign.title}"? Essa ação não pode ser desfeita.`,
    );

    if (!confirmed) return;

    const updated = campaigns.filter((item) => item.id !== campaign.id);
    campaignsService.save(updated);
  }

  function getProductNames(productIds: string[]) {
    return productIds
      .map((id) => products.find((product) => product.id === id)?.name)
      .filter((name): name is string => Boolean(name));
  }

  return (
    <>
      <AdminSidebar current="campaigns" />
      <main className="admin-campaigns">
        <header className="admin-campaigns-header">
          <h1>Campanhas</h1>
          <button
            type="button"
            className="admin-campaigns-primary"
            onClick={openCreateForm}
          >
            + Nova campanha
          </button>
        </header>

        <section className="admin-campaigns-summary" aria-label="Resumo das campanhas">
          <article>
            <span>Cadastradas</span>
            <strong>{campaigns.length}</strong>
          </article>
          <article>
            <span>Ativas</span>
            <strong>{activeCount}</strong>
          </article>
          <article>
            <span>Produtos disponíveis</span>
            <strong>{isLoadingProducts ? '—' : products.length}</strong>
          </article>
        </section>

        <section className="admin-campaigns-content">
          <input
            className="admin-campaigns-search"
            type="search"
            placeholder="Filtrar por nome ou descrição..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {error && !isFormOpen && (
            <p className="admin-campaigns-error">{error}</p>
          )}

          {filteredCampaigns.length === 0 ? (
            <div className="admin-campaigns-empty">
              <h3>Nenhuma campanha encontrada</h3>
              <p>
                {search
                  ? 'Nenhuma campanha corresponde ao filtro atual.'
                  : 'Clique em "+ Nova campanha" para criar a primeira.'}
              </p>
            </div>
          ) : (
            <div className="admin-campaigns-list">
              {filteredCampaigns.map((campaign) => (
                <article className="admin-campaign-card" key={campaign.id}>
                  <div className="admin-campaign-card-top">
                    <div>
                      <span
                        className={`admin-campaign-status ${
                          campaign.active ? 'active' : 'inactive'
                        }`}
                      >
                        {campaign.active ? 'Ativa' : 'Inativa'}
                      </span>
                      <h3>{campaign.title}</h3>
                    </div>
                    <span className="admin-campaign-product-count">
                      {campaign.productIds.length}{' '}
                      {campaign.productIds.length === 1 ? 'produto' : 'produtos'}
                    </span>
                  </div>

                  {campaign.description && <p>{campaign.description}</p>}

                  {(campaign.startDate || campaign.endDate) && (
                    <p className="admin-campaign-dates">
                      {formatDate(campaign.startDate) || 'Sem início'} –{' '}
                      {formatDate(campaign.endDate) || 'Sem término'}
                    </p>
                  )}

                  <div className="admin-campaign-products">
                    {getProductNames(campaign.productIds).map((name) => (
                      <span key={name}>{name}</span>
                    ))}
                  </div>

                  <div className="admin-campaign-actions">
                    <button
                      type="button"
                      onClick={() => openEditForm(campaign)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCampaign(campaign.id)}
                    >
                      {campaign.active ? 'Desativar' : 'Ativar'}
                    </button>
                    <button
                      type="button"
                      className="delete"
                      onClick={() => deleteCampaign(campaign)}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {isFormOpen && (
          <div
            className="admin-campaigns-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <section
              className="admin-campaigns-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-campaign-modal-title"
            >
              <div className="admin-campaigns-modal-heading">
                <h2 id="admin-campaign-modal-title">
                  {editingId ? 'Editar campanha' : 'Nova campanha'}
                </h2>
                <button type="button" onClick={closeForm} aria-label="Fechar">
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>
                  Nome *
                  <input
                    value={form.title}
                    onChange={(event) =>
                      setForm({ ...form, title: event.target.value })
                    }
                    placeholder="Ex.: Semana CAASO"
                    required
                  />
                </label>

                <label>
                  Descrição
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                    placeholder="Condições, prazo de retirada ou detalhes da ação..."
                  />
                </label>

                <div className="admin-campaign-date-row">
                  <label>
                    Início
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD/MM/AAAA"
                      maxLength={10}
                      value={formatDate(form.startDate)}
                      onChange={(event) => {
                        const value = formatDateTyping(event.target.value);
                        setForm((current) => ({
                          ...current,
                          startDate: dateToIso(value),
                        }));
                      }}
                    />
                  </label>
                  <label>
                    Término
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD/MM/AAAA"
                      maxLength={10}
                      value={formatDate(form.endDate)}
                      onChange={(event) => {
                        const value = formatDateTyping(event.target.value);
                        setForm((current) => ({
                          ...current,
                          endDate: dateToIso(value),
                        }));
                      }}
                    />
                  </label>
                </div>

                <label>
                  Banner (URL ou arquivo)
                  <input
                    type="text"
                    value={form.bannerUrl}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        bannerUrl: event.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      readBannerFile(event, (bannerUrl) =>
                        setForm((current) => ({ ...current, bannerUrl })),
                      )
                    }
                  />
                </label>

                {form.bannerUrl && (
                  <div>
                    <img
                      src={form.bannerUrl}
                      alt="Pré-visualização do banner"
                      style={{
                        width: '100%',
                        maxHeight: '140px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #e8e5da',
                      }}
                    />
                  </div>
                )}

                <fieldset className="admin-campaign-product-picker">
                  <legend>Produtos participantes *</legend>

                  {isLoadingProducts ? (
                    <p>Carregando produtos...</p>
                  ) : products.length === 0 ? (
                    <p>Nenhum produto cadastrado. Cadastre produtos primeiro.</p>
                  ) : (
                    products.map((product) => (
                      <label key={product.id}>
                        <input
                          type="checkbox"
                          checked={form.productIds.includes(product.id)}
                          onChange={() => toggleProduct(product.id)}
                        />
                        <span>{product.name}</span>
                        <small>
                          {product.price.toLocaleString('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                          })}
                        </small>
                      </label>
                    ))
                  )}
                </fieldset>

                {error && <p className="admin-campaigns-error">{error}</p>}

                <div className="admin-campaigns-modal-actions">
                  <button
                    type="button"
                    className="admin-campaigns-secondary"
                    onClick={closeForm}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="admin-campaigns-primary"
                    disabled={isLoadingProducts || products.length === 0}
                  >
                    {editingId ? 'Salvar alterações' : 'Criar campanha'}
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