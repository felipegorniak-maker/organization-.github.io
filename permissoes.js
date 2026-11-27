// Recupera o perfil guardado na sessão (se não houver, assume SOCIO por segurança)
const perfilApolo = sessionStorage.getItem('perfilApolo') || 'SOCIO';

// Garante que o SDK de autenticação do Firebase esteja carregado na página
(function garantirFirebaseAuthScript() {
    if (!document.querySelector('script[src*="firebase-auth.js"]')) {
        const scriptAuth = document.createElement('script');
        scriptAuth.src = 'https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js';
        scriptAuth.async = false;
        document.head.appendChild(scriptAuth);
    }
})();

// Função global que retorna true se o perfil atual tem permissão de escrita na página corrente
function devePermitirEscrita() {
    const caminho = window.location.pathname.toLowerCase();

    // ADMIN pode tudo
    if (perfilApolo === 'ADMIN') return true;

    // SÓCIO não pode nada
    if (perfilApolo === 'SOCIO') return false;

    // Módulo Salão (Contrato, Agenda, Salão): ADMIN e PRESIDENTE alteram
    if (caminho.includes('salao') || caminho.includes('contrato') || caminho.includes('agenda')) {
        return perfilApolo === 'PRESIDENTE';
    }

    // Módulo Finanças (Receita, Despesa, Extrato, Fluxo, Categorias): ADMIN e TESOUREIRO alteram
    if (caminho.includes('financa') || caminho.includes('receita') || caminho.includes('despesa') || 
        caminho.includes('extrato') || caminho.includes('fluxo') || caminho.includes('categoria')) {
        return perfilApolo === 'TESOUREIRO';
    }

    return false;
}

// Executa o callback apenas quando o Firebase Auth confirmar um utilizador autenticado
function quandoAutenticado(callback, redirecionarParaLogin = true) {
    const iniciarObservador = () => {
        if (typeof firebase === 'undefined' || !firebase.auth) {
            if (typeof callback === 'function') callback(null);
            return;
        }

        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                if (typeof callback === 'function') callback(user);
            } else if (redirecionarParaLogin) {
                window.location.href = 'login.html';
            }
        });
    };

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(iniciarObservador, 0);
    } else {
        window.addEventListener('DOMContentLoaded', iniciarObservador);
    }
}

// Bloqueia inputs e botões estáticos no carregamento da página
window.addEventListener('DOMContentLoaded', () => {
    if (!devePermitirEscrita()) {
        const botoes = document.querySelectorAll('button:not([onclick*="fazerLogout"]), input[type="submit"], input[type="button"], input[type="file"], .btn-salvar, .btn-excluir, .btn-incluir, .btn-novo');
        botoes.forEach(el => {
            el.disabled = true;
            el.style.opacity = '0.5';
            el.style.cursor = 'not-allowed';
            el.title = "Acesso restrito: O seu perfil é apenas de consulta.";
        });
        console.log("🔒 Modo Consulta Ativo para:", perfilApolo);
    }
});
