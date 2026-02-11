"use client";

import { useState, useEffect } from "react";

interface Booking {
    id: number;
    room_name: string;
    room_location: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    purpose: string;
    created_at: string;
}

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            const res = await fetch("/api/bookings");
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

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("id-ID", {
            weekday: "long",
            year: "numeric",
            month: "long",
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
                Memuat booking...
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1> Booking Saya</h1>
                <p>Daftar semua peminjaman ruangan Anda</p>
            </div>

            {bookings.length === 0 ? (
                <div className="empty-state">
                    <h3>Belum ada booking</h3>
                    <p>Anda belum melakukan booking ruangan apapun.</p>
                </div>
            ) : (
                <div className="table-container">
                    <div className="table-header">
                        <h3>Total: {bookings.length} booking</h3>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Ruangan</th>
                                <th>Tanggal</th>
                                <th>Waktu</th>
                                <th>Keperluan</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking) => {
                                const status = getStatus(booking.booking_date);
                                return (
                                    <tr key={booking.id}>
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
