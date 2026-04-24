import { r as reactExports } from "./worker-entry-CeF--8aT.js";
import { b as supabase } from "./router-CuttjW7A.js";
function useRealtimeSubscription(table, callback, event = "*") {
  reactExports.useEffect(() => {
    const channel = supabase.channel(`public:${table}`).on("postgres_changes", { event, schema: "public", table }, callback).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, callback, event]);
}
export {
  useRealtimeSubscription as u
};
