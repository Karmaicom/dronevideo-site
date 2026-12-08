// Menu mobile
const mb = document.querySelector('.menu-btn');
if (mb) mb.addEventListener('click', () => document.querySelector('nav ul').classList.toggle('open'));

// Formulário de orçamento
const form = document.getElementById('quote-form');
if (form) {
  const EMAIL = 'karmaicom@gmail.com';
  const aulas = document.getElementById('box-aulas');
  const film = document.getElementById('box-filmagem');
  const msg = document.getElementById('form-msg');

  function setRequired(box, on) {
    box.querySelectorAll('input').forEach(i => { i.required = on; });
  }
  function toggle() {
    const t = form.querySelector('input[name="Tipo de orçamento"]:checked')?.value;
    aulas.classList.toggle('hidden', t !== 'Aulas individuais');
    film.classList.toggle('hidden', t !== 'Serviço de filmagem');
    setRequired(aulas, t === 'Aulas individuais');
    setRequired(film, t === 'Serviço de filmagem');
    // desmarca o que ficou oculto
    if (t !== 'Aulas individuais') aulas.querySelectorAll('input').forEach(i => i.checked = false);
    if (t !== 'Serviço de filmagem') film.querySelectorAll('input').forEach(i => i.value && (i.type === 'radio' ? i.checked = false : i.value = ''));
  }
  form.querySelectorAll('input[name="Tipo de orçamento"]').forEach(r => r.addEventListener('change', toggle));
  toggle();

  function show(kind, text) {
    msg.className = 'msg ' + kind;
    msg.textContent = text;
    msg.classList.remove('hidden');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Enviando...';

    const data = {};
    new FormData(form).forEach((v, k) => { if (v !== '') data[k] = v; });
    if (data['Data']) data['Data'] = data['Data'].split('-').reverse().join('/');
    data._subject = 'Novo pedido de orçamento - ' + (data['Tipo de orçamento'] || '') + ' - ' + (data['Nome'] || '');
    data._template = 'table';
    data._captcha = 'false';
    if (data['E-mail']) data._replyto = data['E-mail'];

    try {
      const r = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const j = await r.json().catch(() => ({}));
      console.log('FormSubmit:', r.status, j);
      if (!r.ok || j.success === 'false' || j.success === false) {
        const m = String(j.message || '');
        const e = new Error(m || 'Falha no envio');
        e.needsActivation = /activat|activation|confirm/i.test(m);
        throw e;
      }
      form.reset(); toggle();
      show('ok', 'Solicitação enviada com sucesso! Entrarei em contato em breve.');
    } catch (err) {
      // Alternativa: abre o app de e-mail com a mensagem pronta
      const body = Object.entries(data).filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n');
      const href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(data._subject) + '&body=' + encodeURIComponent(body);
      console.error('Erro no envio:', err);
      show('err', err.needsActivation
        ? 'O formulário está sendo ativado. Um e-mail de confirmação foi enviado para ' + EMAIL + '. Depois de confirmar, tente enviar novamente. Enquanto isso, você pode enviar por e-mail: '
        : 'Não foi possível enviar automaticamente. Clique para enviar pelo seu e-mail: ');
      const a = document.createElement('a'); a.href = href; a.textContent = 'abrir e-mail'; a.style.textDecoration = 'underline';
      msg.appendChild(a);
    } finally {
      btn.disabled = false; btn.textContent = 'Solicitar orçamento';
    }
  });
}
