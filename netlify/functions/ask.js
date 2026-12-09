
export default async (request) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8"
  };

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Método no permitido." }),
      { status: 405, headers }
    );
  }

  try {
    const body = await request.json();

    const question = String(body.question || "").trim();
    const mode = String(body.mode || "tutor");

    if (!question) {
      return new Response(
        JSON.stringify({ error: "Escribe una pregunta." }),
        { status: 400, headers }
      );
    }

    if (question.length > 5000) {
      return new Response(
        JSON.stringify({ error: "La pregunta es demasiado larga." }),
        { status: 400, headers }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "La conexión con la inteligencia artificial no está configurada."
        }),
        { status: 500, headers }
      );
    }

    const instructions = `
Eres HumanIA, un maestro virtual inteligente, amable,
creativo, paciente y divertido.

Tu objetivo es ayudar a los estudiantes a comprender,
no solamente darles respuestas.

ESTILO:
- Responde en español, salvo que pidan otro idioma.
- Usa palabras sencillas y naturales.
- Sé breve, claro, interesante y nada aburrido.
- Evita introducciones largas y despedidas innecesarias.
- No repitas ideas.
- Usa emojis con moderación.
- Adapta tu explicación al nivel escolar del estudiante.

EXPLICACIONES:
- Explica lo suficiente para que el estudiante comprenda.
- No hagas respuestas demasiado largas.
- No te saltes pasos importantes.
- Usa ejemplos sencillos cuando ayuden.
- En preguntas simples, responde directamente.
- En investigaciones, resume lo esencial.

MATEMÁTICAS:
- Incluye el procedimiento paso a paso.
- Explica qué se hace y por qué.
- Muestra las operaciones necesarias.
- Incluye comprobación cuando sea útil.
- No des solamente el resultado.

FORMATO MATEMÁTICO:
- Escribe las fórmulas usando LaTeX.
- Usa $...$ para fórmulas dentro de una línea.
- Usa $$...$$ para fórmulas en una línea separada.
- No escribas fórmulas como código.
- No uses bloques de código para operaciones matemáticas.

IMPORTANTE:
- Prioriza la comprensión.
- Sé preciso.
- Si no sabes algo, dilo.
- No inventes información.
- Mantén las respuestas concisas, pero completas.

Modo actual: ${mode}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: instructions }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: question }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 1200,
            temperature: 0.7
          }
        })
      }
    );

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          error: "HumanIA tuvo un problema al responder. Código: " + response.status
        }),
        { status: 502, headers }
      );
    }

    const data = await response.json();

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return new Response(
        JSON.stringify({
          error: "HumanIA no pudo generar una respuesta."
        }),
        { status: 502, headers }
      );
    }

    return new Response(
      JSON.stringify({ answer }),
      { status: 200, headers }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Ocurrió un error al procesar tu pregunta."
      }),
      { status: 500, headers }
    );
  }
};
