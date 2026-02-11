import Sidebar from "@/components/Sidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="app-layout">
            <Sidebar type="admin" />
            <main className="main-content">{children}</main>
        </div>
    );
}
