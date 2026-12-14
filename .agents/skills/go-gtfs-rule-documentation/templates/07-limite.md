---
title: "<rule_id>"
description: "Limite de [medição] - Verifica se [medição] respeita o limite de [âmbito]."
---

<!-- Regra de referência para esta estrutura: agencies_max_entries, trips_trip_id_max_length, stop_too_far_from_shape. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro(s) | `ficheiro.txt` |
| Medição | [O que é medido e em que unidade.] |
| Limite | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando a regra medir campos, acrescentar as linhas `Campos` e `Tipo de dado` a seguir a `Ficheiro(s)`. Para um limite fixo, substituir a ligação ao modificador pelo limite e pela unidade. -->
<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Explicar como se obtém a medição e se o limite é mínimo ou máximo. Indicar se o valor igual ao limite passa, os casos em que os dados são ignorados e onde o problema aparece. Quando houver configuração obrigatória, explicar o que ocorre quando falta ou é inválida.]

## Como se relacionam

[Quando a medição depender de vários ficheiros, indicar as chaves que ligam os registos e o percurso entre eles. Omitir esta secção quando a medição usar apenas o valor ou registo indicado.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Medição | Limite | Resultado |
| --- | --- | --- |
| [Valor dentro do limite.] | [Valor e unidade.] | [Caso que passa.] |
| [Valor igual ao limite.] | [Valor e unidade.] | [Resultado no limite.] |
| [Valor fora do limite.] | [Valor e unidade.] | [Caso que gera um problema.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Valor abaixo do mínimo ou acima do máximo] | [Corrigir os dados que afetam a medição. Se o limite vier de um perfil, indicar quando rever a configuração.] |
