import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/store";
import AppLayout from "@/components/layout/AppLayout";
import FeedPage from "@/pages/FeedPage";
import ArticleDetailPage from "@/pages/ArticleDetailPage";
import LoginPage from "@/pages/LoginPage";
import SubmitPage from "@/pages/SubmitPage";
import CategoriesPage from "@/pages/CategoriesPage";
import SubscriptionsPage from "@/pages/SubscriptionsPage";
import RewriteWorkbenchPage from "@/pages/RewriteWorkbenchPage";

function RequireAuth({ children }: { children: JSX.Element }) {
  const session = useAuth((s) => s.session);
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export default function App() {
  const init = useAuth((s) => s.init);
  const initialized = useAuth((s) => s.initialized);
  useEffect(() => {
    init();
  }, [init]);

  // token 校验是异步的：在结果回来之前不能让 RequireAuth 误判为未登录，
  // 否则刷新页面会被踢回登录页（即使 token 仍然有效）。
  if (!initialized) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-400">加载中…</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<FeedPage />} />
        <Route path="/article/:id" element={<ArticleDetailPage />} />
        <Route path="/article/:id/rewrite" element={<RewriteWorkbenchPage />} />
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
