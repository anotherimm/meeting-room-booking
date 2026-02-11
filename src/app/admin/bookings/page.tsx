"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// mendefinisikan tipe data Booking
interface Booking {
    id: number;
    room_name: string;
    room_location: string;
    user_name: string;
    user_email: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    purpose: string;
    created_at: string;
}
// komponen utama halaman admin bookings
export default function AdminBookingsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<number | null>(null);

    useEffect(() => {
        if (session && session.user.role !== "admin") {
            router.push("/dashboard");
        }
    }, [session, router]);

    const fetchBookings = async () => {
        try {
            const res = await fetch("/api/admin/bookings");
            const data = await res.json();
            setBookings(data);
        } catch {
            console.error("Failed to fetch bookings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleDelete = async (id: number) => {
        if (!confirm("Yakin ingin menghapus booking ini?")) return;

        setDeleting(id);
        try {
            const res = await fetch(`/api/admin/bookings?id=${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setBookings(bookings.filter((b) => b.id !== id));
            } else {
                const data = await res.json();
                alert(data.error || "Gagal menghapus booking");
            }
        } catch {
            alert("Terjadi kesalahan server");
        } finally {
            setDeleting(null);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("id-ID", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatTime = (timeStr: string) => {
        return timeStr.substring(0, 5);
    };

    const getStatus = (dateStr: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingDate = new Date(dateStr);
        bookingDate.setHours(0, 0, 0, 0);

        if (bookingDate.getTime() === today.getTime()) return "today";
        if (bookingDate > today) return "upcoming";
        return "past";
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case "today":
                return "Hari Ini";
            case "upcoming":
                return "Akan Datang";
            case "past":
                return "Selesai";
            default:
                return status;
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                Memuat data booking...
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1>Semua Booking</h1>
                <p>Lihat dan kelola semua peminjaman ruangan</p>
            </div>

            {bookings.length === 0 ? (
                <div className="empty-state">
                    <h3>Belum ada booking</h3>
                    <p>Belum ada peminjaman ruangan yang tercatat.</p>
                </div>
            ) : (
                <div className="table-container">
                    <div className="table-header">
                        <h3>Total: {bookings.length} booking</h3>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Peminjam</th>
                                <th>Ruangan</th>
                                <th>Tanggal</th>
                                <th>Waktu</th>
                                <th>Keperluan</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking) => {
                                const status = getStatus(booking.booking_date);
                                return (
                                    <tr key={booking.id}>
                                        <td>
                                            <strong style={{ color: "var(--text-primary)" }}>
                                                {booking.user_name}
                                            </strong>
                                            <br />
                                            <small>{booking.user_email}</small>
                                        </td>
                                        <td>
                                            <strong style={{ color: "var(--text-primary)" }}>
                                                {booking.room_name}
                                            </strong>
                                            <br />
                                            <small>{booking.room_location}</small>
                                        </td>
                                        <td>{formatDate(booking.booking_date)}</td>
                                        <td>
                                            {formatTime(booking.start_time)} -{" "}
                                            {formatTime(booking.end_time)}
                                        </td>
                                        <td>{booking.purpose}</td>
                                        <td>
                                            <span className={`status-badge status-${status}`}>
                                                {getStatusLabel(status)}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(booking.id)}
                                                disabled={deleting === booking.id}
                                            >
                                                {deleting === booking.id ? "Menghapus..." : "🗑️ Hapus"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
