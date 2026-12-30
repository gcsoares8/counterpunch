# 🥊 Counterpunch

**Clonaram sua CFO. E agora?** · **[Jogue agora](https://gcsoares8.github.io/counterpunch/)** · [Read in English](README.md)

![Counterpunch: uma luva azul, o seu programa, encontra uma luva vermelha, o golpe](docs/images/cover.pt-BR.png)

O Counterpunch é um **simulador jogável de fraude com IA**. Você lidera a segurança de uma empresa fictícia, com 90 dias e orçamento curto. Depois enfrenta um golpe por e-mail, voz clonada e vídeo falso.

**O que ele tem**

- Decisões de contratação e cinco controles, como callback verificado e dupla aprovação
- A mesma campanha contra duas empresas: uma com programa de segurança e outra sem
- Relatório de uma página para a diretoria, com perda financeira, tempo de detecção e atrito para o negócio
- Português, inglês e espanhol, direto no navegador, em cerca de 5 minutos

**Para quem:** CISOs e líderes de segurança, times de fraude, risco e compliance, áreas financeiras e responsáveis por conscientização.

**O valor:** transforma um risco abstrato em uma conversa concreta sobre prioridades, custo e processo. Mesmo quando alguém é enganado, um bom processo pode impedir o pagamento.

> A empresa, as pessoas e as probabilidades são fictícias, criadas para a simulação. Não são estatísticas de fraudes reais. Veja [o modelo](docs/MODEL.md) (em inglês).

## Como se joga

1. **Monte.** Contrate até duas pessoas e lance até cinco controles: callback verificado, dupla aprovação, espera de 48 horas, simulações multicanal e auditoria de exposição de executivos. A ordem importa, porque um controle lançado cedo tem tempo de virar hábito.
2. **Leve o golpe.** Seis rounds da mesma fraude, lado a lado: uma empresa sem programa e a sua. No caminho, você pode ter que responder por uma exceção às regras e por um lote de pagamentos prestes a fechar.
3. **Preste contas.** Um relatório de uma página com dinheiro perdido, tempo até perceber, atrito para o negócio, as chances em 4.000 campanhas simuladas, quanto valeu cada escolha e o que fazer a seguir.

![Relatório para a diretoria, comparando os resultados com e sem o programa](docs/images/report.pt-BR.png)

![Um round da campanha: a CFO clonada liga, com o resultado com e sem programa](docs/images/round.pt-BR.png)

## O que ele defende

- **Pessoas serão enganadas, então o processo precisa segurar.** Convencer o funcionário fortalece o ataque, mas só os dois últimos rounds movimentam dinheiro.
- **Um dia de sorte não prova nada.** O relatório mostra a campanha que você jogou e as chances por trás dela.
- **Segurança tem preço.** O atrito conta. Congelar tudo funciona, e o negócio sente.
- **Uma exceção é uma decisão.** Pular uma regra "só desta vez" enfraquece todos os controles de processo no dia em que eles mais importam.

## Como rodar

O jeito mais rápido é [jogar no navegador](https://gcsoares8.github.io/counterpunch/). Para rodar no seu computador:

Você precisa do [Node.js](https://nodejs.org) 22 ou mais novo. O jogo não tem outras dependências.

```
git clone https://github.com/gcsoares8/counterpunch.git
cd counterpunch
```

**Windows:** dê dois cliques em `play.cmd`. Ele liga o jogo e abre o navegador. Para parar, feche a janela dele.

**Qualquer sistema:** rode o comando abaixo e abra `http://127.0.0.1:8790`.

```
node scripts/serve.mjs
```

O endereço só funciona no seu computador e enquanto o servidor estiver ligado. Os testes rodam com `npm test`. Os detalhes do código estão no [README em inglês](README.md#how-it-is-built).

## Feito com

JavaScript puro, sem dependências para jogar, desenvolvido com o [Claude Code](https://claude.com/claude-code).

## Relacionado

O [Sparring](https://github.com/gcsoares8/llm-sparring) ataca o modelo. O Counterpunch testa as pessoas e o processo em volta dele.

## Licença

[MIT](LICENSE). A fonte Barlow usa a [SIL Open Font License](src/fonts/OFL.txt).
