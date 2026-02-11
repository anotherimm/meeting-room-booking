"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

interface SidebarProps {
    type: "user" | "admin";
}

export default function Sidebar({ type }: SidebarProps) {
    const pathname = usePathname();
    const { data: session } = useSession();

    const userNavItems = [
        { href: "/dashboard", label: "Ruangan" },
        { href: "/dashboard/my-bookings", label: "Booking Saya"},
    ];

    const adminNavItems = [
        { href: "/admin", label: "Dashboard"},
        { href: "/admin/rooms", label: "Kelola Ruangan" },
        { href: "/admin/bookings", label: "Semua Booking" },
    ];

    const navItems = type === "admin" ? adminNavItems : userNavItems;

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h2>Booking Ruangan</h2>
                <span>{type === "admin" ? "Admin Panel" : "User Panel"}</span>
            </div>

            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-item ${pathname === item.href ? "active" : ""}`}
                    >
                        <span className="icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="nav-item"
                >
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}
