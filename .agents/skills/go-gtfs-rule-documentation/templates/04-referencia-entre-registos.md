---
title: "<rule_id>"
description: "Referência de [origem] a [destino] - Verifica se cada [identificador] fornecido em [origem] existe em [destino]."
---

<!-- Regra de referência para esta estrutura: trips_route_id_foreign_key_exists, trips_service_id_foreign_key_exists. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiros | `origem.txt`, `destino.txt` |
| Origem | `origem.txt` → `campo_origem` |
| Destino(s) | `destino.txt` → `campo_destino` |
| Tipo de dado | [Tipo do campo de origem e de cada campo de destino.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Indicar quais os valores de origem avaliados, como os IDs são comparados e que linha recebe o problema. Distinguir a ausência do ficheiro ou da coluna de origem da ausência de um destino. Explicar como são tratados os valores em branco.]

## Como se relacionam

[Mostrar que `origem.txt → campo_origem` referencia `destino.txt → campo_destino`. Quando houver vários destinos, dizer em quais tem de existir uma correspondência.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Valor na origem | Valores no destino | Resultado |
| --- | --- | --- |
| `[ID existente]` | `[ID existente]` | [Caso que passa.] |
| `[ID desconhecido]` | `[outro ID]` | [Caso que gera um problema na origem.] |
| `[ID fornecido]` | [Destino ausente ou outro caso limite.] | [Resultado.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Referência desconhecida] | [Corrigir o ID na origem ou acrescentar o registo válido ao destino aplicável.] |
