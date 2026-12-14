# VUC — metas e scorecard

**Horizonte:** primeiros 12 meses após aprovação do plano da unidade.  
**Natureza:** metas propostas, não resultados já alcançados. A linha de base será registrada no primeiro ciclo mensal; metas quantitativas adicionais dependem dessa medição.

## Objetivos

- [ ] Classificar cada gate como PASS, FAIL ou UNVERIFIED com regra explícita.
- [ ] Vincular evidências críticas a origem, timestamp, hash e ferramenta/versão quando aplicável.
- [ ] Detectar mocks, dados sintéticos e resultados não reproduzíveis apresentados indevidamente como evidência real.
- [ ] Garantir que produtor da entrega não seja seu único validador.

## Indicadores

- Gates com evidência rastreável — baseline a medir; meta numérica definida após primeira medição.
- Falsos PASS encontrados em auditoria — baseline a medir; meta numérica definida após primeira medição.
- Tempo de verificação — baseline a medir; meta numérica definida após primeira medição.
- Cobertura de contratos/conformance — baseline a medir; meta numérica definida após primeira medição.

## Regras de reporte

- Atualização mensal com valor, unidade, período, fonte e responsável por cada KPI.
- KPI sem fonte ou medição: **UNVERIFIED**; não estimar como realizado.
- Desvio relevante deve incluir causa, impacto, plano de correção e owner.
- Revisão trimestral de metas com MEX Group; alteração de meta deve manter histórico.
- Metas de CAPEX, receita, eficiência, disponibilidade ou desempenho físico exigem cotações, contratos, instrumentação ou ensaios adequados.

## Gates de maturidade

- **G0 — Definição:** charter, escopo, riscos e baseline aprovados.
- **G1 — Protótipo:** entregável funcional e testes reproduzíveis.
- **G2 — Validação:** revisão independente e evidência VUC.
- **G3 — Operação:** segurança, suporte, custos e responsáveis aprovados.
- **G4 — Escala:** decisão humana de investimento e plano de capacidade.

Não avançar gate por decurso de prazo. Evidência insuficiente mantém o estado **UNVERIFIED**.
