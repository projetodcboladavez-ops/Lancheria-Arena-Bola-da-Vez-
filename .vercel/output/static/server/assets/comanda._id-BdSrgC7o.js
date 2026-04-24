import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-CeF--8aT.js";
import { c as Route, u as useAuth, a as useNavigate, b as supabase, t as toast, L as Link } from "./router-CuttjW7A.js";
import { u as useRealtimeSubscription } from "./useRealtime-BuxDK3op.js";
import { B as Button } from "./button-BuKIwsUk.js";
import { C as Card, d as CardContent } from "./card-BM1feW5g.js";
import { C as ChevronLeft } from "./chevron-left-CTsDF1Rd.js";
import { c as createLucideIcon } from "./createLucideIcon-DlXY-38E.js";
import { P as Plus } from "./plus-Bbfdywe1.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode = [
  [
    "path",
    { d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z", key: "q3az6g" }
  ],
  ["path", { d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8", key: "1h4pet" }],
  ["path", { d: "M12 17.5v-11", key: "1jc1ny" }]
];
const Receipt = createLucideIcon("receipt", __iconNode);
function ComandaDetailComponent() {
  const {
    id
  } = Route.useParams();
  const [comanda, setComanda] = reactExports.useState(null);
  const [itens, setItens] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const fetchData = reactExports.useCallback(async () => {
    try {
      const {
        data: comandaData,
        error: comandaError
      } = await supabase.from("comandas").select("*, mesa:mesas(*)").eq("id", id).single();
      if (comandaError) throw comandaError;
      setComanda(comandaData);
      const {
        data: pedidosData,
        error: pedidosError
      } = await supabase.from("pedidos").select("id").eq("comanda_id", id);
      if (pedidosError) throw pedidosError;
      const pedidoIds = (pedidosData || []).map((p) => p.id);
      if (pedidoIds.length > 0) {
        const {
          data: itensData,
          error: itensError
        } = await supabase.from("itens_pedido").select("*, produto:produtos(*)").in("pedido_id", pedidoIds);
        if (itensError) throw itensError;
        setItens(itensData || []);
      } else {
        setItens([]);
      }
    } catch (error) {
      console.error("Error fetching command details:", error);
      toast.error("Erro ao carregar detalhes da comanda");
    } finally {
      setLoading(false);
    }
  }, [id]);
  reactExports.useEffect(() => {
    fetchData();
  }, [fetchData]);
  useRealtimeSubscription("itens_pedido", fetchData);
  useRealtimeSubscription("pedidos", fetchData);
  const total = itens.reduce((acc, item) => acc + item.preco_unitario * item.quantidade, 0);
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-screen items-center justify-center", children: "Carregando comanda..." });
  }
  if (!comanda) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col h-screen items-center justify-center p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4", children: "Comanda não encontrada." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => navigate({
        to: "/garcom/mesas"
      }), children: "Voltar para Mesas" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-gray-50 pb-24", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-primary p-4 text-white flex items-center gap-4 sticky top-0 z-20 shadow-lg", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "text-white hover:bg-white/10", onClick: () => navigate({
        to: "/garcom/mesas"
      }), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-6 w-6" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-black text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-black border border-white/20", children: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-lg font-black uppercase tracking-tighter leading-none", children: [
            "Comanda #",
            comanda.numero
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] font-bold opacity-70 uppercase mt-1", children: [
            "Mesa ",
            comanda.mesa?.numero,
            " • ",
            user?.nome
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "p-4 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-xl p-4 shadow-sm border flex justify-between items-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-gray-400 font-medium", children: "STATUS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-green-600 uppercase", children: comanda.status })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-gray-400 font-medium", children: "TOTAL PARCIAL" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-2xl font-black text-primary", children: [
            "R$ ",
            total.toFixed(2)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-bold text-gray-500 uppercase px-1", children: "Itens Consumidos" }),
        itens.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-xl p-10 text-center border border-dashed border-gray-300", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Receipt, { className: "h-12 w-12 text-gray-200 mx-auto mb-2" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-400 text-sm", children: "Nenhum item lançado ainda" })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: itens.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-none shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-3 flex justify-between items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-primary/10 text-primary font-bold rounded-lg h-10 w-10 flex items-center justify-center", children: [
              item.quantidade,
              "x"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-sm leading-tight", children: item.produto?.nome }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-gray-400", children: [
                "R$ ",
                item.preco_unitario.toFixed(2),
                " un"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold text-sm", children: [
            "R$ ",
            (item.preco_unitario * item.quantidade).toFixed(2)
          ] }) })
        ] }) }, item.id)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/garcom/cardapio", search: {
      comandaId: comanda.id
    }, className: "flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "w-full h-14 text-lg font-bold gap-2 rounded-xl shadow-lg shadow-primary/20", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-6 w-6" }),
      " ADICIONAR ITEM"
    ] }) }) })
  ] });
}
export {
  ComandaDetailComponent as component
};
