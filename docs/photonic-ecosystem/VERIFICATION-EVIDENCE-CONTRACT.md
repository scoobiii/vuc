# VUC — contrato de verificação e evidência para ecossistema fotônico

**Revisão:** 1.0 · **Estado:** especificação documental; não afirma que todos os verificadores estejam implementados.  
**Princípio:** Proof over prose. VUC verifica claims delimitados; não certifica automaticamente computador físico, PIC, foundry ou TOP500.

## 1. Escopo

O contrato cobre computador heterogêneo portátil, PIC isolado, dispositivos fotônicos, gates ópticos, laser, drivers, DAC/ADC, detectores, package, bateria, carregadores, BMS, PMIC, docks, acessórios, PCB, enclosure, refrigeração, instrumentos, processo fabril, software, firmware, workloads e integração.

## 2. Estados e classes de evidência

| Estado | Semântica |
|---|---|
| PASS | gate definido foi executado no artefato e ambiente identificados e passou |
| FAIL | gate executado e falhou |
| RUNNING | execução ativa |
| BLOCKED | dependência obrigatória ausente |
| UNVERIFIED | evidência ausente/incompleta/inadequada |
| UNKNOWN | não há dados suficientes |

| Classe | Origem | Interpretação |
|---|---|---|
| PAPER_REPORTED | artigo ou repositório científico | resultado do estudo, não do nosso produto |
| MANUFACTURER_SPECIFIED | datasheet/manual/release do fornecedor | claim do fabricante sob condições declaradas |
| ANALYTICAL | equações/cálculos | estimativa sob hipóteses |
| SIMULATED | CAE solver | resultado numérico sob modelo/mesh/condições |
| MEASURED | instrumento e amostra identificados | observação física com calibração e incerteza |
| INDEPENDENTLY_VERIFIED | revisão independente | somente claim e escopo efetivamente revistos |

Uma classe não promove automaticamente a outra. PAPER_REPORTED não vira MEASURED; SIMULATED não vira medição; hash não prova que o fenômeno ocorreu.

## 3. Envelope mínimo de evidência

~~~json
{
  "schema": "vuc.photonic-evidence/1.0",
  "evidence_id": "REQUIRED_UNIQUE_ID",
  "subject": {
    "system_id": "REQUIRED",
    "component_id": "REQUIRED",
    "revision": "REQUIRED"
  },
  "claim": {
    "claim_id": "REQUIRED",
    "statement": "REQUIRED",
    "acceptance_criteria": "REQUIRED"
  },
  "classification": "PAPER_REPORTED|MANUFACTURER_SPECIFIED|ANALYTICAL|SIMULATED|MEASURED|INDEPENDENTLY_VERIFIED",
  "method": {
    "tool_or_instrument": "REQUIRED",
    "version_or_calibration_id": "REQUIRED_WHEN_APPLICABLE",
    "procedure": "REQUIRED",
    "environment": "REQUIRED"
  },
  "inputs": [{"uri": "REQUIRED", "sha256": "64_HEX"}],
  "outputs": [{"uri": "REQUIRED", "sha256": "64_HEX"}],
  "uncertainty": {
    "value": null,
    "unit": null,
    "method": "REQUIRED_FOR_MEASUREMENT_OR_ESTIMATE"
  },
  "execution": {
    "started_at": "RFC3339",
    "finished_at": "RFC3339",
    "operator_or_agent": "REQUIRED",
    "run_id": "REQUIRED"
  },
  "review": {
    "reviewer": null,
    "decision": "PENDING|ACCEPTED|REJECTED"
  }
}
~~~

Este JSON é especificação ilustrativa do envelope, não schema publicado nem código executável nesta revisão. Campos REQUIRED precisam ser substituídos por valores concretos antes de aceitar evidência.

## 4. Matriz de verificação por domínio

