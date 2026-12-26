# Observabilidade Basis | Painel demonstrativo

[Veja o painel demonstrativo online](https://pages.toqi.life/p/btkovpernwqohv5rztws6xzwbm)

Painel didático para portfólio inspirado em rotinas de monitoramento de ambientes SAP Basis e infraestrutura. Mostra uma paisagem fictícia, com indicadores de capacidade, alertas e jobs em lote.

> **Importante:** todos os ambientes, nomes, valores, horários, jobs e eventos são fictícios. Este projeto **não se conecta ao SAP ou a qualquer infraestrutura real**, não realiza coleta nem monitoramento ao vivo e não contém dados de empregadores ou clientes. É uma demonstração de interface, não uma ferramenta de produção.

## Visão geral

- Três ambientes de exemplo: produção, qualidade e desenvolvimento.
- Filtro por ambiente e visão consolidada.
- Indicadores fictícios de CPU, memória e disco; a visão consolidada mostra a **média aritmética simples** dos ambientes selecionados.
- Alertas de capacidade gerados a partir dos valores da amostra: atenção a partir de 75% e crítico a partir de 90%. Esses limites são apenas ilustrativos, não recomendações operacionais.
- Tabela ilustrativa de jobs em lote.
- Atualização manual e automática da simulação: alterna entre amostras fixas e avança um relógio fictício em cinco minutos por atualização. Na opção automática, isso ocorre a cada 15 segundos.
- Interface responsiva, com navegação por teclado e rótulos textuais de status.

## Executar

1. Baixe o projeto ou clone o repositório.
2. Abra o arquivo `index.html` em um navegador com JavaScript ativado.
3. Use o filtro e os controles para explorar a simulação.

Não há dependências externas, cadastro, servidor, credenciais nem instalação de pacotes. O projeto funciona sem acesso à internet.

## Testes opcionais

Com o Node.js instalado, execute `node teste.js` na pasta do projeto. Os testes verificam renderização, filtros, valores, alertas, jobs e atualização simulada. O Node.js não é necessário para usar o painel.

## Organização

```text
index.html   Estrutura e conteúdo da página
styles.css   Importa os arquivos de estilo
estilos-*.css  Estilos e responsividade
app.js       Dados de exemplo, filtros e simulação
teste.js     Testes automatizados opcionais
README.md    Documentação do projeto
```

## Limitações

Esta é uma interface estática que usa amostras previamente definidas. Os indicadores não são medidos de sistemas SAP, hosts ou serviços; status de jobs são fictícios e não mudam com a simulação. As capacidades exibidas são exemplos por ambiente, e a média das porcentagens não representa necessariamente o uso agregado real. Não há persistência, histórico real, autenticação ou disparo de notificações.

Para utilização em produção, seria necessário desenvolver e validar separadamente coleta, permissões, segurança, tratamento de dados, atualização, disponibilidade e critérios de alerta adequados ao ambiente.

## Tecnologias

HTML, CSS e JavaScript puro.

## Sobre o projeto

Projeto de estudo para portfólio, inspirado em atividades de acompanhamento de ambientes SAP Basis e infraestrutura. Desenvolvido com apoio de inteligência artificial. O projeto não representa uma integração SAP implementada nem comprova experiência profissional em desenvolvimento de software.
