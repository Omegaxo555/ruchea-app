"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OWNER, APP_CONFIG } from "@/app/lib/constants";
import type { Client, Product, CurrencyDisplayMode, ExchangeRates, Sale } from "@/app/types";
import { fetchExchangeRates } from "@/app/services/exchange-rate";
import { initDatabase, getSession, logoutAction } from "@/app/actions/auth";
import { getProducts } from "@/app/actions/products";
import { getClients } from "@/app/actions/clients";
import { getSales, getPayments } from "@/app/actions/sales";
import { getActivitySummary } from "@/app/actions/activity";

// Components
import { IconHome, IconUsers, IconBell, IconPlus, IconPackage, IconBarChart } from "@/components/Icons";
import { NotificationView } from "@/components/views/admin-app/NotificationView";
import { ClientFormView } from "@/components/views/admin-app/ClientFormView";
import { ProductFormView } from "@/components/views/admin-app/ProductFormView";
import { SaleFormView } from "@/components/views/admin-app/SaleFormView";
import { SaleDetailView } from "@/components/views/admin-app/SaleDetailView";
import { HomePage } from "@/components/views/admin-app/HomePage";
import { ClientsPage } from "@/components/views/admin-app/ClientsPage";
import { ProductsPage } from "@/components/views/admin-app/ProductsPage";
import { PaymentsPage } from "@/components/views/admin-app/PaymentsPage";
import { ProfilePage } from "@/components/views/admin-app/ProfilePage";
import { SettingsPage } from "@/components/views/admin-app/SettingsPage";
import { MetricsPage } from "@/components/views/admin-app/MetricsPage";
import { LoginView } from "@/components/views/LoginView";
import { MainPage } from "@/components/views/Mainpage";
import { ClientLoginView } from "@/components/views/client-app/clientLoginView";
import { ClientMainView } from "@/components/views/client-app/clientMainView";
import { getClientSession, logoutClientAction } from "@/app/actions/clientAuth";

type TabId = "home" | "clients" | "products" | "payments" | "profile" | "metrics" | "settings";

