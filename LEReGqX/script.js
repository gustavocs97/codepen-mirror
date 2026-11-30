/* =====================================================
   Bytes4Future · Data Lab — script.js
   Pyodide + Study + Playground + Quiz
   ===================================================== */

// ─── MODULE DATA ──────────────────────────────────────
const MODULES = {

  'excel-formulas': {
    icon: '🧮', title: 'Fórmulas Excel', subtitle: 'Excel Formulas',
    color: 'var(--accent3)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent3)">📋 Fórmulas Essenciais / Essential Formulas</div>
        <div class="info-box">
          <span class="info-icon">💡</span>
          <span>Em Excel, todas as fórmulas começam com <code style="color:var(--accent2)">=</code>. O Excel aceita tanto PT como EN.<br>
          In Excel, all formulas start with <code style="color:var(--accent2)">=</code>. Excel accepts both PT and EN.</span>
        </div>
        <div class="cards-grid">
          ${[
            ['=SOMA / =SUM','var(--accent3)','Soma um intervalo de células / Sums a range of cells','=SOMA(B2:B10)'],
            ['=MÉDIA / =AVERAGE','var(--accent4)','Calcula a média / Calculates the average','=MÉDIA(B2:B10)'],
            ['=MÁX / =MAX','var(--accent1)','Valor máximo / Maximum value','=MÁX(B2:B10)'],
            ['=MÍN / =MIN','var(--accent6)','Valor mínimo / Minimum value','=MÍN(B2:B10)'],
            ['=CONTAR / =COUNT','var(--accent5)','Conta células numéricas / Counts numeric cells','=CONTAR(B2:B10)'],
            ['=CONTAR.SE / =COUNTIF','var(--accent2)','Conta com condição / Counts with condition','=CONTAR.SE(A2:A6;"PT")'],
            ['=SE / =IF','var(--accent3)','Resultado condicional / Conditional result','=SE(B2>=10;"Aprov.";"Rep.")'],
            ['=SOMASE / =SUMIF','var(--accent4)','Soma com condição / Sum with condition','=SOMASE(A2:A6;"X";B2:B6)'],
          ].map(([f,c,d,e]) => `
            <div class="concept-card" style="border-color:${c}44">
              <div class="card-label" style="color:${c}">${f}</div>
              <div class="card-desc">${d}</div>
              <div class="card-example">${e}</div>
            </div>`).join('')}
        </div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent5)">🔍 PROCV / VLOOKUP</div>
        <div class="code-block">=PROCV(valor_procurado; tabela; nº_coluna; 0)   <span class="cm"># 0 = correspondência exata</span>
=VLOOKUP(lookup_value; table; col_num; FALSE)   <span class="cm"># FALSE = exact match</span>

=PROCV("Mochilas"; A2:C5; 2; 0)   <span class="cm">→ devolve o preço (2ª coluna)</span>
=VLOOKUP("Backpacks"; A2:C5; 2; FALSE)   <span class="cm">→ returns price (2nd column)</span></div>
        <div class="info-box">
          <span class="info-icon">⚠️</span>
          <span>O nº da coluna refere-se à posição <strong>dentro do intervalo da tabela</strong>, não na folha inteira.<br>
          Column number refers to position <strong>within the table range</strong>, not the whole sheet.</span>
        </div>
      </div>`,

    examples: [
      `# Simula CONTAR.SE / Simulates COUNTIF
dados = ["Portugal", "Espanha", "Portugal", "França", "Portugal"]
contagem = dados.count("Portugal")
print(f"Portugal aparece {contagem} vezes")`,
      `# Simula SE / Simulates IF
nota = 14
resultado = "Aprovado" if nota >= 10 else "Reprovado"
print(f"Nota {nota}: {resultado}")`,
      `# Simula SOMASE / Simulates SUMIF
produtos = [("Caneta", 2.5), ("Caderno", 5.0), ("Caneta", 3.0), ("Mochila", 25.0)]
soma_canetas = sum(preco for nome, preco in produtos if nome == "Caneta")
print(f"Total Canetas: {soma_canetas}€")`,
    ],
    quiz: [
      { q: 'Qual fórmula calcula a média de B2:B10?\nWhich formula calculates the average of B2:B10?', options: ['=SOMA(B2:B10)', '=MÉDIA(B2:B10)', '=CONTAR(B2:B10)', '=MÁX(B2:B10)'], answer: 1, explanation: '=MÉDIA / =AVERAGE calcula a média aritmética do intervalo.' },
      { q: 'Em =PROCV("X"; A2:C5; 2; 0), o que significa o número 2?\nIn =VLOOKUP("X"; A2:C5; 2; 0), what does the number 2 mean?', options: ['Linha 2 da tabela', '2ª coluna do intervalo A2:C5', 'Correspondência aproximada', 'Procura 2 valores'], answer: 1, explanation: 'O número indica a coluna a devolver, contada dentro do intervalo da tabela.' },
      { q: 'Qual fórmula conta quantas vezes "Lisboa" aparece em C2:C50?', options: ['=CONTAR(C2:C50;"Lisboa")', '=CONTAR.SE(C2:C50;"Lisboa")', '=SE(C2:C50;"Lisboa")', '=SOMA.SE(C2:C50;"Lisboa")'], answer: 1, explanation: '=CONTAR.SE(intervalo; critério) conta células que cumprem o critério.' },
      { q: 'O que devolve =SE(B2>=10;"Aprovado";"Reprovado") quando B2=7?', code: '=SE(B2>=10;"Aprovado";"Reprovado")\n; B2 = 7', options: ['Aprovado', 'Reprovado', 'ERRO', '7'], answer: 1, explanation: '7 < 10, logo a condição é FALSA e devolve o segundo argumento: "Reprovado".' },
      { q: '=CONTAR.SE pode contar células com texto (não só números)?\n=COUNTIF can count cells with text (not just numbers)?', options: ['Sim / Yes', 'Não / No', 'Só com versão EN', 'Depende do Excel'], answer: 0, explanation: '=CONTAR.SE conta qualquer tipo de célula que cumpra o critério, incluindo texto.' },
    ]
  },

  'excel-charts': {
    icon: '📈', title: 'Gráficos Excel', subtitle: 'Excel Charts',
    color: 'var(--accent6)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent6)">📊 Tipos de Gráfico / Chart Types</div>
        <div class="chart-legend">
          ${[
            ['📈','Linhas','Line','Evolução ao longo do tempo / Evolution over time','Tendências, séries temporais'],
            ['📊','Barras / Colunas','Bar / Column','Comparar categorias / Compare categories','Vendas por produto'],
            ['🥧','Circular (Pizza)','Pie','Proporções de um todo / Parts of a whole','Quota de mercado (%)'],
            ['⚡','Histograma','Histogram','Distribuição de valores / Value distribution','Notas por intervalo'],
            ['🔵','Dispersão (XY)','Scatter','Relação entre 2 variáveis / Relation between 2 vars','Altura vs Peso'],
            ['🌊','Área','Area','Evolução cumulativa / Cumulative evolution','Volume acumulado'],
          ].map(([e,pt,en,desc,ex]) => `
            <div class="chart-item">
              <div class="chart-emoji">${e}</div>
              <div class="chart-info">
                <div class="chart-name">${pt}</div>
                <div class="chart-name-en">${en}</div>
                <div class="chart-when">${desc}</div>
                <div style="font-size:11px;color:var(--text3);margin-top:4px">Ex: ${ex}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent1)">🔑 Histograma vs Barras / Histogram vs Bar</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <div class="concept-card" style="border-color:var(--accent1)44">
            <div class="card-label" style="color:var(--accent1)">⚡ Histograma</div>
            <div class="card-desc">• Dados numéricos contínuos<br>• Barras tocam-se (sem espaço)<br>• Ex: distribuição de idades, notas</div>
          </div>
          <div class="concept-card" style="border-color:var(--accent6)44">
            <div class="card-label" style="color:var(--accent6)">📊 Barras</div>
            <div class="card-desc">• Dados categóricos<br>• Barras separadas com espaço<br>• Ex: vendas por produto, alunos por turma</div>
          </div>
        </div>
      </div>`,

    examples: [
      `# Simula dados para um gráfico de barras
