
let mode = 'tarea';

const q = document.querySelector('#question');
const res = document.querySelector('#result');
const ans = document.querySelector('#answer');

const modeTexts = {
  tarea: 'Ayuda con tareas',
  trabajo: 'Crear un trabajo escolar',
  redaccion: 'Redacción natural',
  explicacion: 'Explicar un tema paso a paso'
};

document.querySelectorAll('.tile').forEach(t => {
  t.addEventListener('click', () => {
    mode = t.dataset.mode;
    q.placeholder = modeTexts[mode] + ': escribe aquí…';
    q.focus();

    document.querySelectorAll('.tile').forEach(x => {
      x.style.outline = '';
    });

    t.style.outline = '2px solid #b8adff';
  });
});

document.querySelector('#new').addEventListener('click', () => {
  q.value = '';
  ans.textContent = '';
  res.classList.add('hidden');
  q.focus();
});

document.querySelector('#send').addEventListener('click', async () => {
  const question = q.value.trim();

  if (!question) return;

  const send = document.querySelector('#send');

  send.disabled = true;
  send.textContent = '…';

  res.classList.remove('hidden');
  ans.textContent = 'Generando respuesta…';

  try {
    const r = await fetch('/.netlify/functions/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question,
        mode,
        level: document.querySelector('#level').value,
        tone: document.querySelector('#tone').value
      })
    });

    const d = await r.json();

    if (!r.ok) {
      throw Error(d.error || 'Error');
    }

    ans.textContent = d.answer;
  } catch (e) {
    ans.textContent =
      'No se pudo conectar con HumanIA. Intenta nuevamente o revisa la configuración del servidor.';
  } finally {
    send.disabled = false;
    send.textContent = '➤';
  }
});

document.querySelector('#copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(ans.textContent);

  document.querySelector('#copy').textContent = '¡Copiado!';

  setTimeout(() => {
    document.querySelector('#copy').textContent = 'Copiar';
  }, 1500);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js');
  });
}
