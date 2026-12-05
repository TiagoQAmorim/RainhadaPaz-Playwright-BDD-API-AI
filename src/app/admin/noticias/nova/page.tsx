import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPostForm } from "@/components/admin/AdminPostForm";
import { adminCard } from "@/components/admin/AdminFormStyles";
import { getSessionAdmin } from "@/lib/auth";

const adminLink =
  "inline-flex items-center rounded-xl border border-parish-200 bg-white px-4 py-2 text-sm font-semibold text-parish-800 hover:bg-parish-50";

export default async function AdminNovaNoticiaPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  if (!(await getSessionAdmin())) redirect("/admin/login");
  const { erro } = await searchParams;

  return (
    <div className="space-y-6">
      <Link href="/admin/noticias" className={adminLink}>
        ← Voltar à lista
      </Link>
      {erro ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{erro}</p>
      ) : null}
      <section className={adminCard}>
        <h1 className="text-lg font-semibold text-parish-900">Nova notícia</h1>
        <div className="mt-6">
          <AdminPostForm submitLabel="Cadastrar notícia" />
        </div>
      </section>
    </div>
  );
}