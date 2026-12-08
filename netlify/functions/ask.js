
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

  try {
    const body = await request.json();
    const question = body.question || "";

    return new Response(
      JSON.stringify({
        answer: `¡Hola! Soy HumanIA. Recibí tu pregunta: "${question}". Mi conexión funciona, pero todavía necesito conectar mi inteligencia artificial para responderla.`
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "No se pudo procesar la pregunta." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};
