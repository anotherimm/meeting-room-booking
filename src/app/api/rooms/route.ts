import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RowDataPacket } from "mysql2";

// mengambil semua ruangan
export async function GET() {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            "SELECT * FROM rooms ORDER BY name ASC"
        );
        return NextResponse.json(rows);
    } catch (error) {
        console.error("Get rooms error:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data ruangan" },
            { status: 500 }
        );
    }
}

//membuat ruangan baru (admin only)
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { error: "Hanya admin yang dapat menambah ruangan" },
                { status: 403 }
            );
        }

        const { name, capacity, location, description } = await request.json();

        if (!name || !capacity || !location) {
            return NextResponse.json(
                { error: "Nama, kapasitas, dan lokasi harus diisi" },
                { status: 400 }
            );
        }

        // cek apakah nama ruangan sudah ada
        const [existing] = await pool.execute<RowDataPacket[]>(
            "SELECT id FROM rooms WHERE name = ?",
            [name]
        );

        if (existing.length > 0) {
            return NextResponse.json(
                { error: "Nama ruangan sudah ada" },
                { status: 400 }
            );
        }

        await pool.execute(
            "INSERT INTO rooms (name, capacity, location, description) VALUES (?, ?, ?, ?)",
            [name, capacity, location, description || null]
        );

        return NextResponse.json(
            { message: "Ruangan berhasil ditambahkan" },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create room error:", error);
        return NextResponse.json(
            { error: "Gagal menambah ruangan" },
            { status: 500 }
        );
    }
}
