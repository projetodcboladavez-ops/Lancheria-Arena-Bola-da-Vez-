import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-CeF--8aT.js";
import { d as Route, u as useAuth, a as useNavigate, b as supabase, t as toast } from "./router-CuttjW7A.js";
import { B as Button } from "./button-BuKIwsUk.js";
import { D as Dialog, a as DialogContent, b as DialogHeader, c as DialogTitle, k as DialogDescription } from "./dialog-B6dHxjOy.js";
import { C as ChevronLeft } from "./chevron-left-CTsDF1Rd.js";
import { C as CircleCheck, Q as QrCode, a as CreditCard, B as Banknote } from "./qr-code-CMV1Rx6X.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./createLucideIcon-DlXY-38E.js";
function CaixaComandaDetailComponent() {
  const {
    id
  } = Route.useParams();
  const [comanda, setComanda] = reactExports.useState(null);
  const [itens, setItens] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [isPaymentOpen, setIsPaymentOpen] = reactExports.useState(false);
  const [processing, setProcessing] = reactExports.useState(false);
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
      toast.error("Erro ao carregar detalhes");
    } finally {
      setLoading(false);
    }
  }, [id]);
  reactExports.useEffect(() => {
    fetchData();
  }, [fetchData]);
  const total = itens.reduce((acc, item) => acc + item.preco_unitario * item.quantidade, 0);
  const handleFinalizarPagamento = async (formaPagamento) => {
    if (!comanda) return;
    setProcessing(true);
    try {
      const {
        error: pgError
      } = await supabase.from("pagamentos").insert({
        comanda_id: comanda.id,
        valor_total: total,
        forma_pagamento: formaPagamento,
        data_pagamento: (/* @__PURE__ */ new Date()).toISOString()
      });
      if (pgError) throw pgError;
      const {
        error: comandaError
      } = await supabase.from("comandas").update({
        status: "fechada",
        data_fechamento: (/* @__PURE__ */ new Date()).toISOString()
      }).eq("id", comanda.id);
      if (comandaError) throw comandaError;
      toast.success("Pagamento realizado e comanda fechada!");
      setIsPaymentOpen(false);
      navigate({
        to: "/caixa"
      });
    } catch (error) {
      console.error("Error finishing payment:", error);
      toast.error("Erro ao finalizar pagamento");
    } finally {
      setProcessing(false);
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-screen items-center justify-center", children: "Carregando..." });
  }
  if (!comanda) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4", children: "Comanda não encontrada." });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-gray-50 pb-24", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-white border-b p-4 flex items-center gap-4 sticky top-0 z-10", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", onClick: () => navigate({
        to: "/caixa"
      }), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-6 w-6 text-gray-500" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-xl font-black", children: [
          "Comanda #",
          comanda.numero
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-gray-400 font-bold uppercase", children: [
          "Mesa ",
          comanda.mesa?.numero
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "p-4 space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-primary text-white rounded-3xl p-6 shadow-xl shadow-primary/20", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-bold opacity-70 uppercase mb-1", children: "Total a Pagar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-4xl font-black", children: [
          "R$ ",
          total.toFixed(2)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-bold text-gray-500 uppercase px-1", children: "Itens da Conta" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl border shadow-sm divide-y overflow-hidden", children: [
          itens.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 flex justify-between items-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gray-100 font-bold text-sm h-8 w-8 rounded-lg flex items-center justify-center", children: item.quantidade }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-sm", children: item.produto?.nome }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] text-gray-400", children: [
                  "R$ ",
                  item.preco_unitario.toFixed(2),
                  " cada"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold text-sm", children: [
              "R$ ",
              (item.preco_unitario * item.quantidade).toFixed(2)
            ] })
          ] }, item.id)),
          itens.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-10 text-center text-gray-400", children: "Nenhum item consumido." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed bottom-0 left-0 right-0 p-4 bg-white border-t", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "w-full h-16 text-xl font-black gap-3 rounded-2xl bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200", onClick: () => setIsPaymentOpen(true), disabled: total === 0, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-6 w-6" }),
      " RECEBER PAGAMENTO"
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: isPaymentOpen, onOpenChange: setIsPaymentOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "sm:max-w-md rounded-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { className: "text-2xl font-black text-center", children: "Forma de Pagamento" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { className: "text-center font-bold text-primary text-lg", children: [
          "Total: R$ ",
          total.toFixed(2)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 py-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary", onClick: () => handleFinalizarPagamento("pix"), disabled: processing, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-blue-100 p-2 rounded-xl text-blue-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(QrCode, { className: "h-6 w-6" }) }),
          "PIX"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary", onClick: () => handleFinalizarPagamento("credito"), disabled: processing, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-purple-100 p-2 rounded-xl text-purple-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CreditCard, { className: "h-6 w-6" }) }),
          "CARTÃO CRÉDITO"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary", onClick: () => handleFinalizarPagamento("debito"), disabled: processing, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-orange-100 p-2 rounded-xl text-orange-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CreditCard, { className: "h-6 w-6" }) }),
          "CARTÃO DÉBITO"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary", onClick: () => handleFinalizarPagamento("dinheiro"), disabled: processing, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-green-100 p-2 rounded-xl text-green-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-6 w-6" }) }),
          "DINHEIRO"
        ] })
      ] })
    ] }) })
  ] });
}
export {
  CaixaComandaDetailComponent as component
};
