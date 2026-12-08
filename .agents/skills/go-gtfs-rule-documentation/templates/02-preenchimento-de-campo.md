---
title: "<rule_id>"
description: "Preenchimento de [campo] - Verifica se a coluna [campo] existe e está preenchida em [ficheiro] quando a regra o exige."
---

<!-- Regra de referência para esta estrutura: agency_email_exists, agency_name_exists. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro | `ficheiro.txt` |
| Campo | `campo` |
| Tipo de dado | [Tipo definido na referência.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Indicar quando a regra exige o preenchimento. Explicar o tratamento de valores vazios ou que contêm apenas espaços.]

| Estado dos dados | Resultado quando o preenchimento é exigido |
|---|---|
| Ficheiro ausente | [Resultado e regra que verifica a presença do ficheiro.] |
| Coluna ausente | [Resultado e localização do problema.] |
| Coluna presente, com valor em branco | [Resultado e localização das linhas afetadas.] |
| Coluna presente, com os valores exigidos preenchidos | [Resultado.] |

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Configuração | Estado do campo | Resultado |
| --- | --- | --- |
| `[severity]` | [Valor preenchido.] | [Caso que passa.] |
| `[severity]` | Coluna ausente | [Caso que gera um problema.] |
| `[severity]` | [Valor vazio ou só com espaços.] | [Resultado.] |
| `[severity]` | [Estado do campo num caso em que a exigência muda.] | [Resultado. Se o comportamento for igual em todas as configurações ativas, usar outro caso limite.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Coluna em falta] | [Indicar a coluna a acrescentar ao cabeçalho e quando a preencher.] |
| [Valor em branco] | [Indicar como preencher as linhas reportadas.] |
