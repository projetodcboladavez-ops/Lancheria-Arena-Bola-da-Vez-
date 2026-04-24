import { useState, useEffect, useCallback, useRef } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent } from '../../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { toast } from 'sonner';
import {
  LogOut, RefreshCcw, Table as TableIcon, Banknote, CreditCard,
  QrCode, Smartphone, TrendingUp, ClipboardList, DoorOpen,
  AlertTriangle, CheckCircle2, X,
} from 'lucide-react';
import { PrintReceipt, PedidoRecibo } from '../../components/PrintReceipt';

export const Route = createFileRoute('/caixa/')({
  beforeLoad: ({ context, location }) => {
    // This will be called before the route is loaded
    // We can add auth check here if needed
  },
  component: CaixaDashboardComponent,
});

interface SessaoCaixa {
  fundo_inicial: number;
  opened_at: string;
  operador_nome: string;
}

interface StatsHoje {
  mesas_atendidas: number;
  pedidos_realizados: number;
  comandas_abertas: number;
  total_faturado: number;
  por_forma: Record<string, number>;
}

interface ComandaAberta {
  id: string;
  numero: number;
  mesa: { numero: number };
  data_abertura: string;
  total: number;
}

const STORAGE_KEY = 'arena_sessao_caixa';

function inicioDoDia() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function formatCurrency(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}

