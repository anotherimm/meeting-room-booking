"use client";

import { useState, useEffect } from "react";

interface Room {
    id: number;
    name: string;
    capacity: number;
    location: string;
    description: string;
}

export default function DashboardPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [bookingDate, setBookingDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [purpose, setPurpose] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchRooms = async () => {
        try {
            const res = await fetch("/api/rooms");
            const data = await res.json();
            setRooms(data);
        } catch {
            console.error("Failed to fetch rooms");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const openBookingModal = (room: Room) => {
        setSelectedRoom(room);
        setShowModal(true);
        setError("");
        setSuccess("");
        setBookingDate("");
        setStartTime("");
        setEndTime("");
        setPurpose("");
    };

    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRoom) return;

        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const res = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roomId: selectedRoom.id,
                    bookingDate,
                    startTime,
                    endTime,
                    purpose,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error);
            } else {
                setSuccess("Booking berhasil! Ruangan telah dipesan.");
                setTimeout(() => {
                    setShowModal(false);
                }, 2000);
            }
        } catch {
            setError("Terjadi kesalahan server");
        } finally {
            setSubmitting(false);
        }
    };

    // Get today's date in YYYY-MM-DD format for min date
    const today = new Date().toISOString().split("T")[0];

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                Memuat data ruangan...
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1>Daftar Ruangan</h1>
                <p>Pilih ruangan yang tersedia untuk melakukan booking</p>
            </div>

            {rooms.length === 0 ? (
                <div className="empty-state">
                    <h3>Belum ada ruangan</h3>
                    <p>Hubungi admin untuk menambahkan ruangan.</p>
                </div>
            ) : (
                <div className="cards-grid">
                    {rooms.map((room) => (
                        <div key={room.id} className="card">
                            <div className="card-header">
                                <h3 className="card-title">{room.name}</h3>
                                <span className="card-badge badge-capacity">
                                    👥 {room.capacity} orang
                                </span>
                            </div>
                            <div className="card-info">
                                <div className="card-info-item">
                                    <span className="icon">📍</span>
                                    {room.location}
                                </div>
                                {room.description && (
                                    <div className="card-info-item">
                                        <span className="icon">📝</span>
                                        {room.description}
                                    </div>
                                )}
                            </div>
                            <button
                                className="btn btn-primary"
                                onClick={() => openBookingModal(room)}
                            >
                                 Booking Ruangan
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Booking Modal */}
            {showModal && selectedRoom && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Booking: {selectedRoom.name}</h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        {error && <div className="error-message">⚠️ {error}</div>}
                        {success && <div className="success-message">✅ {success}</div>}

                        <form onSubmit={handleBooking}>
                            <div className="form-group">
                                <label>Tanggal</label>
                                <input
                                    type="date"
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    min={today}
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Jam Mulai</label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Jam Selesai</label>
                                    <input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Keperluan</label>
                                <textarea
                                    placeholder="Jelaskan keperluan meeting..."
                                    value={purpose}
                                    onChange={(e) => setPurpose(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? "⏳ Memproses..." : "Konfirmasi Booking"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
