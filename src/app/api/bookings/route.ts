import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RowDataPacket } from "mysql2";

// ambil booking user yang sedang login
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT b.*, r.name as room_name, r.location as room_location, u.name as user_name 
       FROM bookings b 
       JOIN rooms r ON b.room_id = r.id 
       JOIN users u ON b.user_id = u.id 
       WHERE b.user_id = ? 
       ORDER BY b.booking_date DESC, b.start_time ASC`,
            [session.user.id]
        );

        return NextResponse.json(rows);
    } catch (error) {
        console.error("Get bookings error:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data booking" },
            { status: 500 }
        );
    }
}

// membuat booking baru
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { roomId, bookingDate, startTime, endTime, purpose } = await request.json();

        if (!roomId || !bookingDate || !startTime || !endTime || !purpose) {
            return NextResponse.json(
                { error: "Semua field harus diisi" },
                { status: 400 }
            );
        }

        // memastikan jam mulai sebelum jam selesai
        if (startTime >= endTime) {
            return NextResponse.json(
                { error: "Jam mulai harus sebelum jam selesai" },
                { status: 400 }
            );
        }

        // cek bentrok waktu booking
        const [overlaps] = await pool.execute<RowDataPacket[]>(
            `SELECT id FROM bookings 
       WHERE room_id = ? 
       AND booking_date = ? 
       AND (
         (start_time < ? AND end_time > ?) OR
         (start_time < ? AND end_time > ?) OR
         (start_time >= ? AND end_time <= ?)
       )`,
            [roomId, bookingDate, endTime, startTime, endTime, startTime, startTime, endTime]
        );

        if (overlaps.length > 0) {
            return NextResponse.json(
                { error: "Waktu booking bentrok dengan booking lain di ruangan ini" },
                { status: 400 }
            );
        }

        // mengehitung durasi booking baru
        const [startH, startM] = startTime.split(":").map(Number);
        const [endH, endM] = endTime.split(":").map(Number);
        const newDurationMinutes = (endH * 60 + endM) - (startH * 60 + startM);

        // cek total durasi booking di hari yang sama untuk ruangan yang sama
        const [existingBookings] = await pool.execute<RowDataPacket[]>(
            `SELECT start_time, end_time FROM bookings 
       WHERE room_id = ? AND booking_date = ?`,
            [roomId, bookingDate]
        );

        let totalExistingMinutes = 0;
        for (const booking of existingBookings) {
            const st = booking.start_time.toString();
            const et = booking.end_time.toString();
            const [sh, sm] = st.split(":").map(Number);
            const [eh, em] = et.split(":").map(Number);
            totalExistingMinutes += (eh * 60 + em) - (sh * 60 + sm);
        }

        if (totalExistingMinutes + newDurationMinutes > 8 * 60) {
            const remainingMinutes = (8 * 60) - totalExistingMinutes;
            const remainingHours = Math.floor(remainingMinutes / 60);
            const remainingMins = remainingMinutes % 60;
            return NextResponse.json(
                {
                    error: `Total durasi booking ruangan ini pada tanggal tersebut sudah melebihi batas 8 jam. Sisa waktu tersedia: ${remainingHours} jam ${remainingMins} menit`,
                },
                { status: 400 }
            );
        }

        // memasukkan booking baru ke database
        await pool.execute(
            `INSERT INTO bookings (room_id, user_id, booking_date, start_time, end_time, purpose) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [roomId, session.user.id, bookingDate, startTime, endTime, purpose]
        );

        return NextResponse.json(
            { message: "Booking berhasil dibuat" },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create booking error:", error);
        return NextResponse.json(
            { error: "Gagal membuat booking" },
            { status: 500 }
        );
    }
}
