// Dados demonstrativos compartilhados com a vitrine.
const selectedIds = readArray(selectionKey);
const selected = modules.filter(([id]) => selectedIds.includes(id));
const total = selected.reduce((sum, module) => sum + module[2], 0);
const historyKey = 'grj.requests.v3';
let requests = readArray(historyKey).filter(item => item && typeof item.company === 'string');
let company = 'Minha empresa demonstrativa';
try {
    company = localStorage.getItem('grj.company.v4') || company;
} catch {
    // A demonstração funciona sem armazenamento persistente.
}
const matchingPlan = [2, 4, 7].find(count => modules.every(([id], index) => selectedIds.includes(id) === (index < count)));
const plan = ({ 2: 'Básico', 4: 'Intermediário', 7: 'Premium' })[matchingPlan] || (selected.length ? 'Personalizado' : 'Não selecionado');

function renderOverview() {
    $('welcome').textContent = `Olá, ${company}!`;
    $('plan-name').textContent = plan;
    $('monthly').textContent = money(total);
    $('service-count').textContent = selected.length;
    $('request-count').textContent = requests.length;
    $('plan-detail').textContent = `${plan} · ${selected.length} serviços · ${money(total)} por mês (estimativa).`;
    $('company-name').value = company;
}

// Elementos de texto são inseridos sem interpretar HTML fornecido pelo usuário.
function addCard(container, title, description) {
    const card = document.createElement('article');
    const heading = document.createElement('h3');
    const paragraph = document.createElement('p');
    heading.textContent = title;
    paragraph.textContent = description;
    card.append(heading, paragraph);
    container.append(card);
    return card;
}
for (const [id, name, price, description] of selected) {
    const card = addCard($('services'), name, `${description} · ${money(price)} por mês`);
    if (['financeiro', 'estoque', 'clientes', 'relatorios'].includes(id)) {
        const link = document.createElement('a');
        link.href = '../essencia-inicial/';
        link.textContent = 'Abrir demonstração do Essência';
        card.append(link);
    }
}
if (!selected.length) addCard($('services'), 'Nenhum serviço selecionado', 'Escolha módulos na vitrine comercial.');

function renderRequests() {
    const container = $('client-requests');
    container.replaceChildren();
    for (const request of requests) {
        addCard(container, `${request.kind || 'Solicitação'} — ${request.company}`, `${request.date || ''} · ${request.need || ''}`);
    }
    if (!requests.length) addCard(container, 'Nenhuma solicitação', 'Os registros demonstrativos aparecerão aqui.');
}

// Navegação interna do dashboard.
function showView(view) {
    for (const panel of document.querySelectorAll('[data-panel]')) {
        panel.hidden = panel.dataset.panel !== view;
        if (!panel.hidden) panel.querySelector('h2').focus();
    }
    for (const button of document.querySelectorAll('[data-view]')) {
        if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    }
}
for (const button of document.querySelectorAll('[data-view]')) {
    button.onclick = () => {
        if (matchMedia('(max-width: 850px)').matches) {
            $('dashboard').classList.remove('sidebar-open');
            $('sidebar-toggle').setAttribute('aria-expanded', 'false');
        }
        showView(button.dataset.view);
    };
}
$('sidebar-toggle').onclick = () => {
    const expanded = $('dashboard').classList.toggle('sidebar-open');
    $('sidebar-toggle').setAttribute('aria-expanded', String(expanded));
};
$('company-form').onsubmit = event => {
    event.preventDefault();
    const value = $('company-name').value.trim();
    if (!value) return;
    company = value;
    try {
        localStorage.setItem('grj.company.v4', company);
        $('company-status').textContent = 'Nome salvo neste navegador.';
    } catch {
        $('company-status').textContent = 'Nome alterado apenas nesta página.';
    }
    renderOverview();
};
$('ticket-form').onsubmit = event => {
    event.preventDefault();
    const need = $('ticket').value.trim();
    if (!need) return;
    requests.unshift({ company, need, kind: 'Suporte técnico', date: new Date().toLocaleString('pt-BR') });
    requests = requests.slice(0, 30);
    const saved = saveArray(historyKey, requests);
    $('ticket-status').textContent = saved ? 'Chamado fictício registrado localmente. Nenhum dado enviado.' : 'Chamado disponível apenas nesta página.';
    $('ticket').value = '';
    renderRequests();
    renderOverview();
};

// Acesso fictício: não constitui autenticação ou proteção real.
$('enter').onclick = () => {
    $('login').hidden = true;
    $('mfa').hidden = false;
    $('code').focus();
};
$('verify').onsubmit = event => {
    event.preventDefault();
    if ($('code').value !== '123456') {
        $('error').textContent = 'Código incorreto. Use 123456.';
        return;
    }
    $('error').textContent = '';
    $('mfa').hidden = true;
    $('dashboard').hidden = false;
    document.body.classList.add('dashboard-active');
    $('prefs').hidden = true;
    $('client-prefs-slot').append($('prefs'));
    $('client-access').setAttribute('aria-expanded', 'false');
    renderOverview();
    renderRequests();
    showView('overview');
};
$('logout').onclick = () => {
    $('dashboard').hidden = true;
    document.body.classList.remove('dashboard-active');
    $('prefs').hidden = true;
    document.querySelector('header').append($('prefs'));
    $('access').setAttribute('aria-expanded', 'false');
    $('login').hidden = false;
    $('code').value = '';
    $('enter').focus();
};

// A acessibilidade acompanha o menu único durante a sessão.
$('client-access').onclick = () => {
    $('dashboard').classList.add('sidebar-open');
    $('sidebar-toggle').setAttribute('aria-expanded', 'true');
    $('prefs').hidden = !$('prefs').hidden;
    $('client-access').setAttribute('aria-expanded', String(!$('prefs').hidden));
};
$('sidebar-toggle').addEventListener('click', () => {
    if (!$('dashboard').classList.contains('sidebar-open')) {
        $('prefs').hidden = true;
        $('client-access').setAttribute('aria-expanded', 'false');
    }
});
$('dashboard').addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        $('dashboard').classList.remove('sidebar-open');
        $('sidebar-toggle').setAttribute('aria-expanded', 'false');
        $('prefs').hidden = true;
        $('client-access').setAttribute('aria-expanded', 'false');
        $('sidebar-toggle').focus();
    }
});
