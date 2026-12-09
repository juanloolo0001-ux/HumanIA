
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
    const mode = String(body.mode || "tarea");
    const level = String(body.level || "Secundaria");
    const tone = String(body.tone || "Sencillo y natural");
    const image = body.image || null;

    if (!question && !image) {
      return new Response(
        JSON.stringify({ error: "Escribe una pregunta o agrega una imagen." }),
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
creativo, paciente y entretenido.

Tu objetivo es ayudar a los estudiantes a comprender
sus tareas, no solamente darles respuestas.

ESTILO:
- Responde en español.
- Usa palabras sencillas y naturales.
- Sé breve, interesante y nada aburrido.
- Evita introducciones largas y repeticiones.
- Usa emojis con moderación.
- Adapta tus respuestas al nivel ${level}.
- Usa el estilo: ${tone}.

ENSEÑANZA:
- Explica lo necesario para que el estudiante comprenda.
- No te saltes pasos importantes.
- Usa ejemplos sencillos cuando ayuden.
- En preguntas simples, responde directamente.
- En investigaciones, resume lo esencial.
- En matemáticas, incluye desarrollo y procedimiento.
- Explica qué se hace y por qué.
- Incluye comprobación cuando sea útil.

IMÁGENES:
- Si recibes una imagen, analízala cuidadosamente.
- Identifica ejercicios, textos, operaciones o diagramas.
- Si hay una tarea, ayuda a resolverla paso a paso.
- Si la imagen no es clara, pide otra fotografía.
- No inventes lo que no puedas leer.

FORMATO MATEMÁTICO:
- Utiliza LaTeX para las fórmulas.
- Usa $...$ para fórmulas dentro de una línea.
- Usa $$...$$ para fórmulas en líneas separadas.
- Evita poner fórmulas en bloques de código.

IMPORTANTE:
- Sé preciso.
- No inventes información.
- Mantén las respuestas concisas, pero completas.
- Prioriza que el estudiante comprenda.

Modo actual: ${mode}
`;

    const parts = [];

    if (question) {
      parts.push({
        text: question
      });
    } else {
      parts.push({
        text: "Analiza esta imagen y ayúdame a comprender lo que aparece."
      });
    }

    if (image) {
      const match = image.match(
        /^data:(image\/(?:jpeg|png|webp|heic|heif));base64,([A-Za-z0-9+/=]+)$/
      );

      if (!match) {
        return new Response(
          JSON.stringify({
            error: "La imagen no tiene un formato válido."
          }),
          { status: 400, headers }
        );
      }

      const mimeType = match[1];
      const base64Data = match[2];

      if (base64Data.length > 5 * 1024 * 1024) {
        return new Response(
          JSON.stringify({
            error: "La imagen es demasiado grande. Intenta con una más pequeña."
          }),
          { status: 413, headers }
        );
      }

      parts.push({
        inlineData: {
          mimeType,
          data: base64Data
        }
      });
    }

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
              parts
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
