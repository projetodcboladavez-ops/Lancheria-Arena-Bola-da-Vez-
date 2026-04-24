import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-CeF--8aT.js";
import { u as useAuth, a as useNavigate, b as supabase, t as toast } from "./router-CuttjW7A.js";
import { u as useRealtimeSubscription } from "./useRealtime-BuxDK3op.js";
import { C as Card, d as CardContent } from "./card-BM1feW5g.js";
import { B as Button } from "./button-BuKIwsUk.js";
import { S as Sheet, a as SheetContent, b as SheetHeader, c as SheetTitle } from "./sheet-CwKUnrqt.js";
import { D as Dialog, a as DialogContent, b as DialogHeader, c as DialogTitle } from "./dialog-B6dHxjOy.js";
import { R as RefreshCcw, L as LogOut } from "./refresh-ccw-CsAbAgfJ.js";
import { c as createLucideIcon } from "./createLucideIcon-DlXY-38E.js";
import { P as Plus } from "./plus-Bbfdywe1.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode$1 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
const ChevronRight = createLucideIcon("chevron-right", __iconNode$1);
const __iconNode = [
  ["line", { x1: "4", x2: "20", y1: "9", y2: "9", key: "4lhtct" }],
  ["line", { x1: "4", x2: "20", y1: "15", y2: "15", key: "vyu0kd" }],
  ["line", { x1: "10", x2: "8", y1: "3", y2: "21", key: "1ggp8o" }],
  ["line", { x1: "16", x2: "14", y1: "3", y2: "21", key: "weycgp" }]
];
const Hash = createLucideIcon("hash", __iconNode);
function MesasComponent() {
  const [mesas, setMesas] = reactExports.useState([]);
  const [comandasPorMesa, setComandasPorMesa] = reactExports.useState({});
  const [mesaSelecionada, setMesaSelecionada] = reactExports.useState(null);
  const [mesaParaCriar, setMesaParaCriar] = reactExports.useState(null);
  const [numeroComanda, setNumeroComanda] = reactExports.useState("");
  const [numeroError, setNumeroError] = reactExports.useState("");
  const [criando, setCriando] = reactExports.useState(false);
  const [loading, setLoading] = reactExports.useState(true);
  const {
    user,
    logout
  } = useAuth();
  const navigate = useNavigate();
  reactExports.useEffect(() => {
    if (!user) navigate({
      to: "/"
    });
  }, [user, navigate]);
  const fetchData = reactExports.useCallback(async () => {
    try {
      setLoading(true);
      const [mesasRes, comandasRes] = await Promise.all([supabase.from("mesas").select("*").order("numero"), supabase.from("comandas").select("id, numero, mesa_id, total, pedidos(id)").eq("status", "aberta")]);
      if (mesasRes.error) throw mesasRes.error;
      if (comandasRes.error) throw comandasRes.error;
      setMesas(mesasRes.data || []);
      const comPedidos = (comandasRes.data || []).filter((c) => c.pedidos && c.pedidos.length > 0);
      const porMesa = {};
      comPedidos.forEach((c) => {
        if (!porMesa[c.mesa_id]) porMesa[c.mesa_id] = [];
        porMesa[c.mesa_id].push({
          id: c.id,
          numero: c.numero,
          mesa_id: c.mesa_id,
          total: c.total ?? 0
        });
      });
      setComandasPorMesa(porMesa);
    } catch (error) {
      toast.error(`Erro de conexão: ${error.message || "Verifique sua configuração"}`);
    } finally {
      setLoading(false);
    }
  }, []);
  reactExports.useEffect(() => {
    fetchData();
  }, [fetchData]);
  useRealtimeSubscription("mesas", fetchData);
  useRealtimeSubscription("comandas", fetchData);
  useRealtimeSubscription("pedidos", fetchData);
  const abrirDialogNumero = (mesa) => {
    setMesaParaCriar(mesa);
    setNumeroComanda("");
    setNumeroError("");
  };
  const handleConfirmarNumero = async () => {
    const num = parseInt(numeroComanda, 10);
    if (!num || num < 1 || num > 100) {
      setNumeroError("Digite um número entre 1 e 100");
      return;
    }
    const {
      data: existente
    } = await supabase.from("comandas").select("id").eq("numero", num).eq("status", "aberta").maybeSingle();
    if (existente) {
      setNumeroError(`Comanda #${num} já está em uso`);
      return;
    }
    setMesaSelecionada(null);
    setMesaParaCriar(null);
    criarNovaComanda(mesaParaCriar, num);
  };
  const criarNovaComanda = async (mesa, numero) => {
    setCriando(true);
    try {
      const {
        data: novaComanda,
        error
      } = await supabase.from("comandas").insert({
        mesa_id: mesa.id,
        status: "aberta",
        numero
      }).select().single();
      if (error) throw error;
      toast.success(`Comanda #${numero} aberta na Mesa ${mesa.numero}!`);
      navigate({
        to: "/garcom/comanda/$id",
        params: {
          id: novaComanda.id
        }
      });
    } catch (error) {
      toast.error(`Erro ao abrir comanda: ${error.message}`);
    } finally {
      setCriando(false);
    }
  };
  const handleMesaClick = (mesa) => {
    const comandas = comandasPorMesa[mesa.id] || [];
    if (comandas.length === 0) {
      abrirDialogNumero(mesa);
    } else {
      setMesaSelecionada(mesa);
    }
  };
  const handleLogout = () => {
    logout();
    navigate({
      to: "/"
    });
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col h-screen items-center justify-center gap-4 bg-gray-50", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-bold text-gray-400 uppercase tracking-widest animate-pulse", children: "Carregando Mesas..." })
    ] });
  }
  const totalOcupadas = Object.keys(comandasPorMesa).length;
  const totalLivres = mesas.length - totalOcupadas;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-gray-50 pb-20", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-primary p-5 text-white flex justify-between items-center shadow-lg sticky top-0 z-10", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-black uppercase tracking-tighter", children: "MESAS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] opacity-70 font-bold uppercase", children: [
          user?.nome,
          " · ",
          totalOcupadas,
          " ocupadas · ",
          totalLivres,
          " livres"
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "hover:bg-white/10", onClick: fetchData, children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCcw, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "hover:bg-white/10", onClick: handleLogout, children: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-5 w-5" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2", children: [
      mesas.map((mesa) => {
        const comandas = comandasPorMesa[mesa.id] || [];
        const isOcupada = comandas.length > 0;
        const totalMesa = comandas.reduce((a, c) => a + c.total, 0);
        return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: `cursor-pointer transition-all active:scale-95 border-2 ${isOcupada ? "border-red-400 bg-red-50" : "border-green-400 bg-green-50"}`, onClick: () => handleMesaClick(mesa), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-3 flex flex-col items-center justify-center gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xl font-black leading-none ${isOcupada ? "text-red-600" : "text-green-600"}`, children: mesa.numero }),
          isOcupada ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[9px] font-bold text-red-400 uppercase leading-none", children: [
              comandas.length,
              " cmd",
              comandas.length > 1 ? "s" : ""
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[9px] font-bold text-red-500 leading-none", children: [
              "R$",
              totalMesa.toFixed(0)
            ] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] uppercase font-bold text-gray-400", children: "Livre" })
        ] }) }, mesa.id);
      }),
      mesas.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "col-span-full text-center py-10 text-gray-400", children: "Nenhuma mesa cadastrada." })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed bottom-0 left-0 right-0 bg-white border-t p-3 flex justify-around", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", onClick: fetchData, className: "flex flex-col h-auto py-2 gap-1 text-primary", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-primary/10 p-2 rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCcw, { className: "h-5 w-5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold", children: "ATUALIZAR" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: !!mesaParaCriar, onOpenChange: (open) => !open && setMesaParaCriar(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-xs rounded-3xl p-0 overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { className: "bg-primary px-6 pt-6 pb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "text-white font-black text-lg text-center", children: [
          "Mesa ",
          mesaParaCriar?.numero
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-white/70 text-sm text-center font-medium", children: "Qual o número da comanda?" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 bg-gray-50 rounded-2xl p-1 border-2 border-gray-100 focus-within:border-primary transition-colors", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pl-3 text-gray-400", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Hash, { className: "h-5 w-5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "number", min: 1, max: 100, inputMode: "numeric", pattern: "[0-9]*", className: "flex-1 bg-transparent text-4xl font-black text-center outline-none py-3 w-full tabular-nums", placeholder: "—", value: numeroComanda, onChange: (e) => {
            setNumeroComanda(e.target.value);
            setNumeroError("");
          }, onKeyDown: (e) => e.key === "Enter" && handleConfirmarNumero(), autoFocus: true })
        ] }),
        numeroError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-red-500 text-sm font-bold text-center", children: numeroError }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-400 text-xs text-center", children: "Comandas físicas de 1 a 100" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "w-full h-14 text-base font-black rounded-2xl", onClick: handleConfirmarNumero, disabled: criando || !numeroComanda, children: criando ? "Abrindo..." : "ABRIR COMANDA" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sheet, { open: !!mesaSelecionada, onOpenChange: (open) => !open && setMesaSelecionada(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetContent, { side: "bottom", className: "rounded-t-2xl p-0 max-h-[70vh] flex flex-col", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SheetHeader, { className: "px-5 pt-5 pb-4 border-b shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetTitle, { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "bg-primary text-white rounded-xl px-3 py-1 font-black text-lg", children: [
          "Mesa ",
          mesaSelecionada?.numero
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-gray-500 text-sm font-normal", children: [
          (comandasPorMesa[mesaSelecionada?.id ?? ""] || []).length,
          " comanda(s) aberta(s)"
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto p-4 space-y-2", children: (comandasPorMesa[mesaSelecionada?.id ?? ""] || []).map((comanda) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 hover:border-primary/30 hover:bg-primary/5 active:scale-[0.98] transition-all text-left", onClick: () => {
        setMesaSelecionada(null);
        navigate({
          to: "/garcom/comanda/$id",
          params: {
            id: comanda.id
          }
        });
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-primary/10 text-primary rounded-xl h-12 w-12 flex items-center justify-center font-black text-sm shrink-0", children: [
            "#",
            comanda.numero
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold text-base", children: [
              "Comanda #",
              comanda.numero
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-gray-400", children: [
              "Total: R$ ",
              comanda.total.toFixed(2)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-5 w-5 text-gray-300 shrink-0" })
      ] }, comanda.id)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 border-t shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-primary/40 text-primary font-bold text-base hover:bg-primary/5 active:scale-[0.98] transition-all disabled:opacity-50", onClick: () => {
        setMesaSelecionada(null);
        if (mesaSelecionada) abrirDialogNumero(mesaSelecionada);
      }, disabled: criando, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-5 w-5" }),
        "Nova Comanda nesta Mesa"
      ] }) })
    ] }) })
  ] });
}
export {
  MesasComponent as component
};
