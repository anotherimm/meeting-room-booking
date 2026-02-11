import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RowDataPacket } from "mysql2";

// ambil smua booking (admin only)
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT b.*, r.name as room_name, r.location as room_location, u.name as user_name, u.email as user_email
       FROM bookings b 
       JOIN rooms r ON b.room_id = r.id 
       JOIN users u ON b.user_id = u.id 
       ORDER BY b.booking_date DESC, b.start_time ASC`
        );

        return NextResponse.json(rows);
    } catch (error) {
        console.error("Admin get bookings error:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data booking" },
            { status: 500 }
        );
    }
}

// admin hapus booking
export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const bookingId = searchParams.get("id");

        if (!bookingId) {
            return NextResponse.json(
                { error: "Booking ID diperlukan" },
                { status: 400 }
            );
        }

        const [result] = await pool.execute<RowDataPacket[]>(
            "SELECT id FROM bookings WHERE id = ?",
            [bookingId]
        );

        if (result.length === 0) {
            return NextResponse.json(
                { error: "Booking tidak ditemukan" },
                { status: 404 }
            );
        }

        await pool.execute("DELETE FROM bookings WHERE id = ?", [bookingId]);

        return NextResponse.json({ message: "Booking berhasil dihapus" });
    } catch (error) {
        console.error("Admin delete booking error:", error);
        return NextResponse.json(
            { error: "Gagal menghapus booking" },
            { status: 500 }
        );
    }
}