import json
produtos = {"Canetas": 150, "Cadernos": 89, "Mochilas": 42, "Tablets": 23}
print("Vendas por produto:")
for p, v in sorted(produtos.items(), key=lambda x: x[1], reverse=True):
    barra = "█" * (v // 10)
    print(f"{p:<10} {barra} {v}")`,
      `# Dados para gráfico circular / Pie chart data
categorias = {"Informática": 45, "Eletrónica": 30, "Papelaria": 25}
total = sum(categorias.values())
print("Quota de mercado / Market share:")
for cat, val in categorias.items():
    pct = val/total*100
    print(f"  {cat}: {pct:.1f}%")`,
    ],
    quiz: [
      { q: 'Queres mostrar a percentagem de vendas de cada produto. Qual gráfico usar?\nYou want to show each product\'s sales percentage. Which chart?', options: ['Linhas / Line', 'Barras / Bar', 'Circular / Pie', 'Histograma / Histogram'], answer: 2, explanation: 'O gráfico Circular (Pizza/Pie) é ideal para mostrar proporções de um todo (%).' },
      { q: 'Qual a diferença principal entre Histograma e Barras?\nMain difference between Histogram and Bar chart?', options: ['O histograma é colorido', 'Histograma: dados numéricos contínuos; Barras: categorias', 'Barras têm mais dados', 'Não há diferença'], answer: 1, explanation: 'Histograma = distribuição de dados numéricos contínuos (barras tocam-se). Barras = comparação de categorias (barras separadas).' },
      { q: 'Para mostrar a evolução das vendas ao longo de 12 meses, qual gráfico?\nTo show sales evolution over 12 months, which chart?', options: ['Circular / Pie', 'Dispersão / Scatter', 'Histograma', 'Linhas / Line'], answer: 3, explanation: 'Gráfico de Linhas é ideal para mostrar evolução/tendências ao longo do tempo.' },
      { q: 'Num histograma, as barras...', options: ['Têm espaço entre elas', 'Tocam-se (sem espaço)', 'São circulares', 'São horizontais obrigatoriamente'], answer: 1, explanation: 'No histograma as barras tocam-se porque representam intervalos contínuos de dados.' },
    ]
  },

  'py-basics': {
    icon: '🔢', title: 'Python Básico', subtitle: 'Python Basics — Types & Operators',
    color: 'var(--accent4)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent4)">🏷️ Tipos de Dados / Data Types</div>
        <table class="study-table">
          <tr><th>Tipo / Type</th><th>Exemplo / Example</th><th>type()</th><th>Notas / Notes</th></tr>
          ${[
            ['Inteiro','42','-23, 0, 1000','int',''],
            ['Decimal','3.14','0.5, -1.7','float','Ponto, não vírgula / Dot not comma'],
            ['Texto','\'Olá\'','"Python"','str','Aspas simples ou duplas / Single or double quotes'],
            ['Booleano','True','False','bool','Maiúscula! / Uppercase!'],
            ['Nulo','None','—','NoneType','Representa ausência / Represents absence'],
          ].map(([t,ex,ex2,tp,n]) => `<tr>
            <td><span class="tag tag-blue">${t}</span></td>
            <td class="code-cell">${ex}</td>
            <td class="code-cell" style="color:var(--accent5)">${tp}</td>
            <td style="color:var(--text3);font-size:12px">${n}</td>
          </tr>`).join('')}
        </table>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent2)">⚙️ Operadores / Operators</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <div>
            <div class="code-block"><span class="cm"># Aritméticos / Arithmetic</span>
17 + 5  <span class="cm">→ 22</span>
17 - 5  <span class="cm">→ 12</span>
17 * 5  <span class="cm">→ 85</span>
17 / 5  <span class="cm">→ 3.4</span>
17 <span class="kw">%</span> 5  <span class="cm">→ 2  (resto / remainder)</span>
17 <span class="kw">//</span> 5  <span class="cm">→ 3  (inteiro / integer div)</span>
2 <span class="kw">**</span> 3  <span class="cm">→ 8  (potência / power)</span></div>
          </div>
          <div>
            <div class="code-block"><span class="cm"># Comparação / Comparison → bool</span>
"py" == "PY"   <span class="cm">→ False</span>
10 != 5        <span class="cm">→ True</span>
3 >= 3         <span class="cm">→ True</span>
5 < 3          <span class="cm">→ False</span>

<span class="cm"># Lógicos / Logical</span>
True <span class="kw">and</span> False  <span class="cm">→ False</span>
True <span class="kw">or</span> False   <span class="cm">→ True</span>
<span class="kw">not</span> True       <span class="cm">→ False</span></div>
          </div>
        </div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent3)">✏️ Strings & f-strings</div>
        <div class="code-block"><span class="cm"># Métodos de string / String methods</span>
nome = "ana"
nome.upper()         <span class="cm">→ "ANA"</span>
nome.lower()         <span class="cm">→ "ana"</span>
nome.capitalize()    <span class="cm">→ "Ana"</span>
nome.replace("a","o")<span class="cm">→ "ono"</span>
len(nome)            <span class="cm">→ 3</span>

<span class="cm"># f-strings (Python 3.6+)</span>
nome = "Ana"
nota = 18
print(f"A aluna {nome} teve {nota} valores.")
<span class="cm">→ A aluna Ana teve 18 valores.</span>

pi = 3.14159
print(f"Pi ≈ {pi:.2f}")   <span class="cm">→ Pi ≈ 3.14  (:.2f = 2 casas decimais)</span></div>
      </div>`,

    examples: [
      `# Tipos e conversões / Types and conversions
x = "5"
print(type(x))        # <class 'str'>
print(type(int(x)))   # <class 'int'>
print(int(x) + 3)     # 8
print(x + "3")        # "53" (concatenação)`,
      `# Operadores aritméticos / Arithmetic operators
x, y = 17, 5
print(f"x % y = {x % y}")   # 2 (resto)
print(f"x // y = {x // y}") # 3 (divisão inteira)
print(f"x ** 2 = {x ** 2}") # 289`,
      `# f-strings com formatação
nome = "Bytes4Future"
pi = 3.14159265
preco = 1234.5
print(f"Olá, {nome}!")
print(f"Pi com 3 casas: {pi:.3f}")
print(f"Preço: {preco:,.2f}€")`,
    ],
    quiz: [
      { q: 'O que imprime este código?\nWhat does this code print?', code: 'x = 17\ny = 5\nprint(x % y)\nprint(x // y)', options: ['3.4 e 2', '2 e 3', '0.666 e 3', '2 e 3.4'], answer: 1, explanation: '% é o resto da divisão inteira (17÷5=3 resto 2). // é a divisão inteira (17÷5=3).' },
      { q: 'Qual o resultado de "Python" == "python"?', options: ['True', 'False', 'Erro', 'None'], answer: 1, explanation: 'Python é case-sensitive! "Python" ≠ "python" porque o P é maiúsculo.' },
      { q: 'O que imprime f"Pi é {3.14159:.2f}"?', options: ['Pi é 3.14159', 'Pi é 3.14', 'Pi é 3.1', 'Erro'], answer: 1, explanation: ':.2f formata o float com exatamente 2 casas decimais: 3.14' },
      { q: 'Este código tem erro. Qual é?\nx = "5" + 3', code: 'x = "5" + 3\nprint(x)', options: ['Não tem erro, x=8', 'Não se pode somar str com int', 'x seria "53"', 'Falta o print'], answer: 1, explanation: 'Não se pode somar tipos diferentes (str + int). Solução: int("5")+3=8 ou "5"+str(3)="53"' },
      { q: 'Qual método transforma "ana" em "ANA"?', options: ['.capitalize()', '.title()', '.upper()', '.lower()'], answer: 2, explanation: '.upper() converte todos os caracteres para maiúsculas.' },
    ]
  },

  'py-structures': {
    icon: '📦', title: 'Estruturas de Dados', subtitle: 'Data Structures',
    color: 'var(--accent5)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent5)">🗂️ As 4 Estruturas / The 4 Structures</div>
        <table class="study-table">
          <tr><th>Estrutura</th><th>Símbolo</th><th>Mutável?</th><th>Duplicados?</th><th>Ordem?</th></tr>
          <tr><td><span class="tag tag-blue">list</span></td><td class="code-cell">[ ]</td><td><span class="tag tag-green">Sim</span></td><td><span class="tag tag-green">Sim</span></td><td><span class="tag tag-green">Sim</span></td></tr>
          <tr><td><span class="tag tag-purple">tuple</span></td><td class="code-cell">( )</td><td><span class="tag tag-red">Não</span></td><td><span class="tag tag-green">Sim</span></td><td><span class="tag tag-green">Sim</span></td></tr>
          <tr><td><span class="tag tag-orange">set</span></td><td class="code-cell">{ }</td><td><span class="tag tag-green">Sim</span></td><td><span class="tag tag-red">Não</span></td><td><span class="tag tag-red">Não</span></td></tr>
          <tr><td><span class="tag tag-yellow">dict</span></td><td class="code-cell">{k: v}</td><td><span class="tag tag-green">Sim</span></td><td><span class="tag tag-red">Não (chaves)</span></td><td><span class="tag tag-green">Sim</span></td></tr>
        </table>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent4)">📋 Listas / Lists</div>
        <div class="code-block">notas = [14, 16, 12, 18, 10]

