// Menu mobile
const mb = document.querySelector('.menu-btn');
if (mb) mb.addEventListener('click', () => document.querySelector('nav ul').classList.toggle('open'));

// Formulário de orçamento
const form = document.getElementById('quote-form');
if (form) {
  const EMAIL = 'karmaicom@gmail.com';
  // Chave pública do Web3Forms (gratuita). Gere em web3forms.com informando o e-mail karmaicom@gmail.com
  const ACCESS_KEY = '0ef09863-927d-4aa7-af03-274c6b2e8546';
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
      if (!ACCESS_KEY || ACCESS_KEY.startsWith('COLE_')) throw new Error('Chave do Web3Forms não configurada');
      const payload = Object.assign({ access_key: ACCESS_KEY, subject: data._subject, from_name: data['Nome'] || 'Site DroneVideo', replyto: data['E-mail'] || '' }, data);
      ['_subject', '_template', '_captcha', '_replyto'].forEach(k => delete payload[k]);
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.message || ('Falha no envio (' + r.status + ')'));
      form.reset(); toggle();
      show('ok', 'Solicitação enviada com sucesso! Entrarei em contato em breve.');
    } catch (err) {
      // Alternativa: abre o app de e-mail com a mensagem pronta
      const body = Object.entries(data).filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n');
      const href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(data._subject) + '&body=' + encodeURIComponent(body);
      console.error('Erro no envio:', err);
      show('err', 'Não foi possível enviar automaticamente. Clique para enviar pelo seu e-mail: ');
      const a = document.createElement('a'); a.href = href; a.textContent = 'abrir e-mail'; a.style.textDecoration = 'underline';
      msg.appendChild(a);
    } finally {
      btn.disabled = false; btn.textContent = 'Solicitar orçamento';
    }
  });
}
