# Aurora

Site de uma empresa fictícia de tecnologia espacial, com fotografia em grande escala, animação orbital em 3D e efeitos ligados à rolagem.

**[🚀 Acessar o site](https://itallovero.github.io/codex-site/)**

_Endereço previsto. A ativação do GitHub Pages está pendente._

![Captura real da página inicial da Aurora em desktop, com a Terra e uma aurora verde vistas da órbita.](docs/captura-aurora.webp)

## A empresa

A Aurora é uma empresa fictícia que desenvolve sistemas orbitais, robótica autônoma e inteligência artificial embarcada. O site apresenta três conceitos de produto em uma única página.

| Produto | Proposta |
| --- | --- |
| **Aurora Orbit** | Plataforma modular para comunicação, observação da Terra e pesquisa em órbita. |
| **Aurora Rover** | Veículo autônomo para mapear terrenos lunares e coletar amostras. |
| **Aurora Core** | Plataforma de IA embarcada para robôs e sistemas orbitais. |

## Experiência

- Abertura em tela ampla com aurora boreal, paralaxe e indicador de progresso na rolagem.
- Globo terrestre em 3D, calculado e desenhado em tempo real, com rotação e órbitas que respondem à rolagem.
- Menu móvel, navegação por âncoras, cartões de produto com inclinação no ponteiro e detalhes em janelas modais.
- Seção de tecnologias com painéis expansíveis e suporte à preferência de movimento reduzido.
- Botão de contato que abre o aplicativo de e-mail com o endereço fictício `contato@aurora.example`.

## Tecnologias e execução local

O site usa **HTML**, **CSS**, **JavaScript** e **Canvas 2D**, com projeção de coordenadas 3D. As imagens WebP, a fonte e os scripts ficam no próprio projeto. A página funciona sem instalar dependências ou rodar um build.

Abra `index.html` no navegador. Para executar via HTTP, clone o repositório e use o servidor da biblioteca padrão do Python.

```sh
git clone https://github.com/itallovero/codex-site.git
cd codex-site
python3 -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000).

## GitHub Pages

A publicação usa os arquivos estáticos da raiz do branch `main`. Os caminhos relativos de imagens, estilos e scripts funcionam no subdiretório `/codex-site/`. O arquivo `.nojekyll` permite servir os arquivos diretamente.

1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha **main** e **/ (root)**. Clique em **Save**.
4. Após o deploy, confirme a URL em **Settings → Pages** e registre-a também em **About → Website**.

A integração autorizada a enviar código retornou HTTP 403 ao configurar o Pages e editar o campo Website. Essas duas configurações exigem acesso de administração no GitHub.

## Registro do experimento

A Aurora e seus produtos são fictícios. O projeto é uma demonstração criada em um experimento de IA com o **Codex**, da **OpenAI**, baseado no modelo **GPT-6**.

- [Prompt original de criação](docs/PROMPT_ORIGINAL.md)
- [Commit da versão original](https://github.com/itallovero/codex-site/commit/86ab70b)

A preparação para hospedagem acrescentou `.nojekyll`, `.gitignore` e a documentação. A versão original já utilizava caminhos relativos.

## Créditos

- Imagens da Terra, dos produtos e do horizonte geradas para o projeto com o ImageGen, da OpenAI.
- Fonte DM Sans distribuída sob a [SIL Open Font License](assets/OFL-DM-Sans.txt).
- Contornos dos continentes derivados da base de domínio público [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).