notas[0]              <span class="cm">→ 14  (primeiro / first)</span>
notas[-1]             <span class="cm">→ 10  (último / last)</span>
notas[1:3]            <span class="cm">→ [16, 12]  (slice, fim exclusivo)</span>

notas.append(15)      <span class="cm"># adiciona no fim / adds to end</span>
notas.insert(0, 20)   <span class="cm"># insere na posição 0</span>
notas.remove(12)      <span class="cm"># remove primeiro 12</span>
notas.pop()           <span class="cm"># remove e devolve o último</span>
notas.sort()          <span class="cm"># ordena in-place</span>

len(notas)   sum(notas)   max(notas)   min(notas)</div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent2)">📖 Dicionários / Dictionaries</div>
        <div class="code-block">aluno = {"nome": "Ana", "nota": 16, "turma": "A"}

aluno["nome"]                    <span class="cm">→ "Ana"</span>
aluno.get("cidade", "Desconhecida") <span class="cm">→ "Desconhecida"</span>
aluno["cidade"] = "Lisboa"       <span class="cm"># novo par / new pair</span>
aluno["nota"] = 18               <span class="cm"># altera / updates</span>
aluno.pop("turma")               <span class="cm"># remove</span>

aluno.keys()    <span class="cm">→ dict_keys(["nome", "nota"])</span>
aluno.values()  <span class="cm">→ dict_values(["Ana", 18])</span>
aluno.items()   <span class="cm">→ pares (chave, valor) / key-value pairs</span>
"nome" in aluno <span class="cm">→ True</span></div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent1)">🔵 Sets & Tuplos / Sets & Tuples</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <div class="code-block">a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