| Domínio | Checks candidatos | Evidência necessária | Limite |
|---|---|---|---|
| Mesh/CAD | finitude, índices, degeneração, manifold, orientação | mesh, relatório, hash | não é B-rep nem DRC |
| MZI analítico | domínio, potência, passividade, balanço | entradas, modelo, resultados, hipóteses | não é FDTD/FEM nem medição |
| Gates ópticos | tabela verdade, limiares, erro, fan-out, cascata | definição, sweep, referência | não presumir verificador implementado |
| PIC | layer map, DRC/LVS, ports, die outline | PDK/version, GDS/OASIS, report foundry | BLOCKED sem PDK e regras |
| RF/eletrônica | SI/PI, S-parameters, ruído, ENOB | solver/instrumento, fixtures, calibração | requer modelos e medições |
| Laser/óptica | potência, λ, linewidth, RIN, perdas | OSA/power meter, calibração, amostra | paper não é medição do produto |
| Térmica | temperatura, resistência, estabilidade | modelo/termopares/IR, ambiente, incerteza | fixture não representa hardware |
| Energia/bateria | perfil de carga, autonomia, proteção, wall power | power analyzer, pack ID, ciclo, temperatura | não inferir autonomia por datasheet |
| Package/mecânica | alinhamento, CTE, stress, vibração, queda | desenho, material, metrologia, ensaio | CAD não é teste físico |
| Sistema/HPC | HPL, precisão, residual, energia, potência total | logs, versão, hardware, revisão independente | TOP500 não se infere de GOPS/TOPS |
| Acessórios | compatibilidade, segurança, térmica, desempenho | MPN, revisão, datasheet, ensaio | não assumir inclusão/compatibilidade |

## 5. Regras fail-closed

1. Evidência ausente, inválida, hash divergente ou schema incompatível = UNVERIFIED ou BLOCKED, nunca PASS.
2. Fixture sintética valida apenas o caminho de software do fixture.
3. Teste analítico valida apenas invariantes do modelo e hipóteses explícitas.
4. SHA-256 valida integridade; assinatura Ed25519 valida autoria da mensagem sob chave confiável; nenhum prova verdade física.
5. VUC não declara DRC, foundry sign-off ou certificação sem integração real com fonte autoritativa e evidência.
6. Gate não executado não pode ser PASS.
7. Benchmark exige configuração, comandos, logs, precisão, problema, correctness, potência e boundary de sistema.
8. Aprovação limita-se ao commit, artefato, revisão, ambiente e critérios do relatório.

## 6. Gate de fabricação PIC

CAM permanece BLOCKED até existir foundry/process owner, PDK versionado e licenciado, layer map, regras de desenho, DRC/LVS deck e relatório, mask data preparation, traveler aprovado, metrologia e sign-off do responsável autorizado. VUC pode verificar presença, integridade, consistência e assinatura dos documentos; não substitui autoridade técnica da foundry.

## 7. Gate TOP500

Exigir HPL/LINPACK medido, residual/correção, versão/configuração, hardware, memória, precisão, tempo, potência de parede total e boundary explícito (laser wall-plug, drivers, DAC/ADC, detectores, host, memória e cooling). Publicar logs, scripts, hashes, incerteza, thermal steady state e revisão independente. Métricas de kernel fotônico não substituem HPL.

## 8. Limite da implementação VUC

Este documento amplia a especificação de evidência. Não afirma que VUC implemente todos os checks da matriz. A capacidade comprovada limita-se ao código, testes, workflows e resultados executados no SHA correspondente. O verificador atual de malha triangular não é B-rep CAD, DRC nem certificação fabril; o verificador MZI analítico não cobre microrressonadores, FDTD/FEM, RF/térmico ou medições.

## 9. Integração

ParametrIX produz requisitos, CAD/CAE/CAM, BOM e artefatos. OIX fornece taxonomia e referências com proveniência. HIX envia tarefas tipadas e respeita aprovações; não cria PASS. VUC verifica apenas artefatos e claims cobertos por verificadores realmente disponíveis.
