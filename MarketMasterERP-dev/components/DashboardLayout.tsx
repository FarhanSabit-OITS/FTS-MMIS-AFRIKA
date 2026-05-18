import React, { useEffect, useMemo, useState } from "react";
import { UserProfile, UserRole } from "../types";
import { VendorModule } from "./VendorModule";
import { SuppliersNetwork } from "./SuppliersNetwork";
import { TicketSystem } from "./TicketSystem";
import { MarketRegistry } from "./market/MarketRegistry";
import { MyShopModule } from "./MyShopModule";
import { FinancialsModule } from "./FinancialsModule";
import { GateManagementModule } from "./GateManagementModule";
import { AssetManagementModule } from "./AssetManagementModule";
import { KYCModule } from "./KYCModule";
import { UserApplications } from "./UserApplications";
import { ProfileSettings } from "./ProfileSettings";
import { SupplyRequisitions } from "./SupplyRequisitions";
import { OrdersModule } from "./OrdersModule";
import { QRModule } from "./QRModule";
import { UserManagementModule } from "./UserManagementModule";
import { GateStaffManagement } from "./GateStaffManagement";
import { PendingApprovalsModule } from "./PendingApprovalsModule";
import { InviteMarketMaster } from "./InviteMarketMaster";
import { ShopsModule } from "./shop/ShopsModule";
import { Header } from "./ui/Header";
import { NotificationCenter } from "./NotificationCenter";
import { VendorPaymentDashboard } from "./VendorPaymentDashboard";
import { AdminPaymentDashboard } from "./AdminPaymentDashboard";
import { AIChatbot } from "./AIChatbot";
import { VendorPaymentsOverview } from "./payments/vendor/VendorPaymentsOverview";
import { VendorPayRentPage } from "./payments/vendor/VendorPayRentPage";
import { VendorPaymentResultPage } from "./payments/vendor/VendorPaymentResultPage";
import { VendorInvoicesPage } from "./payments/vendor/VendorInvoicesPage";
import { VendorPaymentHistoryPage } from "./payments/vendor/VendorPaymentHistoryPage";
import { VendorOfflinePaymentProofPage } from "./payments/vendor/VendorOfflinePaymentProofPage";
import { AdminBillingOverviewPage } from "./payments/admin/AdminBillingOverviewPage";
import { AdminBillingInvoicesPage } from "./payments/admin/AdminBillingInvoicesPage";
import { AdminOnlinePaymentsPage } from "./payments/admin/AdminOnlinePaymentsPage";
import { AdminOfflinePaymentsPage } from "./payments/admin/AdminOfflinePaymentsPage";
import { AdminRefundsPage } from "./payments/admin/AdminRefundsPage";
import { AdminReconciliationPage } from "./payments/admin/AdminReconciliationPage";
import {
  LayoutDashboard,
  Store,
  Truck,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  Wallet,
  QrCode,
  ShoppingBag,
  Camera,
  Map,
  FileText,
  Menu,
  X,
  UserPlus,
  ChevronDown,
  Building2,
  ChevronRight,
} from "lucide-react";

interface DashboardLayoutProps {
  user: UserProfile;
  setUser: (user: UserProfile | null) => void;
  onLogout: () => void;
}

