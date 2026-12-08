
import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método não permitido."
    });
  }

  try {
    const { telefone, senha } = req.body || {};

    const numero = String(telefone || "").replace(/\D/g, "");

    if (numero.length < 10 || numero.length > 13 || !senha) {
      return res.status(400).json({
        error: "Informe seu telefone e sua senha corretamente."
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      throw new Error("Configuração do servidor incompleta.");
    }

    const supabase = createClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const email = `familia${numero}@amigosecreto.invalid`;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      return res.status(401).json({
        error: "Telefone ou senha incorretos."
      });
    }

    return res.status(200).json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });

  } catch (error) {
    console.error("Erro no login:", error);

    return res.status(500).json({
      error: "Não foi possível entrar. Tente novamente."
    });
  }
}
