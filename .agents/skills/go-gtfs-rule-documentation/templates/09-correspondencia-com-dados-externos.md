---
title: "<rule_id>"
description: "Correspondência de [campo] com [fonte de referência] - Verifica se [campo] corresponde a [valor ou registo] em [fonte de referência]."
---

<!-- Regra de referência para esta estrutura: stops_name_matches_database. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro | `ficheiro.txt` |
| Campo | `campo` |
| Tipo de dado | [Tipo definido na referência.] |
| Estado | [Implementada ou por implementar.] |
| Fonte de referência | [Nome da fonte fixa, se implementada. Para uma fonte escolhida por configuração, usar «Fonte configurada» e indicar a chave aplicável.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Se o código for um placeholder que devolve sempre sucesso, escrever: «A regra está por implementar e termina com sucesso sem comparar os dados.» Nesse caso, terminar a página nesta secção.]

[Para uma regra implementada, descrever a comparação, a normalização, os resultados quando o registo está ausente ou é ambíguo e a localização de cada problema. Indicar também como é tratada a indisponibilidade da fonte.]

## Como se relacionam

[Indicar a chave usada para encontrar o registo na fonte de referência e que propriedade dessa fonte é comparada com o campo GTFS.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Valor no GTFS | Valor de referência | Resultado |
| --- | --- | --- |
| `[valor GTFS]` | `[valor correspondente]` | [Caso que passa.] |
| `[valor GTFS]` | `[valor divergente]` | [Caso que gera um problema.] |
| `[valor GTFS]` | [Registo ausente ou outro caso limite.] | [Resultado.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Divergência confirmada] | [Indicar que dado corrigir e como confirmar qual é o valor correto.] |
