
import React from "react";
import { createRoot } from "react-dom/client";
import { Gift, Users, Heart, PartyPopper } from "lucide-react";
import "./style.css";

function App() {
  return (
    <main className="pagina">
      <header className="topo">
        <div className="marca">
          <Gift size={30} />
          <span>Amigo Secreto em Família</span>
        </div>
      </header>

      <section className="hero">
        <div className="icone-principal">
          <PartyPopper size={46} />
        </div>

        <p className="subtitulo">UMA TRADIÇÃO CHEIA DE CARINHO</p>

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
          <button className="botao principal">
            <Gift size={19} />
            Participar do sorteio
          </button>

          <button className="botao secundario">
            Entrar na minha conta
          </button>
        </div>
      </section>

      <section className="recursos">
        <div className="recurso">
          <Users size={28} />
          <h3>Família reunida</h3>
          <p>Todos podem participar, inclusive as crianças com seus responsáveis.</p>
        </div>

        <div className="recurso">
          <Gift size={28} />
          <h3>Sorteio organizado</h3>
          <p>Um sorteio simples, justo e sem repetir participantes.</p>
        </div>

        <div className="recurso">
          <Heart size={28} />
          <h3>Mais carinho</h3>
          <p>Compartilhe a alegria de presentear quem você ama.</p>
        </div>
      </section>

      <footer>
        Feito com ❤️ para reunir famílias.
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
      
