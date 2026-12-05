'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { AdminView, User, SiteSettings, AdminInitData } from '@/lib/types';
import { getAdminToken, clearAdminAuth, getAdminUser, saveAdminAuth } from '@/lib/auth';
import { apiRequest } from '@/lib/api';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Login } from '@/components/Login';
import { Dashboard } from '@/components/Dashboard';
import { UsersManager } from '@/components/UsersManager';
import { CategoriesManager } from '@/components/CategoriesManager';
import { ProductsManager } from '@/components/ProductsManager';
import { OrdersManager } from '@/components/OrdersManager';
import { PaymentsManager } from '@/components/PaymentsManager';
import { SubscribersManager } from '@/components/SubscribersManager';
import { SettingsManager } from '@/components/SettingsManager';

const INACTIVITY_TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [sessionNotice, setSessionNotice] = useState('');
  const [view, setView] = useState<AdminView>('dashboard');
  const [currentUser, setCurrentUser] = useState<Partial<User> | null>(null);
  const [toast, setToast] = useState('');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [adminReports, setAdminReports] = useState<AdminInitData['reports'] | null>(null);
  const [initLoading, setInitLoading] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);


  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleInactivityLogout = useCallback(() => {
    clearAdminAuth();
    setLoggedIn(false);
    setCurrentUser(null);
    setSessionNotice('Your session expired after 20 minutes of inactivity. Please sign in again.');
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      handleInactivityLogout();
    }, INACTIVITY_TIMEOUT_MS);
  }, [handleInactivityLogout]);

  // Activity listeners for 20-minute inactivity
  useEffect(() => {
    if (!loggedIn) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      return;
    }

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];

    function onUserActivity() {
      resetInactivityTimer();
    }

    // Start initial timer
    resetInactivityTimer();

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, onUserActivity, { passive: true });
    });

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, onUserActivity);
      });
    };
  }, [loggedIn, resetInactivityTimer]);

  useEffect(() => {
    function handleUnauthorized(evt: Event) {
      const detail = (evt as CustomEvent<{ message?: string; code?: string }>)?.detail;
      clearAdminAuth();
      setLoggedIn(false);
      setCurrentUser(null);
      setCheckingAuth(false);
      if (detail?.code === 'SESSION_REPLACED') {
        setSessionNotice('Your session was signed out because this admin account logged in on another device.');
      } else {
        setSessionNotice(detail?.message || 'Your session has expired or is unauthorized. Please sign in again.');
      }
    }

    window.addEventListener('shopit_admin_unauthorized', handleUnauthorized);

    const token = getAdminToken();
    if (!token) {
      setLoggedIn(false);
      setCheckingAuth(false);
      return () => {
        window.removeEventListener('shopit_admin_unauthorized', handleUnauthorized);
      };
    }

    // Verify admin token and load unified admin bootstrap in a single call
    apiRequest<AdminInitData>('/api/admin/init.php', 'GET', undefined, token)
      .then((data) => {
        if (data?.profile && data.profile.role === 'admin') {
          saveAdminAuth(token, data.profile);
          setCurrentUser(data.profile);
          setLoggedIn(true);
          if (data.settings) {
            setSiteSettings(data.settings);
            setSettingsLoaded(true);
          }
          if (data.reports) setAdminReports(data.reports);
        } else {
          clearAdminAuth();
          setLoggedIn(false);
          setCurrentUser(null);
        }
      })
      .catch(() => {
        clearAdminAuth();
        setLoggedIn(false);
        setCurrentUser(null);
      })
      .finally(() => {
        setCheckingAuth(false);
      });

    return () => {
      window.removeEventListener('shopit_admin_unauthorized', handleUnauthorized);
    };
  }, []);

  const loadAdminInit = useCallback(async (token?: string) => {
    setInitLoading(true);
    try {
      const data = await apiRequest<AdminInitData>('/api/admin/init.php', 'GET', undefined, token);
      if (data) {
        if (data.profile) setCurrentUser(data.profile);
        if (data.settings) {
          setSiteSettings(data.settings);
          setSettingsLoaded(true);
        }
        if (data.reports) setAdminReports(data.reports);
      }
    } catch {
      // Keep defaults gracefully
    } finally {
      setInitLoading(false);
    }
  }, []);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  }

  function handleLoginSuccess() {
    setLoggedIn(true);
    setSessionNotice('');
    setCurrentUser(getAdminUser());
    setView('dashboard');
    notify('Welcome to ' + (siteSettings.company_name || 'ShopIt') + ' Control Room.');
    const token = getAdminToken();
    if (token) loadAdminInit(token);
  }

  function handleLogout() {
    apiRequest('/api/users/logout.php', 'POST').catch(() => {});
    clearAdminAuth();
    setLoggedIn(false);
    setCurrentUser(null);
    setAdminReports(null);
    setSettingsLoaded(false);
    setSiteSettings(DEFAULT_SITE_SETTINGS);
    setSessionNotice('');
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#f5f5f1] text-[#14212b] flex flex-col items-center justify-center p-6 text-center">
        <div className="grid size-12 place-items-center bg-[#14212b] text-xl font-black text-[#e0ee56] mb-4 animate-pulse">
          {(siteSettings.company_name?.[0] || 'S').toUpperCase()}
        </div>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#9a4e2c]">Verifying Security Credentials...</p>
      </div>
    );
  }

  if (!loggedIn) {
    return <Login onSuccess={handleLoginSuccess} sessionExpiredMsg={sessionNotice} />;
  }

  return (
    <div className="min-h-screen bg-[#f5f5f1] text-[#14212b] flex flex-col justify-between">
      {/* Navbar */}
      <Navbar
        currentView={view}
        onNavigate={setView}
        onLogout={handleLogout}
        adminName={currentUser?.first_name ? `${currentUser.first_name} ${currentUser.last_name || ''}` : 'Administrator'}
        adminEmail={currentUser?.email || 'Administrator'}
        settings={siteSettings}
      />

      {/* Main Admin Body */}
      <div className="flex-1 mx-auto w-full max-w-[1440px] px-3 sm:px-5 py-6 md:py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar */}
          <Sidebar currentView={view} onNavigate={setView} settings={siteSettings} />

          {/* View Content Canvas */}
          <main className="flex-1 min-w-0">
            {view === 'dashboard' && (
              <Dashboard
                onNavigateToProducts={() => setView('products')}
                onNavigateToOrders={() => setView('orders')}
                initData={adminReports ?? undefined}
                initLoading={initLoading}
                settings={siteSettings}
              />
            )}
            {view === 'users' && <UsersManager onNotify={notify} />}
            {view === 'categories' && <CategoriesManager onNotify={notify} />}
            {view === 'products' && <ProductsManager onNotify={notify} />}
            {view === 'orders' && <OrdersManager onNotify={notify} />}
            {view === 'payments' && <PaymentsManager onNotify={notify} />}
            {view === 'subscribers' && <SubscribersManager onNotify={notify} />}
            {view === 'settings' && (
              <SettingsManager
                onNotify={notify}
                initialSettings={settingsLoaded ? siteSettings : undefined}
                onSettingsUpdated={(newSettings) => {
                  setSiteSettings(newSettings);
                  setSettingsLoaded(true);
                }}
              />
            )}
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#14212b]/15 bg-[#14212b] px-4 sm:px-5 py-6 text-[#f5f5f1]">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50 text-center sm:text-left">
          <span>{siteSettings.company_name.toUpperCase()} ADMIN CONTROL ROOM · v2.4.0</span>
          <span>Trade & Logistics System Engine</span>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 border border-[#14212b] bg-[#e0ee56] text-[#14212b] px-4 sm:px-5 py-3 text-xs font-black uppercase tracking-[0.14em] shadow-2xl animate-in slide-in-from-bottom-5 duration-200 max-w-[calc(100vw-2rem)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
