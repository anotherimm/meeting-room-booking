"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
    const { data: session } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({ rooms: 0, bookings: 0, todayBookings: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session && session.user.role !== "admin") {
            router.push("/dashboard");
            return;
        }

        const fetchStats = async () => {
            try {
                const [roomsRes, bookingsRes] = await Promise.all([
                    fetch("/api/rooms"),
                    fetch("/api/admin/bookings"),
                ]);
                const rooms = await roomsRes.json();
                const bookings = await bookingsRes.json();

                const today = new Date().toISOString().split("T")[0];
                const todayBookings = Array.isArray(bookings)
                    ? bookings.filter((b: { booking_date: string }) => {
                        const bd = new Date(b.booking_date).toISOString().split("T")[0];
                        return bd === today;
                    })
                    : [];

                setStats({
                    rooms: Array.isArray(rooms) ? rooms.length : 0,
                    bookings: Array.isArray(bookings) ? bookings.length : 0,
                    todayBookings: todayBookings.length,
                });
            } catch {
                console.error("Failed to fetch stats");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [session, router]);

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                Memuat dashboard...
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1>Dashboard Admin</h1>
                <p>Selamat datang, {session?.user?.name}!</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{stats.rooms}</div>
                    <div className="stat-label">Total Ruangan</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.bookings}</div>
                    <div className="stat-label">Total Booking</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.todayBookings}</div>
                    <div className="stat-label">Booking Hari Ini</div>
                </div>
            </div>
        </>
    );
}
