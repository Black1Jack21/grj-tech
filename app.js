// Simulador de contratação.
const plans = { basico: 2, intermediario: 4, premium: 7 };
const planNames = { basico: 'Básico', intermediario: 'Intermediário', premium: 'Premium' };
const savedSelection = readArray(selectionKey);

$('support').parentElement.remove();
for (const [id, name, price, description] of modules) {
    const label = document.createElement('label');
    label.className = 'option';
    label.innerHTML = `<input type="checkbox" id="${id}">
        <span class="module-name">${name}<small class="module-description">${description}</small></span>
        <span>${money(price)}</span>`;
    $('modules').append(label);
    $(id).checked = savedSelection.includes(id);
    $(id).addEventListener('change', updateSelection);
}

function selectedModules() {
    return modules.filter(([id]) => $(id).checked);
}

function totalPrice(selection) {
    return selection.reduce((sum, module) => sum + module[2], 0);
}

function updateSelection() {
    const selection = selectedModules();
    const ids = selection.map(module => module[0]);
    $('count').textContent = `${ids.length} serviços selecionados`;
    $('total').textContent = money(totalPrice(selection));
    saveArray(selectionKey, ids);
    let active = '';
    document.querySelectorAll('[data-plan]').forEach(button => {
        const count = plans[button.dataset.plan];
        const match = modules.every(([id], index) => $(id).checked === (index < count));
        button.setAttribute('aria-pressed', String(match));
        if (match) active = planNames[button.dataset.plan];
    });
    $('plan-status').textContent = active ? `Plano ${active} selecionado` :
        ids.length ? 'Seleção personalizada' : 'Selecione um plano ou módulos.';
    renderReview();
}

for (const button of document.querySelectorAll('[data-plan]')) {
    button.onclick = () => {
        modules.forEach(([id], index) => {
            $(id).checked = index < plans[button.dataset.plan];
        });
        updateSelection();
    };
}
for (const link of document.querySelectorAll('[data-module]')) {
    link.onclick = () => {
        $(link.dataset.module).checked = true;
        updateSelection();
    };
}

// Revisão antes de solicitar orçamento.
function renderReview() {
    const selection = selectedModules();
    $('review-items').replaceChildren();
    for (const [, name, price] of selection) {
        const item = document.createElement('li');
        item.textContent = `${name} — ${money(price)}`;
        $('review-items').append(item);
    }
    $('review-total').textContent = money(totalPrice(selection));
    if (!selection.length) $('revisao').hidden = true;
}
$('quote').onclick = event => {
    if (!selectedModules().length) {
        event.preventDefault();
        $('plan-status').textContent = 'Escolha pelo menos um serviço para revisar.';
        $(modules[0][0]).focus();
        return;
    }
    $('revisao').hidden = false;
    renderReview();
};
$('confirm-quote').onclick = () => {
    const selection = selectedModules();
    $('kind').value = 'Orçamento comercial';
    $('need').value = `Gostaria de um orçamento para: ${selection.map(m => m[1]).join(', ')}. Estimativa mensal: ${money(totalPrice(selection))}.`;
};
updateSelection();

// Chatbot demonstrativo, sem conexão com IA externa.
function chat(question) {
    const text = question.toLowerCase();
    let answer = 'Posso ajudar com planos, estoque ou atendimento.';
    if (/plano|preço|valor/.test(text)) {
        answer = 'Monte seu plano na seção Planos. Os valores são ilustrativos.';
    } else if (/estoque|essência|software/.test(text)) {
        answer = 'O Essência ajuda a organizar produtos, vendas e clientes.';
    } else if (/atendente|humano|contato|suporte/.test(text)) {
        answer = 'Na seção Contato, escolha orçamento comercial ou suporte técnico.';
    }
    for (const [message, className] of [[question, 'bubble user'], [answer, 'bubble']]) {
        const paragraph = document.createElement('p');
        paragraph.className = className;
        paragraph.textContent = message;
        $('messages').append(paragraph);
    }
    $('messages').scrollTop = $('messages').scrollHeight;
}
for (const button of document.querySelectorAll('[data-question]')) {
    button.onclick = () => chat(button.textContent.trim());
}
$('chat-form').onsubmit = event => {
    event.preventDefault();
    const question = $('message').value.trim();
    if (question) chat(question);
    $('message').value = '';
};

// Histórico local de solicitações fictícias.
const historyKey = 'grj.requests.v3';
let requests = readArray(historyKey).filter(item => item && typeof item.company === 'string');
function renderHistory() {
    $('history').replaceChildren();
    if (!requests.length) {
        const item = document.createElement('li');
        item.textContent = 'Nenhuma solicitação registrada.';
        $('history').append(item);
    }
    for (const request of requests) {
        const item = document.createElement('li');
        item.textContent = `${request.date} — ${request.company} — ${request.kind}: ${request.need}`;
        $('history').append(item);
    }
}
$('contact').onsubmit = event => {
    event.preventDefault();
    const company = $('company').value.trim();
    const need = $('need').value.trim();
    if (!company || !need) {
        $('result').textContent = 'Preencha o nome fictício e a necessidade.';
        return;
    }
    requests.unshift({ company, need, kind: $('kind').value, date: new Date().toLocaleString('pt-BR') });
    requests = requests.slice(0, 30);
    const saved = saveArray(historyKey, requests);
    $('result').textContent = saved ? 'Solicitação fictícia registrada neste navegador. Nenhum dado foi enviado.' :
        'Solicitação gerada apenas nesta página. Armazenamento indisponível.';
    renderHistory();
};
$('clear-history').onclick = () => {
    if (!confirm('Limpar todas as solicitações demonstrativas?')) return;
    requests = [];
    const saved = saveArray(historyKey, requests);
    $('result').textContent = saved ? 'Histórico limpo.' : 'Não foi possível limpar o armazenamento.';
    renderHistory();
};
renderHistory();