type NavItemConfig = {
  view: string;
  icon: any;
  label: string;
  enabled?: boolean;
  children?: NavItemConfig[];
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  setUser,
  onLogout,
}) => {
  const syncBrowserPathForView = (view: string) => {
    const nextPath = (() => {
      switch (view) {
        case "payments-result":
          return null;
        case "payments-overview":
          return "/payments";
        case "payments-pay-rent":
          return "/payments/pay-rent";
        case "payments-invoices":
          return "/payments/invoices";
        case "payments-history":
          return "/payments/history";
        case "payments-offline":
          return "/payments/offline-proof";
        case "myshop":
          return "/my-shop";
        case "overview":
        case "dashboard":
          return "/";
        default:
          return "/";
      }
    })();

    if (nextPath) {
      window.history.replaceState({}, document.title, nextPath);
    }
  };

  const clearPaymentResultDeepLink = () => {
    if (
      window.location.pathname.includes("/payments/result") ||
      new URLSearchParams(window.location.search).get("attemptRef")
    ) {
      window.history.replaceState({}, document.title, "/");
    }
  };

  const searchParams = new URLSearchParams(window.location.search);
  const isPaymentResultDeepLink =
    window.location.pathname.includes("/payments/result") ||
    Boolean(searchParams.get("attemptRef"));
  // If user is marked as vendor, default to myshop view unless a payment result deep-link should reopen Pay Rent
  const defaultView = user.isVendor
    ? isPaymentResultDeepLink
      ? "payments-result"
      : "myshop"
    : "overview";
  const [currentView, setCurrentView] = useState(defaultView);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const paymentPreselectionStorageKey = "mmis_mock_preselected_invoice_ids";

  const roleValue = String(user.role);
  const isVendorRole = roleValue === UserRole.VENDOR || roleValue === "VENDOR";
  const isAdmin =
    !isVendorRole &&
    (roleValue === UserRole.SUPER_ADMIN || roleValue === UserRole.MARKET_ADMIN);
  const isVendor = isVendorRole || !!user.isVendor;
  const isSupplier = roleValue === UserRole.SUPPLIER;
  const isGateStaff = roleValue === UserRole.GATE_STAFF;
  const isUser = roleValue === UserRole.USER;
  const canAccessMarketRegistry = isAdmin && !isVendorRole;
  const canAccessMarketsPage =
    roleValue === UserRole.SUPER_ADMIN || roleValue === "SUPER_ADMIN";

  const navItems: NavItemConfig[] = useMemo(
    () => [
      {
        view: "overview",
        icon: LayoutDashboard,
        label: "Dashboard",
        enabled: true,
      },
      {
        view: "",
        icon: Map,
        label: "Market Registry",
        enabled: canAccessMarketRegistry,
        children: [
          {
            view: "registry",
            icon: Building2,
            label: "Markets",
            enabled: canAccessMarketsPage,
          },
          {
            view: "shops",
            icon: ShoppingBag,
            label: "Shop Directory",
            enabled: canAccessMarketRegistry,
          },
        ],
      },
      {
        view: "",
        icon: Wallet,
        label: "Payments",
        enabled: isAdmin || isVendor,
        children: [
          {
            view: "billing-overview",
            icon: LayoutDashboard,
            label: "Overview",
            enabled: isAdmin,
          },
          {
            view: "billing-invoices",
            icon: FileText,
            label: "Invoices",
            enabled: isAdmin,
          },
          {
            view: "billing-online",
            icon: Wallet,
            label: "Online Payments",
            enabled: isAdmin,
          },
          {
            view: "billing-offline",
            icon: FileText,
            label: "Offline Payments",
            enabled: isAdmin,
          },
          {
            view: "billing-refunds",
            icon: Wallet,
            label: "Refunds",
            enabled: isAdmin,
          },
          {
            view: "billing-reconciliation",
            icon: ShieldCheck,
            label: "Reconciliation",
            enabled: isAdmin,
          },
          {
            view: "payments-overview",
            icon: LayoutDashboard,
            label: "Overview",
            enabled: isVendor,
          },
          {
            view: "payments-pay-rent",
            icon: Wallet,
            label: "Pay Rent",
            enabled: isVendor,
          },
          {
            view: "payments-invoices",
            icon: FileText,
            label: "Invoices",
            enabled: isVendor,
          },
          {
            view: "payments-history",
            icon: FileText,
            label: "Payment History",
            enabled: isVendor,
          },
          {
            view: "payments-offline",
            icon: FileText,
            label: "Offline Payment",
            enabled: isVendor,
          },
        ],
      },
      {
        view: "",
        icon: Users,
        label: "Users",
        enabled: isAdmin,
        children: [
          {
            view: "vendors",
            icon: Store,
            label: "Vendors",
            enabled: isAdmin,
          },
          {
            view: "gate-staff",
            icon: ShieldCheck,
            label: "Gate Staff",
            enabled: isAdmin,
          },
          {
            view: "registrations",
            icon: UserPlus,
            label: "Registrations",
            enabled: isAdmin,
          },
          {
            view: "invite-marketmaster",
            icon: UserPlus,
            label: "Invite MarketMaster",
            enabled: user.role === UserRole.SUPER_ADMIN,
          },
        ],
      },
      {
        view: "myshop",
        icon: Store,
        label: "My Shop",
        enabled: isVendor,
      },
      {
        view: "suppliers",
        icon: Truck,
        label: "Supplier Network",
        enabled: isSupplier,
      },
      {
        view: "orders",
        icon: ShoppingBag,
        label: "Orders",
        enabled: isSupplier,
      },
      {
        view: "requisitions",
        icon: Truck,
        label: "Restock",
        enabled: false,
      },
      {
        view: "financials",
        icon: BarChart3,
        label: "Financials",
        enabled: isSupplier,
      },
      {
        view: "assets",
        icon: Camera,
        label: "Assets & Staff",
        enabled: false,
      },

      {
        view: "gate",
        icon: ShieldCheck,
        label: "Gate Control",
        enabled: isAdmin || isGateStaff,
      },
      {
        view: "qr",
        icon: QrCode,
        label: "QR Ledger",
        enabled: isSupplier,
      },
      {
        view: "applications",
        icon: FileText,
        label: "Applications",
        enabled: isUser,
      },
    ],
    [
      canAccessMarketRegistry,
      canAccessMarketsPage,
      isAdmin,
      isGateStaff,
      isSupplier,
      isUser,
      isVendor,
      roleValue,
      user.role,
    ],
  );

  const navigateToVendorPayRent = (invoiceIds?: string[]) => {
    if (invoiceIds?.length) {
      sessionStorage.setItem(
        paymentPreselectionStorageKey,
        JSON.stringify(invoiceIds),
      );
    }
    clearPaymentResultDeepLink();
    setCurrentView("payments-pay-rent");
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  useEffect(() => {
    if (currentView === "payments-result") {
      return;
    }
    syncBrowserPathForView(currentView);
  }, [currentView]);

  const renderContent = () => {
    switch (currentView) {
      // Dashboard / Overview
      case "overview":
      case "dashboard":
        if (isAdmin)
          return (
            <FinancialsModule
              role={user.role}
              marketId={user.marketId}
              onReviewClick={() => setCurrentView("registrations")}
            />
          );
        if (isVendor) return <MyShopModule user={user} />;
        if (isSupplier)
          return <SuppliersNetwork userRole={user.role} userId={user.id} />;
        if (isGateStaff) return <GateManagementModule />;
        return <UserApplications user={user} />;

      // Shared / Admin
      case "vendors":
        return (
          <VendorModule
            userRole={user.role}
            currentUserId={user.id}
            marketId={user.marketId}
          />
        );
      case "suppliers":
        return <SuppliersNetwork userRole={user.role} userId={user.id} />;
      case "shops":
        if (canAccessMarketRegistry) return <ShopsModule />;
        if (isVendor) return <MyShopModule user={user} />;
        return <UserApplications user={user} />;
      case "tickets":
        return <TicketSystem userRole={user.role} marketId={user.marketId} />;
      case "users":
        return <UserManagementModule currentUser={user} />;
      case "registrations":
        return <PendingApprovalsModule />;
      case "invite-marketmaster":
        return <InviteMarketMaster />;

      // Payment Modules
      case "payments":
      case "payments-overview":
        return <VendorPaymentsOverview />;
      case "payments-pay-rent":
        return <VendorPayRentPage />;
      case "payments-result":
        return (
          <VendorPaymentResultPage
            onGoToPayRent={() => {
              clearPaymentResultDeepLink();
              setCurrentView("payments-pay-rent");
            }}
            onGoToHistory={() => {
              clearPaymentResultDeepLink();
              setCurrentView("payments-history");
            }}
          />
        );
      case "payments-invoices":
        return <VendorInvoicesPage onPayInvoice={navigateToVendorPayRent} />;
      case "payments-history":
        return <VendorPaymentHistoryPage />;
      case "payments-offline":
        return <VendorOfflinePaymentProofPage />;
      case "payments-admin":
      case "billing-overview":
        return <AdminBillingOverviewPage />;
      case "billing-invoices":
        return <AdminBillingInvoicesPage />;
      case "billing-online":
        return <AdminOnlinePaymentsPage />;
      case "billing-offline":
        return <AdminOfflinePaymentsPage />;
      case "billing-refunds":
        return <AdminRefundsPage />;
      case "billing-reconciliation":
        return <AdminReconciliationPage />;
      case "payments-legacy":
        return (
          <VendorPaymentDashboard
            vendorId={user.vendorId || user.id}
            vendorName={user.name}
          />
        );
      case "payments-admin-legacy":
        return <AdminPaymentDashboard />;

      // Admin Specific
      case "registry":
        if (canAccessMarketsPage) return <MarketRegistry />;
        if (canAccessMarketRegistry) return <ShopsModule />;
        if (isVendor) return <MyShopModule user={user} />;
        return <UserApplications user={user} />;
      case "assets":
        return (
          <AssetManagementModule
            userRole={user.role}
            marketId={user.marketId}
          />
        );

      // Business Logic
      case "myshop":
        return <MyShopModule user={user} isSupplier={isSupplier} />;
      case "financials":
        return <FinancialsModule role={user.role} marketId={user.marketId} />;
      case "orders":
        return <OrdersModule user={user} />;
      case "requisitions":
        return <SupplyRequisitions />;

      // Gate
      case "gate":
        return <GateManagementModule />;

      // Common / User
      case "kyc":
        return <KYCModule />;
      case "applications":
        return <UserApplications user={user} />;
      case "profile":
        return <ProfileSettings />;
      case "qr":
        return <QRModule />;
      case "gate-staff":
        return <GateStaffManagement />;

      default:
        if (isAdmin)
          return <FinancialsModule role={user.role} marketId={user.marketId} />; // Default dashboard for admin
        if (isVendor) return <MyShopModule user={user} />;
        if (isSupplier)
          return <SuppliersNetwork userRole={user.role} userId={user.id} />;
        if (isGateStaff) return <GateManagementModule />;
        return <UserApplications user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <LayoutDashboard className="text-indigo-600" /> MMIS
        </div>
        <div className="flex items-center gap-4">
          <NotificationCenter />
          <button onClick={() => setSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:h-screen flex flex-col ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <div className="flex items-center gap-2 font-black text-xl text-slate-900 tracking-tight">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <LayoutDashboard size={20} />
            </div>
            MMIS
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-6">
            <div className="px-4 text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
              Main Menu
            </div>

            {navItems.map(
              (item) =>
                item.enabled && (
                  <NavItem
                    key={item.view}
                    {...item}
                    currentView={currentView}
                    setCurrentView={setCurrentView}
                    setSidebarOpen={setSidebarOpen}
                  />
                ),
            )}
          </div>

          <div className="mb-6">
            <div className="px-4 text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
              Support
            </div>
            <NavItem
              view="tickets"
              icon={Users}
              label="Help Desk"
              currentView={currentView}
              setCurrentView={setCurrentView}
              setSidebarOpen={setSidebarOpen}
            />
            {(isVendor || isSupplier) && !user.isVerified && (
              <NavItem
                view="kyc"
                icon={ShieldCheck}
                label="Verify Identity"
                currentView={currentView}
                setCurrentView={setCurrentView}
                setSidebarOpen={setSidebarOpen}
              />
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <NavItem
            view="profile"
            icon={Settings}
            label="Settings"
            currentView={currentView}
            setCurrentView={setCurrentView}
            setSidebarOpen={setSidebarOpen}
          />
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors font-medium mt-1"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Desktop Header */}
        <div className="hidden md:block">
          <Header
            user={user}
            onLogoClick={() => setCurrentView("overview")}
            onLogout={onLogout}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          {renderContent()}
        </div>

        {/* Floating Actions */}
        <AIChatbot />
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 md:hidden glass"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

type NavItemProps = NavItemConfig & {
  currentView: string;
  setCurrentView: (view: string) => void;
  setSidebarOpen: (open: boolean) => void;
};
function NavItem({
  view,
  icon: Icon,
  label,
  children,
  currentView,
  setCurrentView,
  setSidebarOpen,
}: NavItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasChildren = !!children?.length;
  const isActive =
    currentView === view ||
    (hasChildren && children?.some((child) => child.view === currentView));

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    } else {
      setCurrentView(view);
      if (window.innerWidth < 768) setSidebarOpen(false);
    }
  };

  return (
    <div className="mb-1">
      <button
        onClick={handleClick}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors font-medium ${
          isActive
            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon size={20} />
          <span>{label}</span>
        </div>

        {hasChildren &&
          (isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
      </button>

      {hasChildren && isOpen && (
        <div className="ml-6 mt-1 flex flex-col gap-1 border-l-2 border-slate-200 pl-3">
          {children!.map(
            (child) =>
              child.enabled && (
                <button
                  key={child.view}
                  onClick={() => {
                    setCurrentView(child.view);
                    if (window.innerWidth < 768) setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                    currentView === child.view
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <child.icon size={18} />
                  <span>{child.label}</span>
                </button>
              ),
          )}
        </div>
      )}
    </div>
  );
}