a | b  <span class="cm">→ {1,2,3,4,5,6}  (união)</span>
a & b  <span class="cm">→ {3,4}  (interseção)</span>
a - b  <span class="cm">→ {1,2}  (diferença)</span>
a ^ b  <span class="cm">→ {1,2,5,6}  (sim. dif.)</span></div>
          <div class="code-block">ponto = (10, 20, 30)
x, y, z = ponto
<span class="cm"># x=10, y=20, z=30</span>

primeiro, *resto = (1,2,3,4)
<span class="cm"># primeiro=1</span>
<span class="cm"># resto=[2,3,4] (lista!)</span></div>
        </div>
      </div>`,

    examples: [
      `# Listas / Lists
compras = ["pão", "leite", "ovos", "café"]
compras.append("manteiga")
compras.remove("leite")
print(compras)
print(f"Total: {len(compras)} itens")
print(f"Média das notas: {sum([13,17,9,15,11,16])/6:.1f}")`,
      `# Dicionários / Dictionaries
produto = {"nome": "Teclado", "preco": 45, "stock": 10}
for chave, valor in produto.items():
    print(f"{chave}: {valor}")
produto["preco"] = 42
print(f"Novo preço: {produto['preco']}€")`,
      `# Sets e Tuplos / Sets and Tuples
turma_a = {"Ana", "Bruno", "Carla", "Diana"}
turma_b = {"Carla", "Diana", "Eduardo", "Fátima"}
print("Ambas as turmas:", turma_a & turma_b)
print("Todos:", turma_a | turma_b)
print("Só turma A:", turma_a - turma_b)

