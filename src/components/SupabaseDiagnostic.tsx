import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Activity } from 'lucide-react';

export function SupabaseDiagnostic() {
  const [status, setStatus] = useState<'testing' | 'connected' | 'error'>('testing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTestingWrite, setIsTestingWrite] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const url = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL;
    if (!url || url.includes('placeholder')) {
      setStatus('error');
      setErrorMessage("Supabase não configurado");
      return;
    }

    setStatus('testing');
    try {
      // Timeout de 2 segundos para o teste inicial
      const { error } = await supabase.from('mesas').select('*').limit(1).abortSignal(AbortSignal.timeout(2000));
      
      if (error) throw error;

      console.log("✅ Supabase conectado com sucesso");
      setStatus('connected');
      setErrorMessage(null);
    } catch (error: any) {
      console.error("❌ Erro ao conectar com Supabase:", error);
      setStatus('error');
      setErrorMessage(error.message || 'Erro de conexão');
    }
  };

  const testWrite = async () => {
    setIsTestingWrite(true);
    try {
      const { error } = await supabase.from('comandas').insert({
        numero: 9999,
        status: 'aberta',
        data_abertura: new Date().toISOString(),
      }).select();

      if (error) throw error;
      
      toast.success("Sucesso: Registro de teste inserido");
    } catch (error: any) {
      console.error("❌ Erro no teste de escrita:", error);
      toast.error(`Erro no teste de escrita: ${error.message}`);
    } finally {
      setIsTestingWrite(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 py-2 flex justify-between items-center">
        <div className={`pointer-events-auto flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm border ${
          status === 'connected' 
            ? 'bg-green-500/10 text-green-600 border-green-500/20' 
            : status === 'error'
            ? 'bg-destructive/10 text-destructive border-destructive/20'
            : 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
        }`}>
          {status === 'connected' ? (
            <><CheckCircle2 className="h-3 w-3" /> Conectado ao banco</>
          ) : status === 'error' ? (
            <><XCircle className="h-3 w-3" /> Sem conexão</>
          ) : (
            <><Activity className="h-3 w-3 animate-pulse" /> Testando...</>
          )}
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={testWrite}
          disabled={isTestingWrite || status !== 'connected'}
          className="pointer-events-auto h-7 text-[9px] font-black uppercase bg-white/80 backdrop-blur-sm border-primary/20 hover:bg-primary hover:text-white transition-all shadow-sm"
        >
          {isTestingWrite ? "Testando..." : "Testar conexão (Escrita)"}
        </Button>
      </div>
      
      {status === 'error' && !window.location.hostname.includes('lovableproject.com') && (
        <div className="bg-destructive text-white text-[10px] text-center py-1 font-bold animate-pulse flex flex-col items-center gap-1">
          <span>SISTEMA EM MODO DEMO: SUPABASE NÃO CONFIGURADO</span>
          <span className="opacity-80 font-normal">
            Dica: Se estiver usando o Supabase Externo, as variáveis devem ser 
            <strong>VITE_SUPABASE_URL</strong> e <strong>VITE_SUPABASE_ANON_KEY</strong>.
          </span>
        </div>
      )}
    </div>
  );
}
