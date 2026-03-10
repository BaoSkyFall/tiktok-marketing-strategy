import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HistoryList from "./HistoryList";

export default async function HistoryPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: analyses, error } = await supabase
        .from("analyses")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error({ error }, "Failed to fetch analyses");
    }

    return (
        <div className="history-page">
            <div className="container">
                <h1 className="history-page__title animate-fade-in">
                    Lịch Sử <span className="gradient-text">Phân Tích</span>
                </h1>
                <p className="history-page__subtitle animate-fade-in">
                    Xem lại các phân tích kênh TikTok trước đó
                </p>

                <HistoryList analyses={analyses || []} />
            </div>
        </div>
    );
}