dados = (2026, "Lisboa", True)
ano, cidade, ativo = dados
print(f"Ano: {ano}, Cidade: {cidade}")`,
    ],
    quiz: [
      { q: 'O que imprime este código?', code: 'compras = ["pão", "leite", "ovos", "café"]\ncompras.append("manteiga")\ncompras.remove("leite")\nprint(len(compras))', options: ['3', '4', '5', '2'], answer: 1, explanation: 'Começamos com 4, +1 (append) -1 (remove) = 4 elementos.' },
      { q: 'O que é verdade sobre um set?\nWhat is true about a set?', options: ['Permite duplicados', 'Tem ordem garantida', 'Não permite duplicados', 'É imutável'], answer: 2, explanation: 'Um set não permite elementos duplicados e não garante ordem.' },
      { q: 'Dado turma_a = {"Ana","Bruno","Carla"}, turma_b = {"Carla","Diana"}\nO que devolve turma_a & turma_b?', options: ['{"Ana","Bruno","Carla","Diana"}', '{"Ana","Bruno"}', '{"Carla"}', '{"Diana"}'], answer: 2, explanation: '& é interseção: elementos presentes em AMBOS os sets.' },
      { q: 'O que acontece com: primeiro, *resto = (10, 20, 30, 40)', code: 'primeiro, *resto = (10, 20, 30, 40)', options: ['Erro de sintaxe', 'primeiro=10, resto=(20,30,40)', 'primeiro=10, resto=[20,30,40]', 'primeiro=(10,), resto=[20,30,40]'], answer: 2, explanation: 'O * captura o "resto" como lista. primeiro=10, resto=[20,30,40].' },
      { q: 'Para calcular a média da lista notas=[13,17,9,15,11,16], qual o código correto?', options: ['notas.sum()/len(notas)', 'sum(notas)/len(notas)', 'media(notas)', 'notas.avg()'], answer: 1, explanation: 'sum() e len() são funções built-in do Python. notas.sum() seria Pandas.' },
    ]
  },

  'py-flow': {
    icon: '🔀', title: 'Controlo de Fluxo', subtitle: 'Control Flow — if / for / while',
    color: 'var(--accent1)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent1)">🔀 if / elif / else</div>
        <div class="code-block">idade = 16

<span class="kw">if</span> idade >= 18:
    print("É maior de idade")
<span class="kw">elif</span> idade >= 14:
    print("Adolescente")     <span class="cm">← executa este / this runs</span>
<span class="kw">elif</span> idade >= 10:
    print("Criança")
<span class="kw">else</span>:
    print("Bebé")</div>
        <div class="info-box">
          <span class="info-icon">💡</span>
          <span>Python avalia de cima para baixo e para na primeira condição <strong>True</strong>.<br>
          Python evaluates top-to-bottom and stops at the first <strong>True</strong> condition.</span>
        </div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent4)">🔁 for</div>
        <div class="code-block"><span class="cm"># range(início, fim_exclusivo, passo)</span>
<span class="kw">for</span> n <span class="kw">in</span> range(0, 9, 2):      <span class="cm">→ 0, 2, 4, 6, 8</span>
    print(n)

<span class="kw">for</span> n <span class="kw">in</span> range(3, 31, 3):     <span class="cm">→ múltiplos de 3</span>
    print(n)

<span class="cm"># Sobre lista / Over list</span>
frutas = ["maçã", "banana", "laranja"]
<span class="kw">for</span> f <span class="kw">in</span> frutas:
    print(f)

<span class="cm"># Com break e continue</span>
<span class="kw">for</span> p <span class="kw">in</span> ["sol", "lua", "estrela", "cometa"]:
    <span class="kw">if</span> p == "estrela":
        <span class="kw">break</span>        <span class="cm"># para o ciclo / stops loop</span>
    print(p)       <span class="cm">→ "sol", "lua"</span></div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent3)">🔄 while</div>
        <div class="code-block">n = 1
<span class="kw">while</span> n <= 5:
    print(n)
    n += 1        <span class="cm"># CRÍTICO: actualizar variável! / CRITICAL: update variable!</span>

<span class="cm"># range() — resumo / summary</span>
range(5)       <span class="cm">→ 0, 1, 2, 3, 4</span>
range(1, 6)    <span class="cm">→ 1, 2, 3, 4, 5</span>
range(0, 10, 3)<span class="cm">→ 0, 3, 6, 9</span>
range(5, 0, -1)<span class="cm">→ 5, 4, 3, 2, 1</span></div>
      </div>`,

    examples: [
      `# if/elif/else — classificar temperatura
temperatura = 8
if temperatura < 0:
    print("Congelante")
elif temperatura <= 15:
    print("Frio")
elif temperatura <= 25:
    print("Agradável")
else:
    print("Quente")`,
      `# for com range e break/continue
palavras = ["sol", "lua", "estrela", "cometa"]
for p in palavras:
    if p == "estrela":
        break
    print(p)

print("---")
for i in range(1, 8):
    if i % 2 == 0:
        print(i)`,
      `# while — adivinhar o número
secreto = 7
tentativas = [3, 9, 7]
i = 0
while i < len(tentativas):
    t = tentativas[i]
    if t == secreto:
        print(f"Acertaste em {i+1} tentativa(s)!")
        break
    elif t < secreto:
        print(f"{t} → demasiado baixo")
    else:
        print(f"{t} → demasiado alto")
    i += 1`,
    ],
    quiz: [
      { q: 'O que imprime este código?', code: 'for i in range(1, 8):\n    if i % 2 == 0:\n        print(i)', options: ['1 3 5 7', '2 4 6', '2 4 6 8', '1 2 3 4 5 6 7'], answer: 1, explanation: 'range(1,8) gera 1-7. i%2==0 é True para 2, 4, 6.' },
      { q: 'O que imprime este código?', code: 'palavras = ["sol","lua","estrela","cometa"]\nfor p in palavras:\n    if p == "estrela":\n        break\n    print(p)', options: ['sol lua estrela', 'sol lua', 'sol lua estrela cometa', 'estrela cometa'], answer: 1, explanation: 'break para o ciclo ANTES de imprimir "estrela". Imprime: sol, lua.' },
      { q: 'O que gera range(5, 0, -1)?', options: ['0 1 2 3 4', '5 4 3 2 1', '5 4 3 2 1 0', '1 2 3 4 5'], answer: 1, explanation: 'range(início, fim_exclusivo, passo). Começa em 5, vai até 1 (0 excluído), passo -1.' },
      { q: 'Num ciclo while, o que acontece se não actualizares a variável de controlo?', options: ['O programa termina', 'Loop infinito', 'Erro de sintaxe', 'Executa 0 vezes'], answer: 1, explanation: 'Se a condição nunca se tornar False, o while corre para sempre (loop infinito).' },
      { q: 'Qual código imprime múltiplos de 3 entre 3 e 30?', options: ['for n in range(3,30,3)', 'for n in range(3,31,3)', 'for n in range(0,30,3)', 'for n in range(3,30)'], answer: 1, explanation: 'range(3, 31, 3): começa em 3, fim=31 (exclusivo, inclui 30), passo=3.' },
    ]
  },

  'py-functions': {
    icon: '⚙️', title: 'Funções & Math', subtitle: 'Functions & Math Module',
    color: 'var(--accent2)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent2)">⚙️ Funções / Functions</div>
        <div class="code-block"><span class="kw">def</span> <span class="fn">saudar</span>(nome):
    <span class="kw">return</span> f"Olá, {nome}!"

print(saudar("Ana"))   <span class="cm">→ Olá, Ana!</span>

<span class="cm"># Parâmetros com valor padrão / Default params</span>
<span class="kw">def</span> <span class="fn">potencia</span>(base, expoente=2):
    <span class="kw">return</span> base ** expoente

potencia(3)     <span class="cm">→ 9   (usa padrão / uses default)</span>
potencia(3, 3)  <span class="cm">→ 27</span>

<span class="cm"># Múltiplos returns / Multiple returns</span>
<span class="kw">def</span> <span class="fn">estatisticas</span>(lista):
    <span class="kw">return</span> min(lista), max(lista), sum(lista)/len(lista)

minimo, maximo, media = estatisticas([4, 8, 2, 9])</div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent6)">🔢 Módulo Math / Math Module</div>
        <div class="code-block"><span class="kw">import</span> math

math.floor(3.9)     <span class="cm">→ 3    (arredonda para baixo / rounds down)</span>
math.ceil(3.1)      <span class="cm">→ 4    (arredonda para cima / rounds up)</span>
math.sqrt(16)       <span class="cm">→ 4.0  (raiz quadrada / square root)</span>
math.pow(2, 3)      <span class="cm">→ 8.0  (potência / power)</span>
math.pi             <span class="cm">→ 3.141592653589793</span>
math.e              <span class="cm">→ 2.718281828459045</span>
math.log(100, 10)   <span class="cm">→ 2.0  (logaritmo / logarithm)</span>
math.factorial(5)   <span class="cm">→ 120  (fatorial / factorial)</span>

<span class="cm"># Área do círculo / Circle area</span>
<span class="kw">def</span> <span class="fn">area_circulo</span>(raio):
    <span class="kw">return</span> math.pi * raio ** 2

area_circulo(5)  <span class="cm">→ 78.53981633974483</span></div>
      </div>`,

    examples: [
      `# Funções com return / Functions with return
def triplicar(n):
    return n * 3

