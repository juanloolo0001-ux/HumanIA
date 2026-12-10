


let mode = 'tarea';
let currentAnswer = '';
let selectedImage = null;
let imageData = null;

const q = document.querySelector('#question');
const res = document.querySelector('#result');
const ans = document.querySelector('#answer');
const send = document.querySelector('#send');
const imageInput = document.querySelector('#imageInput');
const photoButton = document.querySelector('#photo');

const modeTexts = {
  tarea: 'Ayuda con tareas',
  trabajo: 'Crear un trabajo escolar',
  redaccion: 'Redacción natural',
  explicacion: 'Explicar un tema paso a paso'
};

// Seleccionar modo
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

// Abrir galería o cámara
photoButton.addEventListener('click', () => {
  imageInput.click();
});

// Seleccionar imagen
imageInput.addEventListener('change', () => {
  const file = imageInput.files[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Selecciona una imagen válida.');
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    alert('La imagen debe pesar menos de 8 MB.');
    imageInput.value = '';
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    imageData = reader.result;

    let preview = document.querySelector('#imagePreview');

    if (!preview) {
      preview = document.createElement('div');
      preview.id = 'imagePreview';
      preview.style.margin = '10px 0';
      preview.style.position = 'relative';

      const img = document.createElement('img');
      img.id = 'previewImg';
      img.style.maxWidth = '130px';
      img.style.maxHeight = '130px';
      img.style.borderRadius = '12px';
      img.style.objectFit = 'contain';

      const remove = document.createElement('button');
      remove.textContent = '✕';
      remove.type = 'button';
      remove.title = 'Quitar imagen';
      remove.style.marginLeft = '8px';

      remove.addEventListener('click', () => {
        selectedImage = null;
        imageData = null;
        imageInput.value = '';
        preview.remove();
      });

      preview.appendChild(img);
      preview.appendChild(remove);

      document.querySelector('.composer').before(preview);
    }

    document.querySelector('#previewImg').src = imageData;
  };

  reader.readAsDataURL(file);
});

// Nueva consulta
document.querySelector('#new').addEventListener('click', () => {
  q.value = '';
  ans.textContent = '';
  currentAnswer = '';
  res.classList.add('hidden');

  selectedImage = null;
  imageData = null;
  imageInput.value = '';

  const preview = document.querySelector('#imagePreview');
  if (preview) preview.remove();

  q.focus();
});

// Enviar pregunta e imagen
send.addEventListener('click', async () => {
  const question = q.value.trim();

  if (!question && !imageData) {
    alert('Escribe una pregunta o agrega una imagen.');
    return;
  }

  send.disabled = true;
  send.textContent = '…';

  res.classList.remove('hidden');
  ans.textContent = '✨ HumanIA está analizando tu tarea…';

  try {
    const r = await fetch('https://divine-boat-a8d5.juanloolo0001.workers.dev/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question,
        mode,
        level: document.querySelector('#level').value,
        tone: document.querySelector('#tone').value,
        image: imageData
      })
    });

    const d = await r.json();

    if (!r.ok) {
      throw Error(d.error || 'Error');
    }

    currentAnswer = d.answer || '';
    ans.textContent = currentAnswer;

    if (typeof renderMathInElement === 'function') {
      renderMathInElement(ans, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        ignoredTags: [
          'script',
          'noscript',
          'style',
          'textarea',
          'pre',
          'code'
        ]
      });
    }

  } catch (e) {
    currentAnswer = '';
    ans.textContent =
      'No se pudo conectar con HumanIA. Intenta nuevamente.';
  } finally {
    send.disabled = false;
    send.textContent = '➤';
  }
});

// Copiar respuesta
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentAnswer);

    document.querySelector('#copy').textContent = '¡Copiado!';

    setTimeout(() => {
      document.querySelector('#copy').textContent = 'Copiar';
    }, 1500);

  } catch (e) {
    document.querySelector('#copy').textContent = 'Error al copiar';
  }
});

// Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js');
  });
}
