"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Room {
    id: number;
    name: string;
    capacity: number;
    location: string;
    description: string;
}

export default function AdminRoomsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState("");
    const [capacity, setCapacity] = useState("");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (session && session.user.role !== "admin") {
            router.push("/dashboard");
        }
    }, [session, router]);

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

    const handleAddRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const res = await fetch("/api/rooms", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    capacity: parseInt(capacity),
                    location,
                    description,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error);
            } else {
                setSuccess("Ruangan berhasil ditambahkan!");
                setName("");
                setCapacity("");
                setLocation("");
                setDescription("");
                fetchRooms();
            }
        } catch {
            setError("Terjadi kesalahan server");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                Memuat data...
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <h1>Kelola Ruangan</h1>
                <p>Tambah dan lihat semua ruangan meeting</p>
            </div>

            {/* Add Room Form */}
            <div className="admin-form-card">
                <h3>+Tambah Ruangan Baru</h3>

                {error && <div className="error-message">⚠️ {error}</div>}
                {success && <div className="success-message">✅ {success}</div>}

                <form onSubmit={handleAddRoom}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nama Ruangan</label>
                            <input
                                type="text"
                                placeholder="Contoh: Ruang Rapat C"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Kapasitas (orang)</label>
                            <input
                                type="number"
                                placeholder="10"
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                required
                                min="1"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Lokasi</label>
                        <input
                            type="text"
                            placeholder="Contoh: Lantai 2, Gedung Utama"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Deskripsi (opsional)</label>
                        <textarea
                            placeholder="Fasilitas dan keterangan ruangan..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ maxWidth: 300 }}
                        disabled={submitting}
                    >
                        {submitting ? "Menyimpan..." : "Simpan Ruangan"}
                    </button>
                </form>
            </div>

            {/* Room List */}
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
                                {room.location}
                            </div>
                            {room.description && (
                                <div className="card-info-item">
                                    {room.description}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}
