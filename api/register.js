
import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  try {
    const { nome, telefone, senha } = req.body || {};

    if (!nome || !telefone || !senha) {
      return res.status(400).json({
        error: "Preencha todos os campos."
      });
    }

    const numero = String(telefone).replace(/\D/g, "");

    if (numero.length < 10 || numero.length > 13) {
      return res.status(400).json({
        error: "Informe um número de celular válido, com DDD."
      });
    }

    if (String(senha).length < 6) {
      return res.status(400).json({
        error: "A senha precisa ter pelo menos 6 caracteres."
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      throw new Error("Configuração do servidor incompleta.");
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const email = `familia${numero}@amigosecreto.invalid`;

    const { data: usuarioExistente } = await admin
      .from("family_members")
      .select("id")
      .eq("phone", numero)
      .maybeSingle();

    if (usuarioExistente) {
      return res.status(409).json({
        error: "Este telefone já está cadastrado."
      });
    }

    const { data: authData, error: authError } =
      await admin.auth.admin.createUser({
        email,
        password: senha,
        email_confirm: true,
        user_metadata: { full_name: String(nome).trim() }
      });

    if (authError) {
      return res.status(400).json({
        error: authError.message
      });
    }

    const { error: profileError } = await admin
      .from("family_members")
      .insert({
        auth_user_id: authData.user.id,
        full_name: String(nome).trim(),
        phone: numero,
        is_dependent: false,
        is_admin: false
      });

    if (profileError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      return res.status(400).json({
        error: "Não foi possível salvar o perfil. " + profileError.message
      });
    }

    return res.status(201).json({
      message: "Cadastro realizado com sucesso."
    });

  } catch (error) {
    console.error("Erro no cadastro:", error);
    return res.status(500).json({
      error: "Erro interno ao realizar cadastro."
    });
  }
}
