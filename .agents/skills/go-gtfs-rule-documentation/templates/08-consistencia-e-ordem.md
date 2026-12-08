---
title: "<rule_id>"
description: "Consistência e ordem de [valores ou sequência] - Verifica se [valores ou sequência] cumprem [condição] dentro de cada [grupo]."
---

<!-- Regra de referência para esta estrutura: pattern_same_shape_id, stop_times_increasing_arrival_time. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro(s) | `ficheiro.txt` |
| Campos | [Campos comparados e campos que identificam ou ordenam o grupo.] |
| Tipo de dado | [Tipo de cada campo relevante.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Definir a condição que cada grupo deve cumprir. Indicar os registos excluídos da comparação e quais as linhas reportadas quando o grupo viola a condição.]

## Como se relacionam

[Nomear as chaves de agrupamento. Se houver uma sequência, indicar o campo que determina a ordem, como são tratados empates e se a ordem das linhas no CSV é relevante. Se o grupo usar vários ficheiros, indicar as chaves de ligação.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Grupo | Registos avaliados | Resultado |
| --- | --- | --- |
| `[chave do grupo]` | [Valores ou sequência coerente.] | [Caso que passa.] |
| `[chave do grupo]` | [Valores em conflito ou sequência inválida.] | [Caso que gera um problema.] |
| `[chave do grupo]` | [Registo ignorado, empate ou outro caso limite.] | [Resultado.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Conflito ou quebra da sequência] | [Indicar como corrigir os valores ou a sequência nas linhas reportadas.] |
