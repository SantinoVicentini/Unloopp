"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { Users } from "lucide-react";

type Member = { user_id: string; role: string };
type UserRow = { id: string; email: string | null; nombre: string | null; apellido: string | null };

interface Props {
  workspaceId: string;
  className?: string;
}

export default function WorkspaceMembersList({ workspaceId, className }: Props) {
  const supabase = useClerkSupabaseClient();
  const [members, setMembers] = useState<Member[]>([]);
  const [users, setUsers] = useState<Record<string, UserRow>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const { data: ms, error } = await supabase
          .from("workspace_members")
          .select("user_id, role")
          .eq("workspace_id", workspaceId);
        if (error) throw error;
        setMembers(ms || []);
        const ids = (ms || []).map((m) => m.user_id);
        if (ids.length) {
          const { data: us, error: e2 } = await supabase
            .from("users")
            .select("id, email, nombre, apellido")
            .in("id", ids);
          if (e2) throw e2;
          const map: Record<string, UserRow> = {};
          (us || []).forEach((u) => (map[u.id] = u as UserRow));
          setUsers(map);
        } else {
          setUsers({});
        }
      } catch (e) {
        // noop
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [workspaceId, supabase]);

  return (
    <div
      className={clsx(
        "rounded-xl border bg-card p-4 shadow-sm",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <Users className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Miembros</h3>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : members.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sólo vos por ahora.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {members.map((m) => {
            const u = users[m.user_id];
            const name = u ? `${u.nombre ?? ''} ${u.apellido ?? ''}`.trim() || u.email || u.id : m.user_id;
            return (
              <li key={m.user_id} className="flex items-center justify-between">
                <span className="truncate">{name}</span>
                <span className="text-xs text-muted-foreground">{m.role}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

