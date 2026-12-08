---
title: "<rule_id>"
description: "Validade de [campo] - Verifica se os valores de [campo] em [ficheiro] cumprem [critério de validade]."
---

<!-- Regra de referência para esta estrutura: agency_email_valid, routes_route_type_valid. Guardar a página preenchida como rule_id.mdx. -->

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
[Indicar o formato, intervalo, códigos ou valor esperado. Explicar como a regra trata valores em branco e diferenças de representação, como espaços exteriores ou zeros iniciais. Quando se aplicar, distinguir os valores aceites pela implementação das restrições do perfil.]

[Indicar em que configuração a verificação é executada e que linha e campo aparecem no relatório. Referenciar a regra de preenchimento, se existir.]

## Exemplos

[Indicar a configuração assumida e os pré-requisitos que afetam os resultados.]

| Valor | Configuração | Resultado |
| --- | --- | --- |
| `[valor aceite]` | [Configuração assumida.] | [Caso que passa.] |
| `[valor inválido]` | [Configuração assumida.] | [Caso que gera um problema.] |
| `[valor no limite]` | [Configuração aplicável.] | [Resultado com normalização, valor em branco ou restrição configurada, conforme a regra.] |

## Como corrigir

| Problema | O que fazer |
| --- | --- |
| [Valor inválido ou não permitido] | [Indicar o formato, código ou valor a usar e em que campo.] |
