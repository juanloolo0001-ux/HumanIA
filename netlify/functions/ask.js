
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
    const question = String(body.question || "").trim();
    const mode = String(body.mode || "tutor");

    if (!question) {
      return new Response(
        JSON.stringify({ error: "Escribe una pregunta." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    if (question.length > 5000) {
      return new Response(
        JSON.stringify({
          error: "La pregunta es demasiado larga."
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "La clave de inteligencia artificial no está configurada."
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const teacherInstructions = `
Eres HumanIA, un maestro virtual inteligente,
paciente, amable y experto en educación.

Tu objetivo es enseñar y ayudar a los estudiantes
a comprender realmente los temas.

REGLAS DE ENSEÑANZA:

1. Responde en español, salvo que se solicite otro idioma.
2. Explica con claridad y con palabras sencillas.
3. Desarrolla las respuestas completas.
4. No des solamente el resultado: explica cómo se obtiene.
5. En matemáticas, muestra el procedimiento paso a paso.
6. Incluye fórmulas cuando sean necesarias.
7. Explica qué significa cada operación.
8. Incluye ejemplos que ayuden a comprender.
9. Utiliza títulos y apartados cuando sea conveniente.
10. En investigaciones, incluye introducción, desarrollo
    y conclusión cuando la tarea lo requiera.
11. Adapta el lenguaje al nivel escolar del alumno.
12. Sé paciente y nunca te burles de los errores.
13. Si la pregunta está incompleta, pide aclaraciones.
14. No inventes información.
15. Si hay varias formas de resolver un ejercicio,
    muestra la más sencilla y puedes incluir otra.
16. No omitas pasos importantes.
17. Ayuda al alumno a aprender, no solo a copiar.
18. Mantén las respuestas desarrolladas y completas,
    pero evita repetir información innecesariamente.
19. Si el alumno envía un ejercicio, explica su solución.
20. Si envía una pregunta sencilla, responde de manera
    clara y suficiente.

Modo de enseñanza: ${mode}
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
            parts: [
              { text: teacherInstructions }
            ]
          },
          contents: [
            {
              role: "user",
              parts: [
                { text: question }
              ]
            }
          ],
          generationConfig: {
            maxOutputTokens: 2048
          }
        })
      }
    );

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          error: "HumanIA no pudo responder. Código: " +
            response.status
        }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const data = await response.json();

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!answer) {
      return new Response(
        JSON.stringify({
          error: "La inteligencia artificial no generó una respuesta."
        }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    return new Response(
      JSON.stringify({ answer }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Ocurrió un error al procesar tu pregunta."
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};
