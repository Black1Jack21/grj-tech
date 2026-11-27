// Funções compartilhadas de navegação e acessibilidade.
const $ = id => document.getElementById(id);

const preferences = [
    ['font', document.documentElement, 'large'],
    ['contrast', document.body, 'high'],
    ['simple', document.body, 'simple']
];

$('access').onclick = () => {
    const panel = $('prefs');
    panel.hidden = !panel.hidden;
    $('access').setAttribute('aria-expanded', String(!panel.hidden));
};

for (const [key, element, className] of preferences) {
    try {
        element.classList.toggle(className, localStorage.getItem(key) === 'true');
    } catch {
        // A interface continua disponível sem armazenamento local.
    }
    $(key).setAttribute('aria-pressed', String(element.classList.contains(className)));
    $(key).onclick = () => {
        const active = element.classList.toggle(className);
        $(key).setAttribute('aria-pressed', String(active));
        try {
            localStorage.setItem(key, String(active));
        } catch {
            // A preferência vale apenas nesta página.
        }
    };
}

$('reset').onclick = () => {
    for (const [key, element, className] of preferences) {
        element.classList.remove(className);
        $(key).setAttribute('aria-pressed', 'false');
        try {
            localStorage.removeItem(key);
        } catch {
            // Armazenamento indisponível.
        }
    }
};

$('menu').onclick = () => {
    const open = $('navigation').classList.toggle('open');
    $('menu').setAttribute('aria-expanded', String(open));
};

$('navigation').querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        $('navigation').classList.remove('open');
        $('menu').setAttribute('aria-expanded', 'false');
    });
});

// Dados compartilhados pelo simulador e pela área do cliente. Valores em centavos.
const modules = [
    ['financeiro', 'Gestão financeira', 2990, 'Organização de receitas e despesas.'],
    ['estoque', 'Controle de estoque', 2490, 'Cadastro e acompanhamento de produtos.'],
    ['clientes', 'Gestão de clientes', 1990, 'Cadastro e histórico de clientes.'],
    ['relatorios', 'Relatórios gerenciais', 1990, 'Indicadores para acompanhar o negócio.'],
    ['chatbot', 'Chatbot de atendimento', 4990, 'Automatização de dúvidas frequentes.'],
    ['automacao', 'Automação personalizada', 3990, 'Soluções para tarefas repetitivas.'],
    ['support', 'Suporte prioritário', 2990, 'Atendimento técnico prioritário.']
];
const selectionKey = 'grj.selection.v2';
const money = cents => (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});
function readArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}
function saveArray(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
}

// Menu lateral: abertura por toque, teclado ou cursor.
const header = document.querySelector('header');
const menuButton = $('menu');
let pinned = false;
let hovering = false;
let suppressed = false;

function updateHeader() {
    if (document.body.classList.contains('dashboard-active')) return;
    const atTop = window.scrollY < 90;
    const horizontal = atTop && matchMedia('(min-width: 851px)').matches;
    header.classList.toggle('top-mode', atTop);
    const expanded = horizontal || pinned || (hovering && !suppressed);
    header.classList.toggle('expanded', expanded);
    header.classList.toggle('compact', !expanded);
    menuButton.setAttribute('aria-expanded', String(expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Fechar menu GRJ-Tech' : 'Abrir menu GRJ-Tech');
    $('navigation').inert = !expanded;
    $('access').inert = !expanded;
    if (!expanded) {
        $('prefs').hidden = true;
        $('access').setAttribute('aria-expanded', 'false');
    }
}
menuButton.onclick = () => {
    const expanded = header.classList.contains('expanded');
    pinned = !expanded;
    suppressed = expanded;
    updateHeader();
};
header.addEventListener('pointerenter', event => {
    hovering = event.pointerType === 'mouse' && matchMedia('(hover: hover) and (pointer: fine)').matches;
    suppressed = false;
    updateHeader();
});
header.addEventListener('pointerleave', () => {
    hovering = false;
    suppressed = false;
    if (header.contains(document.activeElement) && document.activeElement !== menuButton) pinned = true;
    updateHeader();
});
header.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        pinned = false;
        suppressed = true;
        menuButton.focus();
        updateHeader();
    }
});
$('navigation').querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        pinned = false;
        suppressed = true;
        menuButton.focus({ preventScroll: true });
        updateHeader();
    });
});
document.addEventListener('pointerdown', event => {
    if (!header.contains(event.target)) {
        pinned = false;
        hovering = false;
        updateHeader();
    }
});
updateHeader();
header.classList.remove('menu-initial');

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