resultado = triplicar(4) + triplicar(2)
print(resultado)  # 18`,
      `# Módulo math / Math module
import math

def area_circulo(raio):
    return math.pi * raio ** 2

for r in [1, 5, 10]:
    print(f"Raio {r}: área = {area_circulo(r):.2f}")`,
      `# Função com múltiplos returns
def analise_notas(notas):
    return min(notas), max(notas), sum(notas)/len(notas)

notas = [13, 17, 9, 15, 11, 16]
minimo, maximo, media = analise_notas(notas)
print(f"Min: {minimo} | Max: {maximo} | Média: {media:.1f}")`,
    ],
    quiz: [
      { q: 'O que imprime este código?', code: 'def triplicar(n):\n    return n * 3\n\nresultado = triplicar(4) + triplicar(2)\nprint(resultado)', options: ['6', '12', '18', '14'], answer: 2, explanation: 'triplicar(4)=12, triplicar(2)=6, 12+6=18.' },
      { q: 'O que faz math.floor(3.9)?', options: ['Devolve 4', 'Devolve 3', 'Devolve 3.9', 'Erro'], answer: 1, explanation: 'math.floor() arredonda SEMPRE para baixo: floor(3.9)=3.' },
      { q: 'Como definir um parâmetro com valor padrão em Python?', options: ['def f(x = 2)', 'def f(x default 2)', 'def f(x: 2)', 'def f(x | 2)'], answer: 0, explanation: 'Usa-se = no parâmetro: def f(x=2). Se não passares x, usa 2.' },
      { q: 'O que devolve math.sqrt(25)?', options: ['5', '5.0', '625', '2.5'], answer: 1, explanation: 'math.sqrt() devolve sempre float. sqrt(25)=5.0.' },
      { q: 'O que faz import math antes de usar math.pi?', options: ['Nada, pi já está disponível', 'Importa o módulo math para o programa', 'Cria a variável pi=3.14', 'Instala o pacote math'], answer: 1, explanation: 'import math torna disponíveis todas as funções e constantes do módulo math.' },
    ]
  },

  'pandas': {
    icon: '🐼', title: 'Pandas', subtitle: 'DataFrame, Filters & Stats',
    color: 'var(--accent3)',
    studyHTML: () => `
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent3)">📥 Carregar & Explorar / Load & Explore</div>
        <div class="code-block"><span class="kw">import</span> pandas <span class="kw">as</span> pd

df = pd.read_csv("alunos.csv")   <span class="cm"># carregar / load</span>

df.head(3)       <span class="cm"># primeiras 3 linhas / first 3 rows</span>
df.tail(3)       <span class="cm"># últimas 3 linhas / last 3 rows</span>
df.describe()    <span class="cm"># estatísticas gerais / general stats</span>
df.info()        <span class="cm"># tipos de dados / data types</span>
df.shape         <span class="cm"># (nº linhas, nº colunas)</span>

df["nota"]            <span class="cm"># uma coluna → Series</span>
df[["nome", "nota"]]  <span class="cm"># várias colunas → DataFrame</span></div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent5)">🔍 Filtros / Filters</div>
        <div class="code-block"><span class="cm"># Uma condição / One condition</span>
df[df["turma"] == "B"]
df[df["nota"] >= 10]
df[df["valor"] > 500]

<span class="cm"># Múltiplas condições / Multiple conditions</span>
df[(df["turma"] == "B") & (df["nota"] >= 14)]  <span class="cm"># AND</span>
df[(df["turma"] == "A") | (df["turma"] == "B")] <span class="cm"># OR</span>

<span class="cm"># CRÍTICO: usar & e | (não and / or)</span></div>
        <div class="info-box">
          <span class="info-icon">⚠️</span>
          <span>Em Pandas usa-se <code style="color:var(--accent2)">&</code> (AND) e <code style="color:var(--accent2)">|</code> (OR), não <code>and</code>/<code>or</code>. E cada condição deve estar entre parênteses!<br>
          In Pandas use <code style="color:var(--accent2)">&</code> (AND) and <code style="color:var(--accent2)">|</code> (OR), not <code>and</code>/<code>or</code>.</span>
        </div>
      </div>
      <div class="study-section">
        <div class="study-section-title" style="color:var(--accent2)">📊 Estatísticas & Ordenar / Stats & Sort</div>
        <div class="code-block">df["nota"].mean()     <span class="cm"># média / mean</span>
df["nota"].sum()      <span class="cm"># soma / sum</span>
df["nota"].max()      <span class="cm"># máximo / max</span>
df["nota"].min()      <span class="cm"># mínimo / min</span>
df["nota"].count()    <span class="cm"># contagem / count</span>
df["nota"].std()      <span class="cm"># desvio padrão / std dev</span>
df["nota"].median()   <span class="cm"># mediana / median</span>

<span class="cm"># Nova coluna / New column</span>
df["aprovado"] = df["nota"] >= 10   <span class="cm"># True / False</span>

<span class="cm"># Ordenar / Sort</span>
df.sort_values("nota", ascending=False)  <span class="cm"># decrescente / descending</span>
df.sort_values("nota", ascending=True)   <span class="cm"># crescente / ascending</span></div>
      </div>`,

    examples: [
      `import pandas as pd

# Criar DataFrame de exemplo / Create example DataFrame
dados = {
    "nome": ["Ana","Bruno","Carla","Diana","Eduardo"],
    "nota": [16, 9, 14, 18, 11],
    "turma": ["A","B","A","B","A"]
}
df = pd.DataFrame(dados)
print(df)
print(f"\nMédia: {df['nota'].mean():.1f}")`,
      `import pandas as pd

dados = {"nome":["Ana","Bruno","Carla","Diana"],"nota":[16,9,14,18],"turma":["A","B","A","B"]}
df = pd.DataFrame(dados)

# Filtros / Filters
aprovados = df[df["nota"] >= 10]
print("Aprovados:")
print(aprovados[["nome","nota"]])`,
      `import pandas as pd

dados = {"produto":["Portátil","Tablet","Rato","Monitor","Teclado"],
         "valor":[1200,450,25,600,45]}
df = pd.DataFrame(dados)

# Filtrar e ordenar / Filter and sort
caros = df[df["valor"] > 100].sort_values("valor", ascending=False)
print(caros)
print(f"\nTotal: {caros['valor'].sum()}€")`,
    ],
    quiz: [
      { q: 'Como carregar um ficheiro CSV em Pandas?\nHow to load a CSV file in Pandas?', options: ['pd.open("f.csv")', 'pd.read_csv("f.csv")', 'pd.load("f.csv")', 'pd.import("f.csv")'], answer: 1, explanation: 'pd.read_csv() é a função correta para carregar ficheiros CSV.' },
      { q: 'Como filtrar linhas onde a coluna "nota" é >= 10?', options: ['df.filter(nota >= 10)', 'df[nota >= 10]', 'df[df["nota"] >= 10]', 'df.where("nota", 10)'], answer: 2, explanation: 'A sintaxe correta é df[df["coluna"] condição]. O df interior cria uma máscara booleana.' },
      { q: 'Para combinar dois filtros em Pandas, usa-se:', options: ['and e or', '&& e ||', '& e |', 'AND e OR'], answer: 2, explanation: 'Em Pandas usa-se & (AND) e | (OR), nunca and/or. Cada condição deve estar entre ().' },
      { q: 'O que faz df.sort_values("nota", ascending=False)?', options: ['Ordena por nota crescente', 'Ordena por nota decrescente', 'Remove notas', 'Filtra notas'], answer: 1, explanation: 'ascending=False → ordem decrescente (maior primeiro). ascending=True → crescente.' },
      { q: 'Qual é a diferença entre df["nota"] e df[["nome","nota"]]?', options: ['Nenhuma diferença', 'df["nota"] devolve Series; df[["nome","nota"]] devolve DataFrame', 'df[["nome","nota"]] dá erro', 'df["nota"] devolve DataFrame'], answer: 1, explanation: 'Colchetes simples → Series (1 coluna). Colchetes duplos → DataFrame (pode ser 1 ou mais colunas).' },
    ]
  }
};

