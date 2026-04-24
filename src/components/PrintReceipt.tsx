import { useEffect } from 'react';
import { Button } from './ui/button';
import { Printer } from 'lucide-react';

export interface ItemRecibo {
  quantidade: number;
  preco_unitario: number;
  observacoes?: string | null;
  produto: { nome: string };
}

export interface PedidoRecibo {
  id: string;
  criado_em: string;
  numero_comanda: number;
  numero_mesa: number;
  garcom_nome: string;
  itens: ItemRecibo[];
}

interface PrintReceiptProps {
  pedido: PedidoRecibo;
  onClose: () => void;
}

export function PrintReceipt({ pedido, onClose }: PrintReceiptProps) {
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'receipt-print-style';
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
      document.getElementById('receipt-print-style')?.remove();
    };
  }, []);

  const total = pedido.itens.reduce(
    (acc, item) => acc + item.preco_unitario * item.quantidade,
    0
  );

  const hora = new Date(pedido.criado_em).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const SEP = '─'.repeat(30);

  return (
    <>
      {/* Recibo — oculto na tela, visível ao imprimir */}
      <div
        id="receipt-print"
        style={{
          display: 'none',
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '12px',
          lineHeight: '1.5',
          padding: '2mm',
          width: '76mm',
          color: 'black',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '6px' }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', letterSpacing: '2px' }}>
            ARENA BOLA DA VEZ
          </div>
          <div style={{ fontSize: '10px' }}>Sistema de Comandas</div>
          <div>{SEP}</div>
        </div>

        <div style={{ marginBottom: '4px' }}>
          <div>Mesa: {pedido.numero_mesa}   Comanda: #{pedido.numero_comanda}</div>
          <div>Garcom: {pedido.garcom_nome}</div>
          <div>Hora: {hora}</div>
        </div>

        <div>{SEP}</div>

        {pedido.itens.map((item, i) => (
          <div key={i} style={{ marginBottom: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ flex: 1, marginRight: '4px' }}>
                {item.quantidade}x {item.produto.nome}
              </span>
              <span>R${(item.preco_unitario * item.quantidade).toFixed(2)}</span>
            </div>
            {item.observacoes && (
              <div style={{ paddingLeft: '14px', fontSize: '11px' }}>
                &gt; {item.observacoes}
              </div>
            )}
          </div>
        ))}

        <div>{SEP}</div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 'bold',
            fontSize: '14px',
            marginBottom: '6px',
          }}
        >
          <span>TOTAL:</span>
          <span>R$ {total.toFixed(2)}</span>
        </div>

        <div>{SEP}</div>

        <div style={{ textAlign: 'center', marginTop: '6px', fontSize: '11px' }}>
          Obrigado pela preferencia!
        </div>
      </div>

      {/* Notificação na tela — some ao imprimir */}
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
          <div className="bg-green-500 p-5 text-white text-center">
            <Printer className="h-10 w-10 mx-auto mb-2" />
            <h2 className="font-black text-xl">Novo Pedido!</h2>
            <p className="text-sm opacity-90 mt-1">
              Mesa {pedido.numero_mesa} — Comanda #{pedido.numero_comanda}
            </p>
            <p className="text-xs opacity-75 mt-1">Garçom: {pedido.garcom_nome}</p>
          </div>

          <div className="p-4 space-y-1 max-h-60 overflow-y-auto">
            {pedido.itens.map((item, i) => (
              <div key={i} className="flex justify-between text-sm py-0.5">
                <span className="text-gray-700">
                  {item.quantidade}x {item.produto.nome}
                </span>
                <span className="font-semibold tabular-nums">
                  R$ {(item.preco_unitario * item.quantidade).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="border-t pt-2 mt-2 flex justify-between font-black text-base">
              <span>Total</span>
              <span className="text-primary">R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="p-4 pt-0 flex gap-2">
            <Button variant="outline" className="flex-1 gap-1" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Reimprimir
            </Button>
            <Button className="flex-1" onClick={onClose}>
              OK
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