// ─────────────────────────────────────────
// Tela de Abertura
// ─────────────────────────────────────────
function TelaAbertura({
  operador,
  onAbrir,
}: {
  operador: string;
  onAbrir: (fundo: number) => void;
}) {
  const [fundo, setFundo] = useState('');
  const agora = new Date().toISOString();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-white tracking-tighter uppercase">
          Arena Bola da Vez
        </h1>
        <p className="text-gray-400 text-sm mt-1 uppercase tracking-widest">
          Caixa Central
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-primary p-5 text-white">
          <div className="flex items-center gap-2 mb-1">
            <DoorOpen className="h-5 w-5" />
            <span className="font-black text-lg uppercase tracking-tight">Abertura de Caixa</span>
          </div>
          <p className="text-sm opacity-80 capitalize">{formatDate(agora)}</p>
          <p className="text-2xl font-black mt-1">{formatTime(agora)}</p>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-1">Operador</p>
            <p className="font-bold text-gray-900">{operador}</p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-2">
              Fundo Inicial (troco)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">
                R$
              </span>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={fundo}
                onChange={(e) => setFundo(e.target.value)}
                className="pl-10 h-12 text-lg font-bold rounded-xl"
              />
            </div>
          </div>

          <Button
            className="w-full h-14 text-base font-black rounded-xl gap-2"
            onClick={() => onAbrir(parseFloat(fundo) || 0)}
          >
            <DoorOpen className="h-5 w-5" /> ABRIR CAIXA
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Dashboard Principal
// ─────────────────────────────────────────
function CaixaDashboardComponent() {
  const [sessao, setSessao] = useState<SessaoCaixa | null>(null);
  const [stats, setStats] = useState<StatsHoje | null>(null);
  const [comandasAbertas, setComandasAbertas] = useState<ComandaAberta[]>([]);
  const [loading, setLoading] = useState(true);
  const [fechamentoOpen, setFechamentoOpen] = useState(false);
  const [obsFechamento, setObsFechamento] = useState('');
  const [fechando, setFechando] = useState(false);
  const [printQueue, setPrintQueue] = useState<PedidoRecibo[]>([]);
  const printQueueRef = useRef<PedidoRecibo[]>([]);
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  // Proteção de rota
  useEffect(() => {
    if (!loading && !user) navigate({ to: '/' });
  }, [user, loading, navigate]);

  // Carregar sessão do localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setSessao(JSON.parse(saved));
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const inicio = inicioDoDia();

      const [
        { data: pgHoje },
        { data: comandasAb },
        { data: pedidosHoje },
        { data: mesasAtendidas },
      ] = await Promise.all([
        supabase
          .from('pagamentos')
          .select('valor_total, forma_pagamento')
          .gte('data_pagamento', inicio),
        supabase
          .from('comandas')
          .select('id, numero, data_abertura, total, mesa:mesas(numero)')
          .eq('status', 'aberta')
          .gt('total', 0)
          .order('data_abertura', { ascending: false }),
        supabase
          .from('pedidos')
          .select('id', { count: 'exact', head: true })
          .gte('criado_em', inicio),
        supabase
          .from('comandas')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'fechada')
          .gte('data_fechamento', inicio),
      ]);

      const porForma: Record<string, number> = {
        dinheiro: 0, pix: 0, credito: 0, debito: 0, outra: 0,
      };
      (pgHoje || []).forEach((p: any) => {
        porForma[p.forma_pagamento] = (porForma[p.forma_pagamento] || 0) + Number(p.valor_total);
      });

      setStats({
        mesas_atendidas: mesasAtendidas?.count ?? 0,
        pedidos_realizados: pedidosHoje?.count ?? 0,
        comandas_abertas: comandasAb?.length ?? 0,
        total_faturado: Object.values(porForma).reduce((a, b) => a + b, 0),
        por_forma: porForma,
      });

      setComandasAbertas(
        (comandasAb || []).map((c: any) => ({
          id: c.id,
          numero: c.numero,
          mesa: c.mesa,
          data_abertura: c.data_abertura,
          total: c.total ?? 0,
        }))
      );
    } catch {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessao) fetchStats();
  }, [sessao, fetchStats]);

  useRealtimeSubscription('comandas', fetchStats);
  useRealtimeSubscription('pagamentos', fetchStats);
  useRealtimeSubscription('itens_pedido', fetchStats);

  // Impressão automática de novos pedidos
  useEffect(() => {
    const channel = supabase
      .channel('new-pedidos-print')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'pedidos' }, async (payload) => {
        try {
          const [{ data: pedidoData }, { data: garcomData }] = await Promise.all([
            supabase
              .from('pedidos')
              .select(`id, criado_em, comanda:comandas(numero, mesa:mesas(numero)),
                itens_pedido(quantidade, preco_unitario, observacoes, produto:produtos(nome))`)
              .eq('id', payload.new.id)
              .single(),
            supabase.from('profiles').select('nome').eq('id', payload.new.garcom_id).single(),
          ]);

          if (!pedidoData) return;
          const c = pedidoData.comanda as any;
          const recibo: PedidoRecibo = {
            id: pedidoData.id,
            criado_em: pedidoData.criado_em,
            numero_comanda: c?.numero ?? 0,
            numero_mesa: c?.mesa?.numero ?? 0,
            garcom_nome: (garcomData as any)?.nome ?? 'Garçom',
            itens: (pedidoData.itens_pedido as any[]).map((i) => ({
              quantidade: i.quantidade,
              preco_unitario: i.preco_unitario,
              observacoes: i.observacoes,
              produto: { nome: i.produto?.nome ?? '' },
            })),
          };
          printQueueRef.current = [...printQueueRef.current, recibo];
          setPrintQueue([...printQueueRef.current]);
          fetchStats();
        } catch { /* silent */ }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchStats]);

  const handleAbrirCaixa = (fundo: number) => {
    const s: SessaoCaixa = {
      fundo_inicial: fundo,
      opened_at: new Date().toISOString(),
      operador_nome: user?.nome ?? 'Caixa',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    setSessao(s);
    toast.success('Caixa aberto com sucesso!');
  };

  const handleClosePrint = () => {
    printQueueRef.current = printQueueRef.current.slice(1);
    setPrintQueue([...printQueueRef.current]);
  };

  const handleFecharCaixa = async () => {
    if ((stats?.comandas_abertas ?? 0) > 0) {
      const ok = window.confirm(
        `Existem ${stats?.comandas_abertas} comanda(s) ainda abertas. Deseja fechar o caixa mesmo assim?`
      );
      if (!ok) return;
    }
    setFechando(true);
    await new Promise((r) => setTimeout(r, 500)); // visual feedback
    localStorage.removeItem(STORAGE_KEY);
    setSessao(null);
    setFechamentoOpen(false);
    setFechando(false);
    toast.success('Caixa fechado. Até logo!');
  };

  const handleLogout = () => { logout(); navigate({ to: '/' }); };

  // Tela de abertura
  if (!sessao) {
    return <TelaAbertura operador={user?.nome ?? 'Caixa'} onAbrir={handleAbrirCaixa} />;
  }

  const formaConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
    dinheiro: { label: 'Dinheiro',      icon: <Banknote className="h-4 w-4" />,    color: 'text-green-600 bg-green-50' },
    pix:      { label: 'PIX',           icon: <Smartphone className="h-4 w-4" />,  color: 'text-blue-600 bg-blue-50' },
    debito:   { label: 'Débito',        icon: <CreditCard className="h-4 w-4" />,  color: 'text-orange-600 bg-orange-50' },
    credito:  { label: 'Crédito',       icon: <CreditCard className="h-4 w-4" />,  color: 'text-purple-600 bg-purple-50' },
    outra:    { label: 'Outros',        icon: <QrCode className="h-4 w-4" />,      color: 'text-gray-600 bg-gray-50' },
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {printQueue.length > 0 && (
        <PrintReceipt pedido={printQueue[0]} onClose={handleClosePrint} />
      )}

      {/* Header */}
      <header className="bg-primary p-4 text-white sticky top-0 z-10 shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight leading-none">
                Caixa Central
              </h1>
              <p className="text-[11px] opacity-70 uppercase tracking-wide mt-0.5">
                {sessao.operador_nome} · Aberto às {formatTime(sessao.opened_at)}
              </p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="hover:bg-white/10" onClick={fetchStats}>
              <RefreshCcw className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-white/10" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-5 max-w-4xl mx-auto">

        {/* ── Stats do dia ── */}
        <section>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            Resumo do Dia · {new Date().toLocaleDateString('pt-BR')}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Mesas Atendidas', value: stats?.mesas_atendidas ?? '—', icon: <TableIcon className="h-5 w-5" /> },
              { label: 'Pedidos',         value: stats?.pedidos_realizados ?? '—', icon: <ClipboardList className="h-5 w-5" /> },
              { label: 'Faturado',        value: stats ? formatCurrency(stats.total_faturado) : '—', icon: <TrendingUp className="h-5 w-5" />, big: true },
            ].map((s) => (
              <Card key={s.label} className="border-none shadow-sm">
                <CardContent className="p-3 text-center">
                  <div className="text-primary mx-auto mb-1 flex justify-center">{s.icon}</div>
                  <p className={`font-black leading-none ${s.big ? 'text-base' : 'text-2xl'}`}>
                    {s.value}
                  </p>
                  <p className="text-[10px] text-gray-400 uppercase mt-1 leading-none">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ── Recebimentos ── */}
        <section>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            Recebimentos de Hoje
          </p>
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden divide-y">
            {Object.entries(formaConfig).map(([key, cfg]) => {
              const valor = stats?.por_forma[key] ?? 0;
              return (
                <div key={key} className="flex items-center justify-between px-4 py-3">
                  <div className={`flex items-center gap-3`}>
                    <span className={`p-1.5 rounded-lg ${cfg.color}`}>{cfg.icon}</span>
                    <span className="font-semibold text-sm text-gray-700">{cfg.label}</span>
                  </div>
                  <span className={`font-black text-sm ${valor > 0 ? 'text-gray-900' : 'text-gray-300'}`}>
                    {formatCurrency(valor)}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
              <span className="font-black text-sm text-gray-700">Total Faturado</span>
              <span className="font-black text-primary text-base">
                {formatCurrency(stats?.total_faturado ?? 0)}
              </span>
            </div>
          </div>
        </section>

        {/* ── Comandas abertas ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Comandas Abertas
            </p>
            {(stats?.comandas_abertas ?? 0) > 0 && (
              <span className="bg-primary text-white text-xs font-black px-2 py-0.5 rounded-full">
                {stats?.comandas_abertas}
              </span>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-400 shadow-sm">
              Carregando...
            </div>
          ) : comandasAbertas.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-400 shadow-sm border border-dashed border-gray-200">
              <CheckCircle2 className="h-8 w-8 text-green-300 mx-auto mb-2" />
              Nenhuma comanda aberta
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {comandasAbertas.map((c) => (
                <Card
                  key={c.id}
                  className="border-none shadow-sm cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
                  onClick={() => navigate({ to: '/caixa/comanda/$id', params: { id: c.id } })}
                >
                  <CardContent className="p-0">
                    <div className="p-4 flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                            Comanda
                          </span>
                          <span className="font-black text-lg">#{c.numero}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-xs">
                          <TableIcon className="h-3 w-3" /> Mesa {c.mesa?.numero}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Total</p>
                        <p className="text-lg font-black text-primary">
                          {formatCurrency(c.total)}
                        </p>
                      </div>
                    </div>
                    <div className="border-t px-4 py-2 flex justify-between items-center bg-gray-50/50">
                      <p className="text-xs text-gray-400">
                        Aberta às {formatTime(c.data_abertura)}
                      </p>
                      <span className="text-xs font-bold text-primary">Ver detalhes →</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* ── Fechar Caixa ── */}
        <Button
          variant="outline"
          className="w-full h-12 font-bold border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-xl gap-2"
          onClick={() => setFechamentoOpen(true)}
        >
          <X className="h-5 w-5" /> FECHAR CAIXA
        </Button>
      </main>

      {/* ── Modal Fechamento ── */}
      <Dialog open={fechamentoOpen} onOpenChange={setFechamentoOpen}>
        <DialogContent className="max-w-md rounded-2xl p-0 gap-0 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="p-5 border-b">
            <DialogTitle className="text-xl font-black">Fechamento de Caixa</DialogTitle>
            <p className="text-sm text-gray-500 mt-1">
              {sessao.operador_nome} · Aberto às {formatTime(sessao.opened_at)}
            </p>
          </DialogHeader>

          <div className="p-5 space-y-5">

            {/* Movimento do dia */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-3">Movimento do Dia</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-2xl font-black">{stats?.mesas_atendidas ?? 0}</p>
                  <p className="text-xs text-gray-500">Mesas atendidas</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-2xl font-black">{stats?.pedidos_realizados ?? 0}</p>
                  <p className="text-xs text-gray-500">Pedidos realizados</p>
                </div>
              </div>
              {(stats?.comandas_abertas ?? 0) > 0 && (
                <div className="flex items-center gap-2 mt-2 p-3 bg-yellow-50 rounded-xl text-yellow-700 text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">
                    {stats?.comandas_abertas} comanda(s) ainda em aberto!
                  </span>
                </div>
              )}
            </div>

            {/* Recebimentos */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-3">Recebimentos</p>
              <div className="bg-gray-50 rounded-xl overflow-hidden divide-y divide-gray-100">
                {Object.entries(formaConfig).map(([key, cfg]) => {
                  const valor = stats?.por_forma[key] ?? 0;
                  return (
                    <div key={key} className="flex justify-between px-4 py-2.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`p-1 rounded ${cfg.color}`}>{cfg.icon}</span>
                        <span className="text-gray-600">{cfg.label}</span>
                      </div>
                      <span className={`font-bold ${valor > 0 ? 'text-gray-900' : 'text-gray-300'}`}>
                        {formatCurrency(valor)}
                      </span>
                    </div>
                  );
                })}
                <div className="flex justify-between px-4 py-3 bg-white">
                  <span className="font-black text-sm">Total Faturado</span>
                  <span className="font-black text-primary">{formatCurrency(stats?.total_faturado ?? 0)}</span>
                </div>
              </div>
            </div>

            {/* Conferência do caixa físico */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-3">Conferência do Caixa Físico</p>
              <div className="bg-gray-50 rounded-xl overflow-hidden divide-y divide-gray-100">
                <div className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="text-gray-600">Fundo inicial</span>
                  <span className="font-semibold">{formatCurrency(sessao.fundo_inicial)}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="text-gray-600">+ Dinheiro recebido</span>
                  <span className="font-semibold">{formatCurrency(stats?.por_forma.dinheiro ?? 0)}</span>
                </div>
                <div className="flex justify-between px-4 py-3 bg-white">
                  <span className="font-black text-sm">Esperado no caixa</span>
                  <span className="font-black text-green-600">
                    {formatCurrency(sessao.fundo_inicial + (stats?.por_forma.dinheiro ?? 0))}
                  </span>
                </div>
              </div>
            </div>

            {/* Observações */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-2">Observações</p>
              <Textarea
                placeholder="Ocorrências, divergências, observações..."
                value={obsFechamento}
                onChange={(e) => setObsFechamento(e.target.value)}
                className="resize-none rounded-xl bg-gray-50 border-none text-sm"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setFechamentoOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 font-bold gap-1"
                onClick={handleFecharCaixa}
                disabled={fechando}
              >
                {fechando ? 'Fechando...' : <><X className="h-4 w-4" /> Fechar Caixa</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
