import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-CeF--8aT.js";
import { u as useAuth, a as useNavigate, b as supabase, t as toast } from "./router-CuttjW7A.js";
import { u as useRealtimeSubscription } from "./useRealtime-BuxDK3op.js";
import { B as Button } from "./button-BuKIwsUk.js";
import { I as Input } from "./input-CgGwUQ5c.js";
import { T as Textarea } from "./textarea-CCYAdyAd.js";
import { C as Card, d as CardContent } from "./card-BM1feW5g.js";
import { X, D as Dialog, a as DialogContent, b as DialogHeader, c as DialogTitle } from "./dialog-B6dHxjOy.js";
import { c as createLucideIcon } from "./createLucideIcon-DlXY-38E.js";
import { R as RefreshCcw, L as LogOut } from "./refresh-ccw-CsAbAgfJ.js";
import { C as CircleCheck, Q as QrCode, a as CreditCard, B as Banknote } from "./qr-code-CMV1Rx6X.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode$6 = [
  ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }],
  [
    "path",
    {
      d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
      key: "116196"
    }
  ],
  ["path", { d: "M12 11h4", key: "1jrz19" }],
  ["path", { d: "M12 16h4", key: "n85exb" }],
  ["path", { d: "M8 11h.01", key: "1dfujw" }],
  ["path", { d: "M8 16h.01", key: "18s6g9" }]
];
const ClipboardList = createLucideIcon("clipboard-list", __iconNode$6);
const __iconNode$5 = [
  ["path", { d: "M11 20H2", key: "nlcfvz" }],
  [
    "path",
    {
      d: "M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z",
      key: "au4z13"
    }
  ],
  ["path", { d: "M11 4H8a2 2 0 0 0-2 2v14", key: "74r1mk" }],
  ["path", { d: "M14 12h.01", key: "1jfl7z" }],
  ["path", { d: "M22 20h-3", key: "vhrsz" }]
];
const DoorOpen = createLucideIcon("door-open", __iconNode$5);
const __iconNode$4 = [
  [
    "path",
    {
      d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
      key: "143wyd"
    }
  ],
  ["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6", key: "1itne7" }],
  ["rect", { x: "6", y: "14", width: "12", height: "8", rx: "1", key: "1ue0tg" }]
];
const Printer = createLucideIcon("printer", __iconNode$4);
const __iconNode$3 = [
  ["rect", { width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2", key: "1yt0o3" }],
  ["path", { d: "M12 18h.01", key: "mhygvu" }]
];
const Smartphone = createLucideIcon("smartphone", __iconNode$3);
const __iconNode$2 = [
  ["path", { d: "M12 3v18", key: "108xh3" }],
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M3 9h18", key: "1pudct" }],
  ["path", { d: "M3 15h18", key: "5xshup" }]
];
const Table = createLucideIcon("table", __iconNode$2);
const __iconNode$1 = [
  ["path", { d: "M16 7h6v6", key: "box55l" }],
  ["path", { d: "m22 7-8.5 8.5-5-5L2 17", key: "1t1m79" }]
];
const TrendingUp = createLucideIcon("trending-up", __iconNode$1);
const __iconNode = [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
];
const TriangleAlert = createLucideIcon("triangle-alert", __iconNode);
function PrintReceipt({ pedido, onClose }) {
  reactExports.useEffect(() => {
    const style = document.createElement("style");
    style.id = "receipt-print-style";
    style.textContent = `
      @media print {
        body * { visibility: hidden !important; }
        #receipt-print {
          display: block !important;
          visibility: visible !important;
          position: fixed !important;
          left: 0 !important;
          top: 0 !important;
          width: 76mm !important;
        }
        #receipt-print * { visibility: visible !important; }
        @page { margin: 3mm; size: 80mm auto; }
      }
    `;
    document.head.appendChild(style);
    const timer = setTimeout(() => window.print(), 600);
    return () => {
      clearTimeout(timer);
      document.getElementById("receipt-print-style")?.remove();
    };
  }, []);
  const total = pedido.itens.reduce(
    (acc, item) => acc + item.preco_unitario * item.quantidade,
    0
  );
  const hora = new Date(pedido.criado_em).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
  const SEP = "─".repeat(30);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        id: "receipt-print",
        style: {
          display: "none",
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: "12px",
          lineHeight: "1.5",
          padding: "2mm",
          width: "76mm"
        },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { textAlign: "center", marginBottom: "6px" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { fontSize: "16px", fontWeight: "bold", letterSpacing: "2px" }, children: "ARENA BOLA DA VEZ" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { fontSize: "10px" }, children: "Sistema de Comandas" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: SEP })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginBottom: "4px" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              "Mesa: ",
              pedido.numero_mesa,
              "   Comanda: #",
              pedido.numero_comanda
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              "Garcom: ",
              pedido.garcom_nome
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              "Hora: ",
              hora
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: SEP }),
          pedido.itens.map((item, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginBottom: "4px" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { style: { flex: 1, marginRight: "4px" }, children: [
                item.quantidade,
                "x ",
                item.produto.nome
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "R$",
                (item.preco_unitario * item.quantidade).toFixed(2)
              ] })
            ] }),
            item.observacoes && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { paddingLeft: "14px", fontSize: "11px" }, children: [
              "> ",
              item.observacoes
            ] })
          ] }, i)),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: SEP }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              style: {
                display: "flex",
                justifyContent: "space-between",
                fontWeight: "bold",
                fontSize: "14px",
                marginBottom: "6px"
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "TOTAL:" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "R$ ",
                  total.toFixed(2)
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: SEP }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { textAlign: "center", marginTop: "6px", fontSize: "11px" }, children: "Obrigado pela preferencia!" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-green-500 p-5 text-white text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Printer, { className: "h-10 w-10 mx-auto mb-2" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-black text-xl", children: "Novo Pedido!" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm opacity-90 mt-1", children: [
          "Mesa ",
          pedido.numero_mesa,
          " — Comanda #",
          pedido.numero_comanda
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs opacity-75 mt-1", children: [
          "Garçom: ",
          pedido.garcom_nome
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 space-y-1 max-h-60 overflow-y-auto", children: [
        pedido.itens.map((item, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-sm py-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-gray-700", children: [
            item.quantidade,
            "x ",
            item.produto.nome
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold tabular-nums", children: [
            "R$ ",
            (item.preco_unitario * item.quantidade).toFixed(2)
          ] })
        ] }, i)),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t pt-2 mt-2 flex justify-between font-black text-base", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Total" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-primary", children: [
            "R$ ",
            total.toFixed(2)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 pt-0 flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "flex-1 gap-1", onClick: () => window.print(), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Printer, { className: "h-4 w-4" }),
          " Reimprimir"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "flex-1", onClick: onClose, children: "OK" })
      ] })
    ] }) })
  ] });
}
const STORAGE_KEY = "arena_sessao_caixa";
function inicioDoDia() {
  const d = /* @__PURE__ */ new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
function formatCurrency(v) {
  return v.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}
function TelaAbertura({
  operador,
  onAbrir
}) {
  const [fundo, setFundo] = reactExports.useState("");
  const agora = (/* @__PURE__ */ new Date()).toISOString();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center mb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-3xl font-black text-white tracking-tighter uppercase", children: "Arena Bola da Vez" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gray-400 text-sm mt-1 uppercase tracking-widest", children: "Caixa Central" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-primary p-5 text-white", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(DoorOpen, { className: "h-5 w-5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-lg uppercase tracking-tight", children: "Abertura de Caixa" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm opacity-80 capitalize", children: formatDate(agora) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-black mt-1", children: formatTime(agora) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase mb-1", children: "Operador" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-gray-900", children: operador })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-gray-500 uppercase block mb-2", children: "Fundo Inicial (troco)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold", children: "R$" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", min: "0", step: "0.01", placeholder: "0,00", value: fundo, onChange: (e) => setFundo(e.target.value), className: "pl-10 h-12 text-lg font-bold rounded-xl" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "w-full h-14 text-base font-black rounded-xl gap-2", onClick: () => onAbrir(parseFloat(fundo) || 0), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(DoorOpen, { className: "h-5 w-5" }),
          " ABRIR CAIXA"
        ] })
      ] })
    ] })
  ] });
}
function CaixaDashboardComponent() {
  const [sessao, setSessao] = reactExports.useState(null);
  const [stats, setStats] = reactExports.useState(null);
  const [comandasAbertas, setComandasAbertas] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [fechamentoOpen, setFechamentoOpen] = reactExports.useState(false);
  const [obsFechamento, setObsFechamento] = reactExports.useState("");
  const [fechando, setFechando] = reactExports.useState(false);
  const [printQueue, setPrintQueue] = reactExports.useState([]);
  const printQueueRef = reactExports.useRef([]);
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
  reactExports.useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setSessao(JSON.parse(saved));
  }, []);
  const fetchStats = reactExports.useCallback(async () => {
    try {
      setLoading(true);
      const inicio = inicioDoDia();
      const [{
        data: pgHoje
      }, {
        data: comandasAb
      }, {
        data: pedidosHoje
      }, {
        data: mesasAtendidas
      }] = await Promise.all([supabase.from("pagamentos").select("valor_total, forma_pagamento").gte("data_pagamento", inicio), supabase.from("comandas").select("id, numero, data_abertura, total, mesa:mesas(numero)").eq("status", "aberta").gt("total", 0).order("data_abertura", {
        ascending: false
      }), supabase.from("pedidos").select("id").gte("criado_em", inicio), supabase.from("comandas").select("id").eq("status", "fechada").gte("data_fechamento", inicio)]);
      const porForma = {
        dinheiro: 0,
        pix: 0,
        credito: 0,
        debito: 0,
        outra: 0
      };
      (pgHoje || []).forEach((p) => {
        porForma[p.forma_pagamento] = (porForma[p.forma_pagamento] || 0) + Number(p.valor_total);
      });
      setStats({
        mesas_atendidas: mesasAtendidas?.length ?? 0,
        pedidos_realizados: pedidosHoje?.length ?? 0,
        comandas_abertas: comandasAb?.length ?? 0,
        total_faturado: Object.values(porForma).reduce((a, b) => a + b, 0),
        por_forma: porForma
      });
      setComandasAbertas((comandasAb || []).map((c) => ({
        id: c.id,
        numero: c.numero,
        mesa: c.mesa,
        data_abertura: c.data_abertura,
        total: c.total ?? 0
      })));
    } catch {
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }, []);
  reactExports.useEffect(() => {
    if (sessao) fetchStats();
  }, [sessao, fetchStats]);
  useRealtimeSubscription("comandas", fetchStats);
  useRealtimeSubscription("pagamentos", fetchStats);
  useRealtimeSubscription("itens_pedido", fetchStats);
  reactExports.useEffect(() => {
    const channel = supabase.channel("new-pedidos-print").on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "pedidos"
    }, async (payload) => {
      try {
        const [{
          data: pedidoData
        }, {
          data: garcomData
        }] = await Promise.all([supabase.from("pedidos").select(`id, criado_em, comanda:comandas(numero, mesa:mesas(numero)),
                itens_pedido(quantidade, preco_unitario, observacoes, produto:produtos(nome))`).eq("id", payload.new.id).single(), supabase.from("profiles").select("nome").eq("id", payload.new.garcom_id).single()]);
        if (!pedidoData) return;
        const c = pedidoData.comanda;
        const recibo = {
          id: pedidoData.id,
          criado_em: pedidoData.criado_em,
          numero_comanda: c?.numero ?? 0,
          numero_mesa: c?.mesa?.numero ?? 0,
          garcom_nome: garcomData?.nome ?? "Garçom",
          itens: pedidoData.itens_pedido.map((i) => ({
            quantidade: i.quantidade,
            preco_unitario: i.preco_unitario,
            observacoes: i.observacoes,
            produto: {
              nome: i.produto?.nome ?? ""
            }
          }))
        };
        printQueueRef.current = [...printQueueRef.current, recibo];
        setPrintQueue([...printQueueRef.current]);
        fetchStats();
      } catch {
      }
    }).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStats]);
  const handleAbrirCaixa = (fundo) => {
    const s = {
      fundo_inicial: fundo,
      opened_at: (/* @__PURE__ */ new Date()).toISOString(),
      operador_nome: user?.nome ?? "Caixa"
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    setSessao(s);
    toast.success("Caixa aberto com sucesso!");
  };
  const handleClosePrint = () => {
    printQueueRef.current = printQueueRef.current.slice(1);
    setPrintQueue([...printQueueRef.current]);
  };
  const handleFecharCaixa = async () => {
    if ((stats?.comandas_abertas ?? 0) > 0) {
      const ok = window.confirm(`Existem ${stats?.comandas_abertas} comanda(s) ainda abertas. Deseja fechar o caixa mesmo assim?`);
      if (!ok) return;
    }
    setFechando(true);
    await new Promise((r) => setTimeout(r, 500));
    localStorage.removeItem(STORAGE_KEY);
    setSessao(null);
    setFechamentoOpen(false);
    setFechando(false);
    toast.success("Caixa fechado. Até logo!");
  };
  const handleLogout = () => {
    logout();
    navigate({
      to: "/"
    });
  };
  if (!sessao) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(TelaAbertura, { operador: user?.nome ?? "Caixa", onAbrir: handleAbrirCaixa });
  }
  const formaConfig = {
    dinheiro: {
      label: "Dinheiro",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-4 w-4" }),
      color: "text-green-600 bg-green-50"
    },
    pix: {
      label: "PIX",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "h-4 w-4" }),
      color: "text-blue-600 bg-blue-50"
    },
    debito: {
      label: "Débito",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CreditCard, { className: "h-4 w-4" }),
      color: "text-orange-600 bg-orange-50"
    },
    credito: {
      label: "Crédito",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CreditCard, { className: "h-4 w-4" }),
      color: "text-purple-600 bg-purple-50"
    },
    outra: {
      label: "Outros",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(QrCode, { className: "h-4 w-4" }),
      color: "text-gray-600 bg-gray-50"
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-gray-50 pb-8", children: [
    printQueue.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(PrintReceipt, { pedido: printQueue[0], onClose: handleClosePrint }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "bg-primary p-4 text-white sticky top-0 z-10 shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-black uppercase tracking-tight leading-none", children: "Caixa Central" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] opacity-70 uppercase tracking-wide mt-0.5", children: [
          sessao.operador_nome,
          " · Aberto às ",
          formatTime(sessao.opened_at)
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "hover:bg-white/10", onClick: fetchStats, children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCcw, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "hover:bg-white/10", onClick: handleLogout, children: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-5 w-5" }) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "p-4 space-y-5 max-w-4xl mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-bold text-gray-500 uppercase tracking-wider mb-3", children: [
          "Resumo do Dia · ",
          (/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR")
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-3", children: [{
          label: "Mesas Atendidas",
          value: stats?.mesas_atendidas ?? "—",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Table, { className: "h-5 w-5" })
        }, {
          label: "Pedidos",
          value: stats?.pedidos_realizados ?? "—",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "h-5 w-5" })
        }, {
          label: "Faturado",
          value: stats ? formatCurrency(stats.total_faturado) : "—",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { className: "h-5 w-5" }),
          big: true
        }].map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-none shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-3 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-primary mx-auto mb-1 flex justify-center", children: s.icon }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `font-black leading-none ${s.big ? "text-base" : "text-2xl"}`, children: s.value }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-gray-400 uppercase mt-1 leading-none", children: s.label })
        ] }) }, s.label)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase tracking-wider mb-3", children: "Recebimentos de Hoje" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl shadow-sm overflow-hidden divide-y", children: [
          Object.entries(formaConfig).map(([key, cfg]) => {
            const valor = stats?.por_forma[key] ?? 0;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `flex items-center gap-3`, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `p-1.5 rounded-lg ${cfg.color}`, children: cfg.icon }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-sm text-gray-700", children: cfg.label })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-black text-sm ${valor > 0 ? "text-gray-900" : "text-gray-300"}`, children: formatCurrency(valor) })
            ] }, key);
          }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-4 py-3 bg-gray-50", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-sm text-gray-700", children: "Total Faturado" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-primary text-base", children: formatCurrency(stats?.total_faturado ?? 0) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase tracking-wider", children: "Comandas Abertas" }),
          (stats?.comandas_abertas ?? 0) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "bg-primary text-white text-xs font-black px-2 py-0.5 rounded-full", children: stats?.comandas_abertas })
        ] }),
        loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white rounded-2xl p-8 text-center text-gray-400 shadow-sm", children: "Carregando..." }) : comandasAbertas.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-2xl p-8 text-center text-gray-400 shadow-sm border border-dashed border-gray-200", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-8 w-8 text-green-300 mx-auto mb-2" }),
          "Nenhuma comanda aberta"
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3", children: comandasAbertas.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-none shadow-sm cursor-pointer hover:shadow-md transition-all active:scale-[0.98]", onClick: () => navigate({
          to: "/caixa/comanda/$id",
          params: {
            id: c.id
          }
        }), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 flex justify-between items-start", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-full", children: "Comanda" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-lg", children: [
                  "#",
                  c.numero
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 text-gray-400 text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Table, { className: "h-3 w-3" }),
                " Mesa ",
                c.mesa?.numero
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-gray-400 font-bold uppercase", children: "Total" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg font-black text-primary", children: formatCurrency(c.total) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t px-4 py-2 flex justify-between items-center bg-gray-50/50", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-gray-400", children: [
              "Aberta às ",
              formatTime(c.data_abertura)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-primary", children: "Ver detalhes →" })
          ] })
        ] }) }, c.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "w-full h-12 font-bold border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-xl gap-2", onClick: () => setFechamentoOpen(true), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-5 w-5" }),
        " FECHAR CAIXA"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: fechamentoOpen, onOpenChange: setFechamentoOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md rounded-2xl p-0 gap-0 max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { className: "p-5 border-b", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { className: "text-xl font-black", children: "Fechamento de Caixa" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-gray-500 mt-1", children: [
          sessao.operador_nome,
          " · Aberto às ",
          formatTime(sessao.opened_at)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase mb-3", children: "Movimento do Dia" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gray-50 rounded-xl p-3 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-black", children: stats?.mesas_atendidas ?? 0 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-gray-500", children: "Mesas atendidas" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gray-50 rounded-xl p-3 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-black", children: stats?.pedidos_realizados ?? 0 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-gray-500", children: "Pedidos realizados" })
            ] })
          ] }),
          (stats?.comandas_abertas ?? 0) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mt-2 p-3 bg-yellow-50 rounded-xl text-yellow-700 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold", children: [
              stats?.comandas_abertas,
              " comanda(s) ainda em aberto!"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase mb-3", children: "Recebimentos" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gray-50 rounded-xl overflow-hidden divide-y divide-gray-100", children: [
            Object.entries(formaConfig).map(([key, cfg]) => {
              const valor = stats?.por_forma[key] ?? 0;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between px-4 py-2.5 text-sm", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `p-1 rounded ${cfg.color}`, children: cfg.icon }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gray-600", children: cfg.label })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-bold ${valor > 0 ? "text-gray-900" : "text-gray-300"}`, children: formatCurrency(valor) })
              ] }, key);
            }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between px-4 py-3 bg-white", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-sm", children: "Total Faturado" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-primary", children: formatCurrency(stats?.total_faturado ?? 0) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase mb-3", children: "Conferência do Caixa Físico" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gray-50 rounded-xl overflow-hidden divide-y divide-gray-100", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between px-4 py-2.5 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gray-600", children: "Fundo inicial" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: formatCurrency(sessao.fundo_inicial) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between px-4 py-2.5 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gray-600", children: "+ Dinheiro recebido" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: formatCurrency(stats?.por_forma.dinheiro ?? 0) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between px-4 py-3 bg-white", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-sm", children: "Esperado no caixa" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-green-600", children: formatCurrency(sessao.fundo_inicial + (stats?.por_forma.dinheiro ?? 0)) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-gray-500 uppercase mb-2", children: "Observações" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Ocorrências, divergências, observações...", value: obsFechamento, onChange: (e) => setObsFechamento(e.target.value), className: "resize-none rounded-xl bg-gray-50 border-none text-sm", rows: 3 })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", className: "flex-1", onClick: () => setFechamentoOpen(false), children: "Cancelar" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "flex-1 bg-red-600 hover:bg-red-700 font-bold gap-1", onClick: handleFecharCaixa, disabled: fechando, children: fechando ? "Fechando..." : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }),
            " Fechar Caixa"
          ] }) })
        ] })
      ] })
    ] }) })
  ] });
}
export {
  CaixaDashboardComponent as component
};
