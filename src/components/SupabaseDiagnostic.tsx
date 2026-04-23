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
    setStatus('testing');
    try {
      if (!supabase || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder')) {
        throw new Error("Supabase não configurado no projeto.");
      }

      // Adicionando um timeout para evitar que fique em 'testing' para sempre
      const connectionPromise = supabase.from('mesas').select('*').limit(1);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout na conexão")), 5000)
      );

      await Promise.race([connectionPromise, timeoutPromise]);
      
      console.log("✅ Supabase conectado com sucesso");
      setStatus('connected');
      setErrorMessage(null);
    } catch (error: any) {
      console.error("❌ Erro ao conectar com Supabase:", error);
      setStatus('error');
      setErrorMessage(error.message || 'Erro desconhecido');
      // Toast opcional para evitar spam
    }
  };

  const testWrite = async () => {
    setIsTestingWrite(true);
    try {
      // 6. TESTE DE ESCRITA - Inserir registro teste na tabela comandas
      const { error } = await supabase.from('comandas').insert({
        numero: 9999,
        status: 'aberta',
        data_abertura: new Date().toISOString(),
        // Usamos um ID de mesa aleatório ou nulo se permitido, 
        // mas aqui vamos apenas testar a permissão de escrita.
        // Se a tabela exigir mesa_id, pode falhar, mas o erro dirá se foi conexão ou RLS.
      }).select();

      if (error) throw error;
      
      toast.success("Sucesso: Registro de teste inserido (e pode ser removido manualmente)");
      console.log("✅ Teste de escrita realizado com sucesso");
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
        {/* 4. INDICADOR VISUAL NA INTERFACE */}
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
            <><XCircle className="h-3 w-3" /> Sem conexão com Supabase</>
          ) : (
            <><Activity className="h-3 w-3 animate-pulse" /> Testando conexão...</>
          )}
        </div>

        {/* 6. TESTE DE ESCRITA - Botão temporário */}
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
      
      {status === 'error' && (
        <div className="bg-destructive text-white text-[10px] text-center py-1 font-bold animate-pulse">
          SISTEMA EM MODO CRÍTICO: VERIFIQUE A CONEXÃO COM O SUPABASE
        </div>
      )}
    </div>
  );
}
