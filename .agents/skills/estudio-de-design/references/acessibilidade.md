# Acessibilidade de interfaces e marcas

Usar WCAG 2.2 AA como objetivo técnico para web e protótipos interativos. Em apps nativas, aplicar os princípios com métricas e APIs próprias da plataforma. Para uma questão de conformidade legal, verificar o âmbito do produto ou serviço, a jurisdição e as normas aplicáveis. Em Portugal, consultar a Diretiva (UE) 2019/882 e o Decreto-Lei n.º 82/2022 quando relevantes. Registar a avaliação legal separadamente dos testes WCAG.

| Área | Aplicação e teste |
|---|---|
| Toque | 2.5.8 AA prevê alvos de 24 × 24 CSS px ou uma exceção aplicável, incluindo a de espaçamento. Em interfaces de toque web, preferir 44 × 44 CSS px quando viável, referência do critério 2.5.5 AAA com as respetivas exceções. Medir a área interativa real, incluindo padding. Usar testes com uma mão para avaliar alcance e erros de toque. |
| Contraste | Medir os pares reais em cada tema e estado. 1.4.3 exige 4,5:1 para texto normal e 3:1 para texto grande, com as exceções do critério. 1.4.11 exige 3:1 para informação visual necessária em controlos, estados e gráficos aplicáveis. Logótipos têm exceção de contraste textual, mas testar a sua legibilidade e avaliar o indicador do controlo quando a marca for interativa. |
| Cor e erros | Aplicar 1.4.1 e 3.3.1. Combinar cor com texto ou sinais com significado. Associar a mensagem ao campo e comunicar erros dinamicamente quando apropriado. |
| Formulários | Aplicar 3.3.2 e 1.3.1. Usar rótulo visível e associado, por omissão fixo acima do campo. Se flutuante, mantê-lo legível durante o preenchimento. Usar placeholder apenas como complemento. Confirmar nome, papel e valor dos controlos, incluindo 4.1.2 quando aplicável. |
| Teclado e foco | Testar teclado, ordem lógica, indicador visível e foco não ocultado, incluindo 2.1.1, 2.4.3, 2.4.7 e 2.4.11. Confirmar entrada e retorno de foco em diálogos. |
| Leitor de ecrã | Verificar estrutura, ordem de leitura e anúncios de estado. Aplicar 1.3.2 e 4.1.3 onde relevante. Testar os fluxos reais com VoiceOver ou TalkBack quando houver acesso. |
| Adaptação | Testar zoom, texto ampliado, reflow e preferências de movimento. Avaliar 1.4.4 e 1.4.10 na web quando aplicáveis. Dar feedback imediato e oferecer movimento reduzido nas interações animadas. |

Combinar testes automáticos com verificação manual. Distinguir validação visual, validação no código e teste executado no produto. Registar âmbito, dispositivo, estado e evidência. Classificar cada item como aprovado, falhou, pendente ou não aplicável. Uma imagem estática permite avaliar geometria e contraste observáveis, deixando semântica, teclado e anúncios para o protótipo executável.

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Diretiva (UE) 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj)
- [Decreto-Lei n.º 82/2022](https://diariodarepublica.pt/dr/detalhe/decreto-lei/82-2022-204148229)
