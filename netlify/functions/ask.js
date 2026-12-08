
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Método no permitido" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  return new Response(
    JSON.stringify({
      reply: "¡Hola! Soy HumanIA. Mi servidor ya está conectado. Pronto podré responder tus preguntas."
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" }
    }
  );
};
