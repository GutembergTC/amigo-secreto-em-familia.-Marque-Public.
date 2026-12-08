
import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  try {
    const { emailAtual, senha, telefone } = req.body || {};
    const numero = String(telefone || "").replace(/\D/g, "");

    if (!emailAtual || !senha || numero.length < 10 || numero.length > 13) {
      return res.status(400).json({
        error: "Informe seu e-mail atual, senha e telefone corretamente."
      });
    }

    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey || !serviceKey) {
      throw new Error("Configuração do servidor incompleta.");
    }

    const publicClient = createClient(url, anonKey);
    const admin = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: login, error: loginError } =
      await publicClient.auth.signInWithPassword({
        email: String(emailAtual).trim(),
        password: senha
      });

    if (loginError || !login.user) {
      return res.status(401).json({
        error: "Não foi possível confirmar sua conta atual."
      });
    }

    const { data: perfil, error: perfilError } = await admin
      .from("family_members")
      .select("id, phone, is_admin")
      .eq("auth_user_id", login.user.id)
      .maybeSingle();

    if (perfilError || !perfil) {
      return res.status(404).json({
        error: "Perfil não encontrado."
      });
    }

    if (perfil.is_admin !== true) {
      return res.status(403).json({
        error: "Esta conta não está autorizada a fazer esta migração."
      });
    }

    if (String(perfil.phone || "").replace(/\D/g, "") !== numero) {
      return res.status(403).json({
        error: "O telefone informado não corresponde ao perfil."
      });
    }

    const novoEmail = `familia${numero}@amigosecreto.invalid`;

    const { error: updateError } =
      await admin.auth.admin.updateUserById(login.user.id, {
        email: novoEmail,
        email_confirm: true
      });

    if (updateError) {
      return res.status(400).json({
        error: "Não foi possível atualizar o acesso: " + updateError.message
      });
    }

    return res.status(200).json({
      message: "Conta de administrador atualizada com sucesso."
    });

  } catch (error) {
    console.error("Erro na migração:", error);
    return res.status(500).json({
      error: "Erro interno ao atualizar a conta."
    });
  }
}