function HomeApp() {
  const searchParams = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isClientAuthenticated, setIsClientAuthenticated] = useState(false);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(OWNER);
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [displayMode, setDisplayMode] = useState<CurrencyDisplayMode>("usd");
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [formView, setFormView] = useState<"none" | "product_add" | "product_edit" | "sale_add" | "client_add" | "client_edit">("none");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showClientLogin, setShowClientLogin] = useState(false);
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  const [activitySummary, setActivitySummary] = useState<any>(null);

  const handleToggleDarkMode = useCallback(() => {
    const newVal = !isDarkMode;
    setIsDarkMode(newVal);
    if (newVal) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('ruchea_dark_mode', String(newVal));
  }, [isDarkMode]);

  const refreshProducts = useCallback(() => {
    getProducts().then((res: any) => {
      if (res.success && res.data) setProducts(res.data);
    });
  }, []);

  const refreshClients = useCallback(() => {
    getClients().then((res: any) => {
      if (res.success && res.data) setClients(res.data);
    });
  }, []);

  const refreshSales = useCallback(() => {
    getSales().then((res: any) => {
      if (res.success && res.data) setSales(res.data);
    });
  }, []);

  const refreshPayments = useCallback(() => {
    getPayments().then((res: any) => {
      if (res.success && res.data) setPayments(res.data);
    });
  }, []);

  useEffect(() => {
    initDatabase().then((res: any) => {
      if (!res.success) console.error("Error init DB", res.error);
      refreshProducts();
      refreshClients();
      refreshSales();
      refreshPayments();
      // Load activity summary for metrics
      getActivitySummary().then(res => {
        if (res.success) setActivitySummary(res.data);
      });
    });

    // Dark mode check
    const savedDark = localStorage.getItem('ruchea_dark_mode');
    if (savedDark === 'true') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // Cargar sesión existente
    getSession().then(res => {
      if (res.success && res.user) {
        setIsAuthenticated(true);
        setCurrentUser({
          ...OWNER,
          name: res.user.nombre,
          initials: res.user.nombre.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
          role: 'admin'
        });
      }
      setIsSessionLoading(false);
    });

    // Cargar sesión de cliente
    getClientSession().then(res => {
      if (res.success && res.client) {
        setIsClientAuthenticated(true);
        setCurrentClient(res.client);
      }
    });

    fetchExchangeRates().then(setRates).catch(console.error);
  }, [refreshProducts, refreshClients, refreshSales, refreshPayments]);

  // Handle URL actions (automatic client login via ?cedula=xxx)
  useEffect(() => {
    const cedula = searchParams?.get('cedula');
    if (cedula && !isClientAuthenticated) {
      import('@/app/actions/clientAuth').then(({ loginClient }) => {
        loginClient(cedula).then(res => {
          if (res.success && res.client) {
            setIsClientAuthenticated(true);
            setCurrentClient(res.client);
            // Clear the cedula param from URL without a page refresh
            const url = new URL(window.location.href);
            url.searchParams.delete('cedula');
            window.history.replaceState({}, '', url.toString());
          }
        });
      });
    }
  }, [searchParams, isClientAuthenticated]);

  // Refrescar todos los datos cuando el admin inicia sesión
  useEffect(() => {
    if (isAuthenticated) {
      refreshProducts();
      refreshClients();
      refreshSales();
      refreshPayments();
    }
  }, [isAuthenticated, refreshProducts, refreshClients, refreshSales, refreshPayments]);

  const notifications = useMemo(() => {
    return payments.filter(p => !p.isPaid && p.daysLate > 0).map(p => ({
      id: "late-" + p.id,
      title: "Cuota en Mora",
      message: `El cliente ${p.client?.firstName} ${p.client?.lastName} tiene una cuota con ${p.daysLate} ${p.daysLate === 1 ? 'día' : 'días'} de retraso.`,
      date: p.dueDate,
      read: false,
      type: "payment_overdue"
    }));
  }, [payments]);

  if (isSessionLoading) {
    return (
      <div className="app-container" style={{ justifyContent: "center", alignItems: "center" }}>
        <div className="login-logo animate-pulse">R</div>
      </div>
    );
  }

  if (isClientAuthenticated && currentClient) {
    return (
      <div className="app-container">
        <main className="main-content" style={{ paddingBottom: 40 }}>
          <ClientMainView
            client={currentClient}
            rates={rates}
            mode={displayMode}
            isDarkMode={isDarkMode}
            toggleDarkMode={handleToggleDarkMode}
            onLogout={() => {
              setIsClientAuthenticated(false);
              setCurrentClient(null);
            }}
          />
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (!showLogin) {
      return (
        <div className="app-container">
          <MainPage
            onLoginClick={() => setShowLogin(true)}
            onWatchSaleClick={() => setShowClientLogin(true)}
            isDarkMode={isDarkMode}
            toggleDarkMode={handleToggleDarkMode}
          />
          {showClientLogin && (
            <ClientLoginView
              onBack={() => setShowClientLogin(false)}
              onLoginSuccess={(client) => {
                setIsClientAuthenticated(true);
                setCurrentClient(client);
                setShowClientLogin(false);
              }}
            />
          )}
        </div>
      );
    }
    return (
      <div className="app-container">
        <LoginView
          onBack={() => setShowLogin(false)}
          onLogin={(isAdmin, user) => {
            setIsAuthenticated(isAdmin);
            if (user) {
              // Transformar datos de DB a formato local
              setCurrentUser({
                ...OWNER,
                name: user.nombre,
                initials: user.nombre.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
                role: 'admin'
              });
            }
          }}
        />
      </div>
    );
  }

  const handleSelectSale = (id: string) => {
    setSelectedSaleId(id);
    setShowNotifications(false);
    setFormView("none");
  };

  const pageTitle: Record<TabId, string> = {
    home: "RUCHEA",
    clients: "Clientes",
    products: "Productos",
    payments: "Pagos",
    profile: "Perfil",
    metrics: "Métricas",
    settings: "Configuración",
  };

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-container">
          <div className="logo-box">R</div>
          <span className="header-title">
            {showNotifications ? "Notificaciones" : formView !== 'none' ? "Gestión" : activeTab === "home" ? "RUCHEA" : pageTitle[activeTab]}
          </span>
        </div>
        <div className="header-actions">
          <button className={`icon-btn ${showNotifications ? 'icon-btn--active' : ''}`} onClick={() => setShowNotifications(true)}>
            <IconBell size={22} />
            {unreadCount > 0 && <div className="notification-badge">{unreadCount}</div>}
          </button>
          <button className="profile-btn" onClick={() => { setActiveTab("profile"); setFormView("none"); setShowNotifications(false); }}>
            {currentUser.initials}
          </button>
        </div>
      </header>

      <main className="main-content">
        {showNotifications ? (
          <NotificationView notifications={notifications} onBack={() => setShowNotifications(false)} />
        ) : selectedSaleId ? (
          <SaleDetailView saleId={selectedSaleId} rates={rates} mode={displayMode} onBack={() => setSelectedSaleId(null)} onRefresh={() => { refreshSales(); refreshPayments(); }} />
        ) : formView === "product_add" ? (
          <ProductFormView onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshProducts(); }} />
        ) : formView === "product_edit" ? (
          <ProductFormView product={editingProduct} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshProducts(); }} />
        ) : formView === "sale_add" ? (
          <SaleFormView products={products} clients={clients} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshSales(); }} />
        ) : formView === "client_add" ? (
          <ClientFormView onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshClients(); }} />
        ) : formView === "client_edit" ? (
          <ClientFormView client={editingClient} onBack={() => setFormView("none")} onSave={() => { setFormView("none"); refreshClients(); }} />
        ) : (
          <>
            {activeTab === "home" && (
              <HomePage
                user={currentUser}
                clients={clients}
                products={products}
                sales={sales}
                payments={payments}
                rates={rates}
                mode={displayMode}
                onSelectSale={handleSelectSale}
                onNavigateToProducts={() => setActiveTab("products")}
                onAddSale={() => setFormView("sale_add")}
                onAddClient={() => setFormView("client_add")}
                onAddProduct={() => setFormView("product_add")}
                onNavigateToMetrics={() => setActiveTab("metrics")}
                onNavigateToSales={() => setActiveTab("payments")}
              />
            )}
            {activeTab === "clients" && <ClientsPage clients={clients} sales={sales} rates={rates} mode={displayMode} onSelectSale={handleSelectSale} onAddClient={() => setFormView("client_add")} onEditClient={(c) => { setEditingClient(c); setFormView("client_edit"); }} />}
            {activeTab === "products" && <ProductsPage products={products} rates={rates} mode={displayMode} onAddProduct={() => setFormView("product_add")} onEditProduct={(p) => { setEditingProduct(p); setFormView("product_edit"); }} />}
            {activeTab === "payments" && <PaymentsPage payments={payments} sales={sales} rates={rates} mode={displayMode} onSelectSale={handleSelectSale} />}
            {activeTab === "metrics" && <MetricsPage sales={sales} payments={payments} clients={clients} rates={rates} mode={displayMode} /*activitySummary={activitySummary}*/ onBack={() => setActiveTab("profile")} />}
            {activeTab === "settings" && <SettingsPage mode={displayMode} setMode={setDisplayMode} rates={rates} isDarkMode={isDarkMode} toggleDarkMode={() => {
              const newVal = !isDarkMode;
              setIsDarkMode(newVal);
              if (newVal) document.documentElement.classList.add('dark');
              else document.documentElement.classList.remove('dark');
              localStorage.setItem('ruchea_dark_mode', String(newVal));
            }} onBack={() => setActiveTab("profile")} />}
            {activeTab === "profile" && (
              <ProfilePage
                user={currentUser}
                clients={clients}
                payments={payments}
                rates={rates}
                mode={displayMode}
                onNavigateToProducts={() => setActiveTab("products")}
                onNavigateToMetrics={() => setActiveTab("metrics")}
                onNavigateToSettings={() => setActiveTab("settings")}
                onLogout={async () => {
                  await logoutAction();
                  setIsAuthenticated(false);
                }}
              />
            )}
          </>
        )}
      </main>

      <nav className="tab-bar">
        <div className={`tab-item ${activeTab === 'home' && formView === 'none' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('home'); setFormView('none'); setShowNotifications(false); }}>
          <IconHome size={22} />
          <span className="tab-label">Inicio</span>
        </div>
        <div className={`tab-item ${activeTab === 'clients' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('clients'); setFormView('none'); setShowNotifications(false); }}>
          <IconUsers size={22} />
          <span className="tab-label">Clientes</span>
        </div>

        <div className="tab-fab" onClick={() => setFormView('sale_add')}>
          <IconPlus size={26} />
        </div>

        <div className={`tab-item ${activeTab === 'products' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('products'); setFormView('none'); setShowNotifications(false); }}>
          <IconPackage size={22} />
          <span className="tab-label">Catálogo</span>
        </div>
        <div className={`tab-item ${activeTab === 'payments' ? 'tab-active' : ''}`} onClick={() => { setActiveTab('payments'); setFormView('none'); setShowNotifications(false); }}>
          <IconBarChart size={22} />
          <span className="tab-label">Cobros</span>
        </div>
      </nav>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="app-container" style={{ justifyContent: "center", alignItems: "center" }}>
          <div className="login-logo animate-pulse">R</div>
        </div>
      }
    >
      <HomeApp />
    </Suspense>
  );
}
