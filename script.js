// Banco de dados em memória para armazenar os ingredientes inseridos
let listaIngredientes = [];

// Variáveis de acúmulo de totais
let totalGastoCompras = 0;
let totalCustoProducao = 0;

// Elementos da Página 1
const formIngrediente = document.getElementById('form-ingrediente');
const tabelaCorpo = document.querySelector('#tabela-ingredientes tbody');
const btnEncerrar = document.getElementById('btn-encerrar');

// Elementos da Página 2
const pagina1 = document.getElementById('pagina-1');
const pagina2 = document.getElementById('pagina-2');
const btnVoltar = document.getElementById('btn-voltar');
const tipoRendimento = document.getElementById('tipo-rendimento');
const labelQtd = document.getElementById('label-qtd');
const inputQtdProduzida = document.getElementById('qtd-produzida');

// Elementos de Exibição de Resultados (Cards)
const txtResumoCompras = document.getElementById('resumo-compras');
const txtResumoProducao = document.getElementById('resumo-producao');
const txtResumoUnitario = document.getElementById('resumo-unitario');
const txtTipoUnidade = document.getElementById('txt-tipo-unidade');
const tabelaCorpoSugestoes = document.querySelector('#tabela-sugestoes tbody');

// Evento: Adicionar Ingrediente na Lista (ATUALIZADO PARA MULTIPLICADOR)
formIngrediente.addEventListener('submit', function(e) {
    e.preventDefault();

    // Capturando os dados digitados
    const nome = document.getElementById('nome').value;
    const precoPacote = parseFloat(document.getElementById('preco-pacote').value);
    const qtdPacotes = parseInt(document.getElementById('qtd-pacotes').value) || 1; // Lendo o novo campo
    const pesoPacote = parseFloat(document.getElementById('peso-pacote').value);
    const pesoUsado = parseFloat(document.getElementById('peso-usado').value);
    const unidade = document.getElementById('unidade-medida').value;

    // Ajusta o preço e peso totais com base na quantidade de pacotes comprados
    const precoTotalCompra = precoPacote * qtdPacotes;
    const pesoTotalDisponivel = pesoPacote * qtdPacotes;
    
    // O custo real usado na receita permanece proporcional a UM pacote individual
    const custoRealItem = (precoPacote / pesoPacote) * pesoUsado;

    // Criando o objeto do ingrediente
    const novoIngrediente = {
        nome,
        precoPacote: precoTotalCompra, 
        pesoPacote: pesoTotalDisponivel, 
        pesoUsado,
        unidade,
        custoRealItem
    };

    listaIngredientes.push(novoIngrediente);
    
    // Atualiza a interface da tabela
    atualizarTabelaIngredientes();
    
    // Limpa o formulário e reseta a quantidade de pacotes para 1
    formIngrediente.reset();
    document.getElementById('qtd-pacotes').value = "1";
    document.getElementById('nome').focus();
    
    // Ativa o botão de encerrar
    btnEncerrar.disabled = false;
});

// FUNÇÃO ATUALIZADA: Adiciona o botão de retirar e calcula novas unidades
function atualizarTabelaIngredientes() {
    tabelaCorpo.innerHTML = '';
    totalGastoCompras = 0;
    totalCustoProducao = 0;

    listaIngredientes.forEach((item, index) => {
        totalGastoCompras += item.precoPacote;
        totalCustoProducao += item.custoRealItem;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${item.nome}</strong></td>
            <td>${item.pesoPacote}${item.unidade} (R$ ${item.precoPacote.toFixed(2)})</td>
            <td>${item.pesoUsado}${item.unidade}</td>
            <td style="color: #2A4B7C; font-weight:600;">R$ ${item.custoRealItem.toFixed(2)}</td>
            <td>
                <button onclick="removerIngrediente(${index})" style="background-color: #E63946; color: white; padding: 5px 10px; font-size: 0.8rem; border-radius: 4px; cursor: pointer;">
                    Retirar
                </button>
            </td>
        `;
        tabelaCorpo.appendChild(tr);
    });
}
// Navegação: Ir para a Página 2 (Encerrar)
btnEncerrar.addEventListener('click', function() {
    pagina1.classList.add('escondido');
    pagina2.classList.remove('escondido');
    
    // Inicializa os textos dos cards com os valores acumulados
    txtResumoCompras.innerText = formatarDinheiro(totalGastoCompras);
    txtResumoProducao.innerText = formatarDinheiro(totalCustoProducao);
    
    // Executa o cálculo inicial da página 2
    calcularResultadosFinais();
});

// Navegação: Voltar para a Página 1
btnVoltar.addEventListener('click', function() {
    pagina2.classList.add('escondido');
    pagina1.classList.remove('escondido');
});

// Evento: Mudar o tipo de rendimento altera os textos dinamicamente
tipoRendimento.addEventListener('change', function() {
    const valor = tipoRendimento.value;
    
    if (valor === 'unidades') {
        labelQtd.innerText = "Quantas unidades renderam?";
        inputQtdProduzida.placeholder = "Ex: 50";
        txtTipoUnidade.innerText = "Unidade";
    } else if (valor === 'potes') {
        labelQtd.innerText = "Quantos potes renderam?";
        inputQtdProduzida.placeholder = "Ex: 10";
        txtTipoUnidade.innerText = "Pote";
    } else if (valor === 'peso') {
        labelQtd.innerText = "Qual o peso total final da produção? (em kg)";
        inputQtdProduzida.placeholder = "Ex: 2";
        txtTipoUnidade.innerText = "Quilo (kg)";
    }
    calcularResultadosFinais();
});

// Evento: Digitar a quantidade dispara os cálculos em tempo real
inputQtdProduzida.addEventListener('input', calcularResultadosFinais);

// Função Mestre de Cálculos Finais e Tabelas de Lucro
function calcularResultadosFinais() {
    const qtd = parseFloat(inputQtdProduzida.value);

    // Validação básica para evitar divisões incorretas
    if (!qtd || qtd <= 0) {
        txtResumoUnitario.innerText = "R$ 0,00";
        tabelaCorpoSugestoes.innerHTML = '<tr><td colspan="3" style="text-align:center; color:#A09E98;">Digite o rendimento acima para simular os lucros.</td></tr>';
        return;
    }

    // O Custo por Unidade / Medida
    const custoUnitario = totalCustoProducao / qtd;
    txtResumoUnitario.innerText = formatarDinheiro(custoUnitario);

    // Gerando a tabela de sugestões de preços baseado nas margens de lucro comuns
    const margens = [
        { nome: '100% (Margem Mínima)', multiplicador: 2 },
        { nome: '150% (Intermediária)', multiplicador: 2.5 },
        { nome: '200% (Recomendada)', multiplicador: 3 },
        { nome: '300% (Alto Valor / Gourmet)', multiplicador: 4 }
    ];

    tabelaCorpoSugestoes.innerHTML = '';

    margens.forEach(margem => {
        const precoSugerido = custoUnitario * margem.multiplicador;
        const lucroLiquido = precoSugerido - custoUnitario;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${margem.nome}</strong></td>
            <td style="color: #68B0AB; font-weight: 700;">${formatarDinheiro(precoSugerido)}</td>
            <td style="color: #7A7873;">${formatarDinheiro(lucroLiquido)} líquido por venda</td>
        `;
        tabelaCorpoSugestoes.appendChild(tr);
    });
}

