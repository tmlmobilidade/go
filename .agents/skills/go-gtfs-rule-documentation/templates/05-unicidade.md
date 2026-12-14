---
title: "<rule_id>"
description: "Unicidade de [campo ou chave] - Verifica se [campo ou chave] é único em [âmbito]."
---

<!-- Regra de referência para esta estrutura: trips_trip_id_unique, calendar_dates_date_unique_per_service_id. Guardar a página preenchida como rule_id.mdx. -->

## Propriedades da regra

| Propriedade | Valor |
| --- | --- |
| Rule ID | `rule_id` |
| Ficheiro | `ficheiro.txt` |
| Campos | `campo` [e campos de agrupamento, se aplicável.] |
| Tipo de dado | [Tipo de cada campo.] |
| Âmbito da unicidade | [Ficheiro inteiro ou grupo definido por campos.] |
| Severidade configurada | Valor configurado em `severity`. |

<!-- Quando aplicável, acrescentar a linha: | Dependências | Regras configuradas em `depends_on`. | -->
<!-- Quando aplicável, acrescentar a linha: | Modificador | Valor configurado em [`modifiers`](/reference/gtfs/validation-rules#modificadores). | -->
<!-- Incluir a ligação à definição aplicável no GTFS Schedule ou na extensão TML. -->

## Como funciona

<!-- Explicar aqui como os valores configurados afetam o resultado. Para modificadores, indicar o tipo, o parâmetro (`value` ou `values`) e o comportamento quando omitido. -->
[Definir quando dois valores ou duas combinações contam como iguais. Indicar se os valores em branco são avaliados e quais as linhas incluídas em cada problema.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Âmbito | Valores nas linhas | Resultado |
| --- | --- | --- |
| [Ficheiro ou grupo.] | `[A]`, `[B]` | [Caso que passa.] |
| [Mesmo ficheiro ou grupo.] | `[A]`, `[A]` | [Caso que gera um problema. Indicar as linhas reportadas.] |
| [Âmbito aplicável.] | [Valor em branco ou repetição entre grupos.] | [Resultado.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Valor ou chave repetida] | [Corrigir identificadores ou regularizar os registos duplicados no âmbito indicado.] |
