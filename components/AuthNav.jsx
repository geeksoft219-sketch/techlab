"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export default function AuthNav({ mobile }) {
  const { user, loading, logout } = useAuth();
  const wrap = mobile ? "flex gap-2 pt-2" : "hidden items-center gap-2 lg:flex";
  const b1 = mobile ? "btn-navy flex-1" : "rounded-lg px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-mist";
  const b2 = mobile ? "btn-gold flex-1" : "btn-gold !py-2";
  if (loading) return <div className={wrap} />;
  return user ? (
    <div className={wrap}>
      {user.role === "ADMIN" && <Link href="/admin" className={b1}>Admin</Link>}
      <Link href="/dashboard" className={b1}>{mobile ? "Dashboard" : `${user.credits} credits`}</Link>
      <button onClick={logout} className={b2}>Logout</button>
    </div>
  ) : (
    <div className={wrap}>
      <Link href="/login" className={b1}>Login</Link>
      <Link href="/register" className={b2}>Register</Link>
    </div>
  );
}
