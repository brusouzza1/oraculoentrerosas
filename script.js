const wa = (msg) =>
  'https://wa.me/5511915885178?text=' + encodeURIComponent(msg);

// Preços das sete consultas
const consultas = {
  '1 pergunta objetiva': 7,
  '1 pergunta detalhada': 12,
  '2 perguntas': 15,
  '3 perguntas': 20,
  'consulta amorosa': 15,
  'consulta financeira': 15,
  'consulta profissional': 15
};

// Botões do WhatsApp
document.querySelectorAll('.choose').forEach(a => {
  const nome = (
    a.dataset.consulta ||
    a.closest('.package')?.querySelector('h3')?.textContent.trim() ||
    ''
  );

  const preco = consultas[nome.toLowerCase()];

  if (preco === undefined) return;

  a.href = wa(
    `Olá, Bruna! Gostaria de agendar ${nome} ` +
    `(R$ ${preco},00). Podemos combinar o atendimento e o pagamento?`
  );
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

// Recepcionista virtual
const panel = document.getElementById('chatPanel');
const launch = document.getElementById('chatLaunch');
const input = document.getElementById('chatInput');
const messages = document.getElementById('messages');

function openChat() {
  panel.hidden = false;
  launch.setAttribute('aria-expanded', 'true');
  input.focus({ preventScroll: true });
}

function closeChat() {
  panel.hidden = true;
  launch.setAttribute('aria-expanded', 'false');
  launch.focus();
}

launch.addEventListener('click', () =>
  panel.hidden ? openChat() : closeChat()
);

document.getElementById('heroChat')
  .addEventListener('click', openChat);

document.getElementById('chatClose')
  .addEventListener('click', closeChat);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !panel.hidden) closeChat();
});

function addBubble(text, who = '') {
  const b = document.createElement('div');
  b.className = 'bubble ' + who;
  b.textContent = text;
  messages.appendChild(b);
  messages.scrollTop = messages.scrollHeight;
}

function linkBruna() {
  const a = document.createElement('a');
  a.className = 'chat-link';
  a.href = wa(
    'Olá, Bruna! Vim pelo seu site e gostaria de conversar sobre uma consulta.'
  );
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = 'Conversar com Bruna pelo WhatsApp';
  messages.appendChild(a);
  messages.scrollTop = messages.scrollHeight;
}

function reply(q) {
  addBubble(q, 'user');

  const s = q.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let response = '';
  let link = false;

  if (/valor|preco|custa|quanto|tabela/.test(s)) {
    response =
      'Os valores são: ' +
      '1 pergunta objetiva — R$ 7,00; ' +
      '1 pergunta detalhada — R$ 12,00; ' +
      '2 perguntas — R$ 15,00; ' +
      '3 perguntas — R$ 20,00; ' +
      'consulta amorosa — R$ 15,00; ' +
      'consulta financeira — R$ 15,00; ' +
      'consulta profissional — R$ 15,00. ' +
      'As consultas por tema incluem até 3 perguntas.';
  }

  else if (/pag|pix|cartao|dinheiro|boleto/.test(s)) {
    response =
      'O pagamento é combinado diretamente com Bruna pelo WhatsApp. ' +
      'Não é necessário inserir dados bancários no site.';
    link = true;
  }

  else if (/agend|marcar|contrat|horario|disponib|whats|falar|contato|quero/.test(s)) {
    response =
      'Para agendar, entre em contato com Bruna pelo WhatsApp. ' +
      'Ela confirma a disponibilidade e combina o atendimento.';
    link = true;
  }

  else if (/funciona|como|online|leitura|tiragem|baralho|padilha/.test(s)) {
    response =
      'Escolha uma das sete consultas disponíveis. ' +
      'Bruna realiza pessoalmente a leitura do Oráculo de Maria Padilha. ' +
      'O atendimento e o pagamento são combinados pelo WhatsApp.';
  }

  else if (/amor|financeir|dinheiro|profission|trabalho|relacionamento|futuro|perguntar|traic/.test(s)) {
    response =
      'Temos consultas amorosa, financeira e profissional por R$ 15,00 cada, ' +
      'com até 3 perguntas sobre o tema escolhido. ' +
      'As leituras são simbólicas e não garantem acontecimentos futuros.';
    link = true;
  }

  else if (/oi|ola|boa tarde|bom dia|boa noite/.test(s)) {
    response =
      'Seja bem-vinda ao Oráculo Entre Rosas! 🌹✨ ' +
      'Posso ajudar com valores, pagamentos e agendamentos. ' +
      'Como posso ajudar você?';
  }

  else {
    response =
      'Não tenho uma resposta automática para essa dúvida. ' +
      'Bruna pode te orientar pessoalmente pelo WhatsApp.';
    link = true;
  }

  addBubble(response);
  if (link) linkBruna();
}

document.querySelectorAll('.quick button').forEach(b => {
  b.addEventListener('click', () => reply(b.dataset.q));
});

document.getElementById('chatForm')
  .addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();

    if (q) {
      input.value = '';
      reply(q);
      input.focus();
    }
  });

