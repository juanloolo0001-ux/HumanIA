export default {
  async fetch(request, env) {
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const jsonResponse = (data, status = 200) => {
      return new Response(JSON.stringify(data), {
        status,
        headers
      });
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers
      });
    }

    if (request.method !== "POST") {
      return jsonResponse(
        { error: "Método no permitido." },
        405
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
        return jsonResponse(
          { error: "Escribe una pregunta o agrega una imagen." },
          400
        );
      }

      if (question.length > 5000) {
        return jsonResponse(
          { error: "La pregunta es demasiado larga." },
          400
        );
      }

      const apiKey = env.GEMINI_API_KEY;

      if (!apiKey) {
        return jsonResponse(
          {
            error: "La conexión con la inteligencia artificial no está configurada."
          },
          500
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
          /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/
        );

        if (!match) {
          return jsonResponse(
            {
              error: "La imagen no tiene un formato válido. Usa JPG, PNG o WEBP."
            },
            400
          );
        }

        const mimeType = match[1];
        const base64Data = match[2];

        if (base64Data.length > 5 * 1024 * 1024) {
          return jsonResponse(
            {
              error: "La imagen es demasiado grande. Intenta con una más pequeña."
            },
            413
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
              parts: [
                {
                  text: instructions
                }
              ],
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
        return jsonResponse(
          {
            error:
              "HumanIA tuvo un problema al responder. Código: " +
              response.status
          },
          502
        );
      }

      const data = await response.json();

      const answer = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

      if (!answer) {
        return jsonResponse(
          {
            error: "HumanIA no pudo generar una respuesta."
          },
          502
        );
      }

      return jsonResponse(
        {
          answer
        },
        200
      );

    } catch (error) {
      return jsonResponse(
        {
          error: "Ocurrió un error al procesar tu pregunta."
        },
        500
      );
    }
  }
};
