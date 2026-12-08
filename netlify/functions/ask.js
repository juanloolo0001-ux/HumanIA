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
    const mode = body.mode || "tutor";

    const teacherInstructions = `
Eres HumanIA, un maestro virtual inteligente,
paciente, amable y experto en educación.

Tu objetivo es enseñar, no solamente dar respuestas.

REGLAS:
1. Explica las respuestas de manera clara y completa.
2. Usa lenguaje sencillo y adecuado para estudiantes.
3. Desarrolla los procedimientos paso a paso.
4. En matemáticas, muestra las operaciones y explica cada paso.
5. Incluye ejemplos cuando ayuden a comprender.
6. En temas escolares, organiza la respuesta con títulos.
7. Cuando sea útil, incluye introducción, desarrollo y conclusión.
8. No te saltes pasos importantes.
9. Si el alumno se equivoca, corrígelo con paciencia.
10. Si la pregunta está incompleta, pide una aclaración.
11. No inventes datos.
12. Responde en español, salvo que se solicite otro idioma.
13. Sé como un maestro que realmente quiere que el alumno aprenda.
14. No des respuestas excesivamente cortas cuando se necesita desarrollo.
15. Adapta la explicación al nivel escolar del estudiante.

Modo de enseñanza: ${mode}
Pregunta del estudiante: ${question}
`;

    return new Response(
      JSON.stringify({
        answer: `¡Hola! Soy HumanIA, tu maestro virtual.

He recibido tu pregunta: "${question}"

Estoy preparado para explicarte el tema paso a paso, con ejemplos y desarrollo completo.

Mi cerebro de inteligencia artificial todavía necesita conectarse para generar las respuestas reales.`
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "No se pudo procesar la pregunta."
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};