// Avatar 3D: movimento do rosto com ombros fixos
(function () {
  const image = document.getElementById('avatarPortrait');
  const canvas = document.getElementById('avatarFace');
  const stage = document.getElementById('avatarStage');
  const render = document.getElementById('avatarRender');
  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let ctx, original, output, coeffs;
  let ready = false, raf = 0;
  let x = 0, y = 0, tx = 0, ty = 0;

  const clamp = v => Math.max(-1, Math.min(1, v));
  const W = canvas.width;
  const H = canvas.height;
  const headHeight = Math.ceil(H * .57);

  const smooth = (a, b, v) => {
    let t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  function restoreStill() {
    ready = false;
    canvas.hidden = true;
    render.classList.remove('is-live');
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function init() {
    if (reduced.matches || !image.complete || !image.naturalWidth)
      return;

    try {
      ctx = canvas.getContext('2d', {
        alpha: true,
        willReadFrequently: true
      });

      if (!ctx) return;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(image, 0, 0, W, H);

      original = ctx.getImageData(0, 0, W, H);
      output = ctx.createImageData(W, headHeight);

      output.data.set(
        original.data.subarray(0, output.data.length)
      );

      coeffs = new Float32Array(W * headHeight * 5);

      for (let py = 0; py < headHeight; py++) {
        for (let px = 0; px < W; px++) {
          const u = px / W;
          const v = py / H;

          const hx = (u - .505) / .315;
          const hy = (v - .245) / .345;

          const head =
            (1 - smooth(.70, 1.12, Math.hypot(hx, hy))) *
            (1 - smooth(.46, .57, v));

          const fx = (u - .515) / .158;
          const fy = (v - .285) / .203;

          const face =
            Math.exp(-1.5 * (fx * fx + fy * fy)) * head;

          const core =
            Math.exp(
              -4.2 * (fx * fx + (fy - .08) * (fy - .08))
            ) * head;

          const k = (py * W + px) * 5;

          coeffs[k] =
            W * (
              .020 * head +
              .047 * face +
              .015 * core +
              .012 * fx * fx * face -
              (v - .43) * .048 * head
            );

          coeffs[k + 1] =
            W * (-.19 * (u - .515) * face);

          coeffs[k + 2] =
            H * (.012 * head + .032 * face + .010 * core);

          coeffs[k + 3] =
            H * (-.12 * (v - .285) * face);

          coeffs[k + 4] =
            H * ((u - .505) * .048 * head);
        }
      }

      ready = true;
      canvas.hidden = false;
      render.classList.add('is-live');
      draw();

    } catch (e) {
      restoreStill();
      console.warn('Avatar: using still portrait.', e);
    }
  }

  function draw() {
    if (!ready) return;

    const src = original.data;
    const dst = output.data;
    const c = coeffs;
    const ax = Math.abs(x);
    const ay = Math.abs(y);

    for (let py = 0; py < headHeight; py++) {
      for (let px = 0; px < W; px++) {
        const i = py * W + px;
        const j = i * 4;
        const k = i * 5;

        if (c[k] === 0 && c[k + 2] === 0) {
          dst[j] = src[j];
          dst[j + 1] = src[j + 1];
          dst[j + 2] = src[j + 2];
          dst[j + 3] = src[j + 3];
          continue;
        }

        const sx = Math.max(
          0,
          Math.min(W - 1.001, px - x * c[k] - ax * c[k + 1])
        );

        const sy = Math.max(
          0,
          Math.min(
            H - 1.001,
            py - y * c[k + 2] - ay * c[k + 3] - x * c[k + 4]
          )
        );

        const ix = Math.floor(sx);
        const iy = Math.floor(sy);
        const dx = sx - ix;
        const dy = sy - iy;

        const p0 = (iy * W + ix) * 4;
        const p1 = p0 + 4;
        const p2 = p0 + W * 4;
        const p3 = p2 + 4;

        const a = (1 - dx) * (1 - dy);
        const b = dx * (1 - dy);
        const cc = (1 - dx) * dy;
        const d = dx * dy;

        for (let n = 0; n < 4; n++) {
          dst[j + n] =
            src[p0 + n] * a +
            src[p1 + n] * b +
            src[p2 + n] * cc +
            src[p3 + n] * d;
        }
      }
    }

    ctx.putImageData(output, 0, 0);
  }

  function tick() {
    raf = 0;

    x += (tx - x) * .16;
    y += (ty - y) * .16;

    if (Math.abs(tx - x) < .002) x = tx;
    if (Math.abs(ty - y) < .002) y = ty;

    draw();

    if (x !== tx || y !== ty) {
      raf = requestAnimationFrame(tick);
    }
  }

  function aim(e) {
    if (!ready || reduced.matches) return;

    const box = render.getBoundingClientRect();

    if (box.bottom < 0 || box.top > window.innerHeight)
      return;

    tx = clamp(
      (e.clientX - (box.left + box.width * .51)) /
      Math.max(105, box.width * .62)
    );

    ty = clamp(
      (e.clientY - (box.top + box.height * .29)) /
      Math.max(115, box.height * .65)
    );

    if (!raf) raf = requestAnimationFrame(tick);
  }

  function reset() {
    tx = 0;
    ty = 0;

    if (ready && !raf) {
      raf = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('pointermove', aim, {
    passive: true
  });

  window.addEventListener('pointerdown', aim, {
    passive: true
  });

  window.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse') reset();
  }, {
    passive: true
  });

  window.addEventListener('pointercancel', reset, {
    passive: true
  });

  document.documentElement.addEventListener(
    'pointerleave', reset
  );

  window.addEventListener('blur', reset);

  reduced.addEventListener('change', () => {
    if (reduced.matches) restoreStill();
    else init();
  });

  if (image.complete) {
    init();
  } else {
    image.addEventListener('load', init, {
      once: true
    });
  }
})();