// Função Auxiliar de Formatação de Moeda Brasileira
function formatarDinheiro(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
// NOVA FUNÇÃO: Remove um ingrediente específico da lista se foi duplicado ou errado
function removerIngrediente(index) {
    // Remove o item do array usando o índice dele
    listaIngredientes.splice(index, 1);
    
    // Atualiza a tabela na tela
    atualizarTabelaIngredientes();
    
    // Se a lista ficou vazia, desativa o botão de encerrar
    if (listaIngredientes.length === 0) {
        btnEncerrar.disabled = true;
    }
}
// ==========================================
// FUNÇÕES DA IDEIA 1: BANCO DE DADOS LOCAL (localStorage)
// ==========================================

// Função para salvar a receita atual no navegador
document.getElementById('btn-salvar-receita').addEventListener('click', function() {
    const nomeReceita = document.getElementById('nome-receita-salvar').value.trim();
    
    if (!nomeReceita) {
        alert("Por favor, digite um nome para a receita antes de salvar!");
        return;
    }
    if (listaIngredientes.length === 0) {
        alert("Adicione pelo menos um ingrediente antes de salvar a receita!");
        return;
    }

    // Pega o banco de receitas já existente ou cria um vazio
    let bancoReceitas = JSON.parse(localStorage.getItem('bancoCustoCerto')) || {};
    
    // Salva a lista atual de ingredientes dentro do nome da receita escolhido
    bancoReceitas[nomeReceita] = listaIngredientes;
    
    // Grava de volta no localStorage do navegador
    localStorage.setItem('bancoCustoCerto', JSON.stringify(bancoReceitas));
    
    alert(`Receita "${nomeReceita}" salva com sucesso!`);
    document.getElementById('nome-receita-salvar').value = "";
    atualizarDropdownReceitas();
});

// Função para listar as receitas salvas no menu select
function atualizarDropdownReceitas() {
    const select = document.getElementById('select-receitas-salvas');
    if (!select) return; // Proteção caso o HTML ainda não tenha o select
    
    select.innerHTML = '<option value="">-- Selecionar uma receita salva --</option>';
    
    let bancoReceitas = JSON.parse(localStorage.getItem('bancoCustoCerto')) || {};
    
    for (let nomeReceita in bancoReceitas) {
        const option = document.createElement('option');
        option.value = nomeReceita;
        option.innerText = nomeReceita;
        select.appendChild(option);
    }
}

// Função para carregar a receita selecionada de volta para a tela
document.getElementById('btn-carrega-receita').addEventListener('click', function() {
    const receitaSelecionada = document.getElementById('select-receitas-salvas').value;
    
    if (!receitaSelecionada) {
        alert("Selecione uma receita na lista primeiro!");
        return;
    }

    let bancoReceitas = JSON.parse(localStorage.getItem('bancoCustoCerto')) || {};
    
    // Substitui a lista atual pela lista guardada no banco
    listaIngredientes = bancoReceitas[receitaSelecionada];
    
    // Força a tela a se atualizar com os dados novos
    atualizarTabelaIngredientes();
    btnEncerrar.disabled = false;
    
    alert(`Receita "${receitaSelecionada}" carregada com sucesso!`);
});

// Executa automaticamente assim que a página abre para trazer as receitas antigas
atualizarDropdownReceitas();