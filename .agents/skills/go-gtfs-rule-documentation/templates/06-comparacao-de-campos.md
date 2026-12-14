---
title: "<rule_id>"
description: "Comparação de [campos] - Verifica se [campo A] e [campo B] cumprem [condição de comparação]."
---

<!-- Regra de referência para esta estrutura: calendar_start_date_before_end_date, stop_times_arrival_time_before_departure_time. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro(s) | `ficheiro.txt` |
| Campos | `campo_a`, `campo_b` |
| Tipo de dado | [Tipo de cada campo.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Escrever a condição exata. Por exemplo, `start_date ≤ end_date`. Explicar como são escolhidos os valores a comparar, se a igualdade é aceite, o que acontece com valores ausentes ou inválidos e onde aparece o problema.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Valores comparados | Resultado |
| --- | --- |
| `[campo_a = valor]`, `[campo_b = valor]` | [Caso que passa.] |
| `[campo_a = valor]`, `[campo_b = valor]` | [Caso que gera um problema.] |
| [Valores iguais ou um valor inválido.] | [Resultado no caso limite.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Condição incumprida] | [Corrigir o campo indicado usando a relação esperada entre os valores.] |
