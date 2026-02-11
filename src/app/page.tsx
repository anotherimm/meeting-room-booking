"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div className="home-container">
      <div className="home-hero">
        <h1>Meeting Room<br />Booking System</h1>
        <p>
          Kelola peminjaman ruangan meeting dengan mudah dan efisien.
          Booking ruangan, cek ketersediaan, dan hindari bentrok jadwal.
        </p>
        <div className="home-actions">
          {session ? (
            <>
              <Link href="/dashboard" className="btn btn-primary">
              Dashboard
              </Link>
              {session.user.role === "admin" && (
                <Link href="/admin" className="btn btn-secondary">
                Admin Panel
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-primary">
              Login
              </Link>
              <Link href="/register" className="btn btn-secondary">
              Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
