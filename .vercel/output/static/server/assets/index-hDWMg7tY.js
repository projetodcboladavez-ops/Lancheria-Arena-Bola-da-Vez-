import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-CeF--8aT.js";
import { u as useAuth, a as useNavigate, s as supabaseIsConfigured, t as toast, b as supabase } from "./router-CuttjW7A.js";
import { c as createSlot, a as cn, b as cva, B as Button } from "./button-BuKIwsUk.js";
import { C as Card, a as CardHeader, b as CardTitle, c as CardDescription, d as CardContent, e as CardFooter } from "./card-BM1feW5g.js";
import { I as Input } from "./input-CgGwUQ5c.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
var NODES = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
];
var Primitive = NODES.reduce((primitive, node) => {
  const Slot = createSlot(`Primitive.${node}`);
  const Node = reactExports.forwardRef((props, forwardedRef) => {
    const { asChild, ...primitiveProps } = props;
    const Comp = asChild ? Slot : node;
    if (typeof window !== "undefined") {
      window[/* @__PURE__ */ Symbol.for("radix-ui")] = true;
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Comp, { ...primitiveProps, ref: forwardedRef });
  });
  Node.displayName = `Primitive.${node}`;
  return { ...primitive, [node]: Node };
}, {});
var NAME = "Label";
var Label$1 = reactExports.forwardRef((props, forwardedRef) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Primitive.label,
    {
      ...props,
      ref: forwardedRef,
      onMouseDown: (event) => {
        const target = event.target;
        if (target.closest("button, input, select, textarea")) return;
        props.onMouseDown?.(event);
        if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
      }
    }
  );
});
Label$1.displayName = NAME;
var Root = Label$1;
const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);
const Label = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(Root, { ref, className: cn(labelVariants(), className), ...props }));
Label.displayName = Root.displayName;
function LoginComponent() {
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false);
  const {
    login
  } = useAuth();
  const navigate = useNavigate();
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!supabaseIsConfigured) {
      toast.error("Supabase não configurado corretamente.");
      return;
    }
    try {
      setLoading(true);
      const {
        data,
        error
      } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      if (data.user) {
        const {
          data: profile,
          error: profileError
        } = await supabase.from("profiles").select("id, nome, email, tipo").eq("id", data.user.id).single();
        if (profileError || !profile) {
          toast.error("Perfil de usuário não encontrado na tabela de dados.");
          return;
        }
        const user = profile;
        login(user);
        toast.success(`Bem-vindo, ${user.nome}!`);
        if (user.tipo === "caixa" || user.tipo === "admin") {
          navigate({
            to: "/caixa"
          });
        } else {
          navigate({
            to: "/garcom/mesas"
          });
        }
      }
    } catch (error) {
      toast.error(error.message || "Erro ao fazer login");
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-screen items-center justify-center bg-background p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "w-full max-w-md", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-3xl font-black text-primary tracking-tighter text-center", children: "ARENA BOLA DA VEZ" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardDescription, { className: "font-bold tracking-widest text-xs text-primary uppercase", children: "Sistema de Comandas" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleEmailLogin, className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "email", className: "text-primary font-bold", children: "E-mail" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "email", type: "email", placeholder: "seu@email.com", value: email, onChange: (e) => setEmail(e.target.value), required: true, className: "border-primary/20 focus:border-primary" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "password", title: "Senha", className: "text-primary font-bold", children: "Senha" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "password", type: "password", placeholder: "••••••••", value: password, onChange: (e) => setPassword(e.target.value), required: true, className: "border-primary/20 focus:border-primary" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", className: "w-full h-12 text-lg font-bold bg-primary text-black hover:bg-primary/90", disabled: loading, children: loading ? "Entrando..." : "Entrar" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardFooter, { className: "justify-center text-xs text-primary font-bold", children: "v1.1.0 - Arena Bola da Vez" })
  ] }) });
}
export {
  LoginComponent as component
};
