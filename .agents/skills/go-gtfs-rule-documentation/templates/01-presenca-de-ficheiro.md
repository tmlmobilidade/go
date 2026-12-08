---
title: "<rule_id>"
description: "Presença de [ficheiro] - Verifica se [ficheiro] está presente ou ausente conforme a configuração da regra."
---

<!-- Regra de referência para esta estrutura: agency_file_exists. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro | `ficheiro.txt` |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Indicar quando a configuração exige a presença ou a ausência do ficheiro. Explicar o efeito de `ignore` sobre o relatório e sobre as regras que dependem desta verificação.]

| Configuração | Ficheiro presente | Ficheiro ausente |
|---|---|---|
| `[severidade que exige a presença]` | [Resultado] | [Resultado] |
| `forbidden` | [Resultado] | [Resultado] |
| `ignore` | [Resultado e efeito nas dependências] | [Resultado e efeito nas dependências] |

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Configuração | Ficheiro presente? | Resultado |
| --- | --- | --- |
| `[severity]` | Sim | [Caso que passa.] |
| `[severity]` | Não | [Caso que gera um problema.] |
| `ignore` | Não | [Efeito no relatório e nas regras dependentes.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Ficheiro em falta] | [Indicar o ficheiro a incluir e o conteúdo esperado.] |
| [Ficheiro proibido presente] | [Indicar quando retirar o ficheiro ou rever a configuração.] |