// ─── STATE ────────────────────────────────────────────
let pyodide = null;
let currentModule = 'excel-formulas';
let currentMode = 'study';
let quizState = { questions: [], current: 0, score: 0, answers: [] };

// ─── PYODIDE INIT ─────────────────────────────────────
async function initPyodide() {
  const bar = document.getElementById('loaderBar');
  const status = document.getElementById('loaderStatus');

  const steps = [
    [20, 'Downloading Pyodide runtime...'],
    [50, 'Loading Python standard library...'],
    [75, 'Initializing Pandas & NumPy...'],
    [90, 'Almost ready / Quase pronto...'],
  ];

  let step = 0;
  const stepInterval = setInterval(() => {
    if (step < steps.length) {
      bar.style.width = steps[step][0] + '%';
      status.textContent = steps[step][1];
      step++;
    }
  }, 800);

  try {
    pyodide = await loadPyodide();
    await pyodide.loadPackage(['pandas', 'numpy']);
    clearInterval(stepInterval);
    bar.style.width = '100%';
    status.textContent = '✅ Ready! / Pronto!';
    await new Promise(r => setTimeout(r, 500));
    showApp();
  } catch (e) {
    clearInterval(stepInterval);
    status.textContent = '❌ Error loading Pyodide: ' + e.message;
  }
}

function showApp() {
  const loader = document.getElementById('loader');
  loader.style.opacity = '0';
  setTimeout(() => {
    loader.style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    loadModule('excel-formulas');
  }, 500);
}

// ─── MODULE LOADING ────────────────────────────────────
function loadModule(moduleKey) {
  currentModule = moduleKey;
  const mod = MODULES[moduleKey];
  if (!mod) return;

  // Update sidebar active
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.module === moduleKey);
  });

  // Update header
  document.getElementById('moduleIcon').textContent = mod.icon;
  document.getElementById('moduleTitle').textContent = mod.title;
  document.getElementById('moduleSubtitle').textContent = mod.subtitle;

  // Load study content
  document.getElementById('study-content').innerHTML = mod.studyHTML();

  // Reset quiz
  resetQuiz();

  // Switch to study mode
  switchMode('study');
}

// ─── MODE SWITCHING ────────────────────────────────────
function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.mode-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.mode === mode);
  });
  document.querySelectorAll('.panel').forEach(p => {
    p.classList.remove('active');
  });
  document.getElementById('panel-' + mode).classList.add('active');
}

// ─── PLAYGROUND ───────────────────────────────────────
async function runCode() {
  if (!pyodide) return;
  const code = document.getElementById('codeEditor').value;
  const output = document.getElementById('outputArea');

  output.innerHTML = '<span style="color:var(--text3)">Running...</span>';

  try {
    // Capture stdout
    await pyodide.runPythonAsync(`
import sys, io
_buf = io.StringIO()
sys.stdout = _buf
`);
    await pyodide.runPythonAsync(code);
    const result = await pyodide.runPythonAsync(`
sys.stdout = sys.__stdout__
_buf.getvalue()
`);
    output.innerHTML = '';
    output.textContent = result || '(no output / sem output)';
    output.style.color = 'var(--accent3)';
  } catch (err) {
    await pyodide.runPythonAsync(`import sys; sys.stdout = sys.__stdout__`).catch(() => {});
    output.classList.add('output-error');
    output.textContent = '❌ ' + err.message;
    output.style.color = 'var(--accent1)';
    output.classList.add('shake');
    setTimeout(() => output.classList.remove('shake'), 400);
  }
}

function clearEditor() {
  document.getElementById('codeEditor').value = '';
  document.getElementById('outputArea').innerHTML = '<span class="output-placeholder">Output will appear here / O resultado aparece aqui</span>';
  document.getElementById('outputArea').style.color = '';
}

function loadExample() {
  const mod = MODULES[currentModule];
  if (!mod || !mod.examples || mod.examples.length === 0) {
    document.getElementById('codeEditor').value = `print("Hello from ${mod?.title || 'Python'}!")`;
    return;
  }
  const examples = mod.examples;
  const current = document.getElementById('codeEditor').value;
  // Cycle through examples
  const idx = examples.findIndex(e => e.trim() === current.trim());
  const next = (idx + 1) % examples.length;
  document.getElementById('codeEditor').value = examples[next];
}

