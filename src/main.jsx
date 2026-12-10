
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Gift,
  Users,
  Heart,
  PartyPopper,
  ArrowLeft,
  User,
  Lock,
  Phone,
  Eye,
  EyeOff
} from "lucide-react";

import { supabase } from "./supabase";
import "./style.css";

function App() {
  const [tela, setTela] = useState("inicio");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  const [recuperacao, setRecuperacao] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  // Detecta quando o usuário acessa a recuperação de senha
  useEffect(() => {
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "PASSWORD_RECOVERY") {
        setRecuperacao(true);
        setMensagem("");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  function abrirTela(novaTela) {
    setMensagem("");
    setNome("");
    setTelefone("");
    setSenha("");
    setTela(novaTela);
  }

  // Cadastro de participantes
  async function cadastrar(e) {
    e.preventDefault();
    setMensagem("");

    if (!nome.trim() || !telefone.trim() || senha.length < 6) {
      setMensagem(
        "Preencha todos os campos. A senha deve ter pelo menos 6 caracteres."
      );
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome: nome.trim(),
          telefone: telefone.replace(/\D/g, ""),
          senha
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error || "Não foi possível realizar o cadastro."
        );
      }

      setMensagem(
        "Cadastro realizado! Agora você já pode entrar na sua conta."
      );

      setTela("login");
      setSenha("");
    } catch (erro) {
      setMensagem(erro.message || "Erro ao realizar cadastro.");
    } finally {
      setCarregando(false);
    }
  }

  // Login dos participantes
  async function entrar(e) {
    e.preventDefault();
    setMensagem("");

    if (!telefone.trim() || !senha) {
      setMensagem("Informe seu telefone e sua senha.");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          telefone: telefone.replace(/\D/g, ""),
          senha
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.error || "Telefone ou senha incorretos."
        );
      }

      if (dados.access_token && dados.refresh_token) {
        const { error } = await supabase.auth.setSession({
          access_token: dados.access_token,
          refresh_token: dados.refresh_token
        });

        if (error) throw error;
      }

      setMensagem("Acesso realizado com sucesso!");
    } catch (erro) {
      setMensagem(
        erro.message || "Não foi possível entrar."
      );
    } finally {
      setCarregando(false);
    }
  }

  // Alteração da senha após recuperação
  async function salvarNovaSenha(e) {
    e.preventDefault();
    setMensagem("");

    if (novaSenha.length < 6) {
      setMensagem(
        "A senha deve ter pelo menos 6 caracteres."
      );
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagem("As senhas não são iguais.");
      return;
    }

    setCarregando(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: novaSenha
      });

      if (error) throw error;

      setMensagem(
        "Senha alterada com sucesso! Agora você pode entrar."
      );

      setRecuperacao(false);
      setNovaSenha("");
      setConfirmarSenha("");
      setSenha("");
      setTela("login");
    } catch (erro) {
      setMensagem(
        erro.message || "Não foi possível alterar a senha."
      );
    } finally {
      setCarregando(false);
    }
  }

  // Exibição da página
  return (
    <main className="pagina">

      {/* TELA DE RECUPERAÇÃO DE SENHA */}
      {recuperacao && (
        <section className="hero">
          <div className="icone-principal">
            <Lock size={40} />
          </div>

          <h1>Crie uma nova senha</h1>

          <p className="descricao">
            Digite sua nova senha e confirme para recuperar seu acesso.
          </p>

          <form
            onSubmit={salvarNovaSenha}
            style={{
              maxWidth: 420,
              margin: "30px auto 0",
              display: "grid",
              gap: 14,
              textAlign: "left"
            }}
          >
            <label>
              Nova senha

              <input
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Confirmar nova senha

              <input
                type="password"
                value={confirmarSenha}
                onChange={(e) =>
                  setConfirmarSenha(e.target.value)
                }
                placeholder="Digite a senha novamente"
                autoComplete="new-password"
                required
              />
            </label>

            {mensagem && (
              <p style={{
                color: "#7838b5",
                lineHeight: 1.5
              }}>
                {mensagem}
              </p>
            )}

            <button
              className="botao principal"
              type="submit"
              disabled={carregando}
            >
              {carregando
                ? "Salvando..."
                : "Salvar nova senha"}
            </button>
          </form>
        </section>
      )}

      {/* CONTEÚDO NORMAL DO SITE */}
      {!recuperacao && (
        <>
          <header className="topo">
            <div className="marca">
              <Gift size={30} />
              <span>Amigo Secreto em Família</span>
            </div>
          </header>

          {/* PÁGINA INICIAL */}
          {tela === "inicio" && (
            <>
              <section className="hero">
                <div className="icone-principal">
                  <PartyPopper size={46} />
                </div>

                <p className="subtitulo">
                  UMA TRADIÇÃO CHEIA DE CARINHO
                </p>

                <h1>
                  A magia de presentear
                  <br />
                  quem a gente ama!
                </h1>

                <p className="descricao">
                  Reúna sua família, organize o sorteio
                  e compartilhe momentos especiais.
                </p>

                <div className="acoes">
                  <button
                    className="botao principal"
                    onClick={() => abrirTela("cadastro")}
                  >
                    <Gift size={19} />
                    Participar do sorteio
                  </button>

                  <button
                    className="botao secundario"
                    onClick={() => abrirTela("login")}
                  >
                    Entrar na minha conta
                  </button>
                </div>
              </section>

              <section className="recursos">
                <div className="recurso">
                  <Users size={28} />
                  <h3>Família reunida</h3>
                  <p>
                    Todos podem participar, inclusive crianças
                    com seus responsáveis.
                  </p>
                </div>

                <div className="recurso">
                  <Gift size={28} />
                  <h3>Sorteio organizado</h3>
                  <p>
                    Um sorteio simples, justo e sem repetir participantes.
                  </p>
                </div>

                <div className="recurso">
                  <Heart size={28} />
                  <h3>Mais carinho</h3>
                  <p>
                    Compartilhe a alegria de presentear quem você ama.
                  </p>
                </div>
              </section>
            </>
          )}

          {/* CADASTRO E LOGIN */}
          {(tela === "cadastro" || tela === "login") && (
            <section className="hero">

              <button
                className="botao secundario"
                onClick={() => abrirTela("inicio")}
                style={{ marginBottom: 25 }}
              >
                <ArrowLeft size={18} />
                Voltar
              </button>

              <div className="icone-principal">
                {tela === "cadastro"
                  ? <User size={40} />
                  : <Lock size={40} />}
              </div>

              <h1>
                {tela === "cadastro"
                  ? "Crie sua conta"
                  : "Bem-vindo de volta!"}
              </h1>

              <p className="descricao">
                {tela === "cadastro"
                  ? "Cadastre-se para participar do Amigo Secreto em Família."
                  : "Entre com seu telefone e sua senha."}
              </p>

              <form
                onSubmit={
                  tela === "cadastro"
                    ? cadastrar
                    : entrar
                }
                style={{
                  maxWidth: 420,
                  margin: "30px auto 0",
                  display: "grid",
                  gap: 14,
                  textAlign: "left"
                }}
              >

                {tela === "cadastro" && (
                  <label>
                    Nome completo

                    <div className="campo">
                      <User size={19} />

                      <input
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Digite seu nome"
                        autoComplete="name"
                        required
                      />
                    </div>
                  </label>
                )}

                <label>
                  Número do celular

                  <div className="campo">
                    <Phone size={19} />

                    <input
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="DDD + número"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                    />
                  </div>
                </label>

                <label>
                  Senha

                  <div className="campo">
                    <Lock size={19} />

                    <input
                      type={mostrarSenha ? "text" : "password"}
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="Mínimo de 6 caracteres"
                      autoComplete={
                        tela === "cadastro"
                          ? "new-password"
                          : "current-password"
                      }
                      required
                    />

                    <button
                      type="button"
                      className="olho"
                      onClick={() =>
                        setMostrarSenha(!mostrarSenha)
                      }
                      aria-label="Mostrar ou ocultar senha"
                    >
                      {mostrarSenha
                        ? <EyeOff size={19} />
                        : <Eye size={19} />}
                    </button>
                  </div>
                </label>

                {mensagem && (
                  <p style={{
                    color: "#7838b5",
                    lineHeight: 1.5
                  }}>
                    {mensagem}
                  </p>
                )}

                <button
                  className="botao principal"
                  type="submit"
                  disabled={carregando}
                >
                  {carregando
                    ? "Aguarde..."
                    : tela === "cadastro"
                      ? "Criar minha conta"
                      : "Entrar"}
                </button>

              </form>

              <p style={{ marginTop: 24 }}>
                {tela === "cadastro"
                  ? "Já tem uma conta? "
                  : "Ainda não tem uma conta? "}

                <button
                  onClick={() =>
                    abrirTela(
                      tela === "cadastro"
                        ? "login"
                        : "cadastro"
                    )
                  }
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#7838b5",
                    fontWeight: "bold",
                    cursor: "pointer"
                  }}
                >
                  {tela === "cadastro"
                    ? "Faça login"
                    : "Cadastre-se"}
                </button>
              </p>

            </section>
          )}

          <footer>
            Feito com ❤️ para reunir famílias.
          </footer>
        </>
      )}

    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
