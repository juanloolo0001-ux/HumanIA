export default async (request) => {
  if (request.method !== "POST") {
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
      answer: "¡Hola! Soy HumanIA. Mi servidor ya está funcionando. Pronto podré responder tus preguntas."
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" }
    }
  );
};