function copyOutput() {
  const text = document.getElementById('outputArea').textContent;
  navigator.clipboard.writeText(text).catch(() => {});
  const btn = document.getElementById('btnCopyOutput');
  btn.textContent = '✅ Copied!';
  setTimeout(() => btn.textContent = '📋 Copy', 1500);
}

// ─── QUIZ ─────────────────────────────────────────────
function resetQuiz() {
  const mod = MODULES[currentModule];
  quizState = { questions: [], current: 0, score: 0, answers: [] };

  if (mod && mod.quiz) {
    // Shuffle
    quizState.questions = [...mod.quiz].sort(() => Math.random() - 0.5);
    document.getElementById('quizMeta').innerHTML =
      `<span>📝 ${quizState.questions.length} questões / questions</span>`;
  }

  document.getElementById('quizStart').style.display = 'block';
  document.getElementById('quizActive').style.display = 'none';
  document.getElementById('quizResults').style.display = 'none';
}

function startQuiz() {
  quizState.current = 0;
  quizState.score = 0;
  quizState.answers = [];
  document.getElementById('quizStart').style.display = 'none';
  document.getElementById('quizActive').style.display = 'block';
  document.getElementById('quizResults').style.display = 'none';
  showQuestion();
}

function showQuestion() {
  const q = quizState.questions[quizState.current];
  const total = quizState.questions.length;

  // Progress
  const pct = (quizState.current / total) * 100;
  document.getElementById('quizProgressFill').style.width = pct + '%';
  document.getElementById('quizProgressText').textContent = `${quizState.current + 1} / ${total}`;
  document.getElementById('quizScoreLive').textContent = `⭐ ${quizState.score}`;

  // Question
  document.getElementById('questionText').textContent = q.q;

  // Code snippet
  const codeEl = document.getElementById('questionCode');
  if (q.code) {
    codeEl.textContent = q.code;
    codeEl.style.display = 'block';
  } else {
    codeEl.style.display = 'none';
  }

  // Options
  const grid = document.getElementById('optionsGrid');
  grid.innerHTML = q.options.map((opt, i) => `
    <button class="option-btn" onclick="selectAnswer(${i})">${opt}</button>
  `).join('');

  // Hide feedback and next
  document.getElementById('questionFeedback').style.display = 'none';
  document.getElementById('btnNext').style.display = 'none';

  // Animate
  document.getElementById('questionCard').style.animation = 'none';
  setTimeout(() => {
    document.getElementById('questionCard').style.animation = 'fadeInUp 0.3s ease';
  }, 10);
}

function selectAnswer(idx) {
  const q = quizState.questions[quizState.current];
  const correct = q.answer;
  const buttons = document.querySelectorAll('.option-btn');

  // Disable all
  buttons.forEach(b => b.disabled = true);

  // Mark
  buttons[correct].classList.add('correct');
  if (idx !== correct) {
    buttons[idx].classList.add('wrong');
  }

  const isCorrect = idx === correct;
  if (isCorrect) quizState.score++;
  quizState.answers.push(isCorrect);

  // Feedback
  const feedback = document.getElementById('questionFeedback');
  feedback.className = 'question-feedback ' + (isCorrect ? 'feedback-correct' : 'feedback-wrong');
  feedback.innerHTML = isCorrect
    ? `✅ <strong>Correto! / Correct!</strong> ${q.explanation}`
    : `❌ <strong>Incorreto. / Wrong.</strong> ${q.explanation}`;
  feedback.style.display = 'block';

  document.getElementById('quizScoreLive').textContent = `⭐ ${quizState.score}`;

  // Show next
  const btnNext = document.getElementById('btnNext');
  const isLast = quizState.current === quizState.questions.length - 1;
  btnNext.textContent = isLast ? '🏁 Resultados / Results' : 'Próxima / Next →';
  btnNext.style.display = 'inline-block';
}

function nextQuestion() {
  quizState.current++;
  if (quizState.current >= quizState.questions.length) {
    showResults();
  } else {
    showQuestion();
  }
}

function showResults() {
  document.getElementById('quizActive').style.display = 'none';
  document.getElementById('quizResults').style.display = 'block';

  const score = quizState.score;
  const total = quizState.questions.length;
  const pct = Math.round((score / total) * 100);

  let icon, title, color;
  if (pct >= 80) { icon = '🏆'; title = 'Excelente! / Excellent!'; color = 'var(--accent3)'; }
  else if (pct >= 60) { icon = '😊'; title = 'Bom trabalho! / Good job!'; color = 'var(--accent2)'; }
  else { icon = '💪'; title = 'Continua a tentar! / Keep trying!'; color = 'var(--accent1)'; }

  document.getElementById('resultsIcon').textContent = icon;
  document.getElementById('resultsTitle').textContent = title;
  document.getElementById('resultsTitle').style.color = color;
  document.getElementById('resultsScore').textContent = `${score}/${total} (${pct}%)`;
  document.getElementById('resultsScore').style.color = color;

  const correct = quizState.answers.filter(Boolean).length;
  const wrong = total - correct;
  document.getElementById('resultsBreakdown').innerHTML =
    `<span>✅ ${correct} corretas</span><span>❌ ${wrong} erradas</span>`;
}

// ─── EVENT LISTENERS ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Sidebar nav
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => loadModule(btn.dataset.module));
  });

  // Mode tabs
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  // Playground buttons
  document.getElementById('btnRun').addEventListener('click', runCode);
  document.getElementById('btnClear').addEventListener('click', clearEditor);
  document.getElementById('btnExample').addEventListener('click', loadExample);
  document.getElementById('btnCopyOutput').addEventListener('click', copyOutput);

  // Keyboard shortcut: Ctrl+Enter to run
  document.getElementById('codeEditor').addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
    }
  });

  // Quiz buttons
  document.getElementById('btnStartQuiz').addEventListener('click', startQuiz);
  document.getElementById('btnNext').addEventListener('click', nextQuestion);
  document.getElementById('btnRetry').addEventListener('click', () => {
    resetQuiz();
    startQuiz();
  });

  // Init Pyodide
  initPyodide();
});