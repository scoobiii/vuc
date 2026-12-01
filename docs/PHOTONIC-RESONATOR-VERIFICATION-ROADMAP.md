# Contrato de verificação fotônica — extensão futura para TFLN e microrressonadores

**Status:** especificação de evolução; não implementada pelo PR #102  
**Data:** 2026-12-01  
**Consumidores previstos:** OIX e ParametrIX, via contrato versionado

## 1. Estado atual do PR #102

O PR #102 adiciona `verifyPhotonicMzi`, que valida um MZI ideal analítico: domínio de entrada, potência não negativa, passividade e balanço de potência/perda. Esse contrato não representa um microring TFLN, não valida parâmetros de processo e não substitui FDTD/FEM, eigenmode, medição ou PDK.

A revisão bibliográfica sobre resist orgânico, guias e anéis em TFLN deve ser tratada como motivação para uma extensão posterior. Não se deve ampliar o significado do PASS atual.

## 2. Evidência científica relevante

A literatura consultada apresenta rotas distintas de fabricação TFLN/LNOI: resist quimicamente amplificado e corrosão seca em escala de wafer; EBL e recozimento para reduzir perdas; corrosão úmida de microrressonadores; ablação a laser; integração híbrida vertical LN/SiN; transferência de membranas; e otimização de guias rib de baixa perda.

A publicação de Mazzi e Barbosa (OMN/SBFoton 2023, DOI 10.1109/OMN/SBFotonIOPC58971) identifica a exploração de resist orgânico para guias e ressonadores em TFLN. O programa público do congresso descreve a motivação de reduzir a complexidade associada a HSQ e máscaras duras de SiO₂. O texto integral do paper não foi verificado nesta revisão; portanto, nenhum parâmetro de processo ou resultado quantitativo lhe é atribuído.

## 3. Domínios de verificação propostos

### 3.1 Integridade do registro de fabricação

Validar apenas completude e consistência do registro fornecido:

- stack: corte cristalográfico, espessura TFLN, BOX e substrato;
- resist: classe, polaridade, espessura, exposição, bake e desenvolvimento;
- transferência: método de corrosão, máscara, profundidade nominal e parâmetros identificados;
- pós-processo: limpeza, remoção de resist, recozimento e cladding;
- metrologia: largura, profundidade, ângulo de parede, rugosidade e gap, com unidades e incertezas.

Um registro completo não prova que o processo físico foi executado. A origem da medição deve ser classificada como medida, simulada, declarada ou ausente.

### 3.2 Geometria de guia e ressonador

Uma futura especificação deve distinguir:

- geometria CAD nominal;
- malha discretizada;
- geometria medida (por exemplo, SEM/AFM);
- tolerâncias de fabricação;
- versão do PDK e layer map.

O verificador de malha existente pode verificar integridade topológica da malha. Não prova fidelidade da geometria ao desenho, tolerância dimensional, qualidade de superfície ou fabricabilidade.

### 3.3 Observáveis espectrais de microring

Para um anel de raio médio (R), comprimento de percurso (L = 2\pi R) e índice de grupo (n_g), uma aproximação para o FSR em frequência é:

`FSR_ν ≈ c / (n_g L)`

A relação entre fator Q carregado, intrínseco e de acoplamento, sob o modelo usual de perdas independentes, é:

`1/Q_loaded = 1/Q_intrinsic + 1/Q_coupling`

A extração desses parâmetros depende de ajuste espectral e de metadados da medição. O VUC deve receber dados e método de ajuste, não inferir Q a partir apenas de raio ou largura nominal.

Quando a perda de propagação for derivada do Q intrínseco, a conversão de unidades e o modelo de índice de grupo devem ser explícitos. Não misturar dB/m, Np/m, Q carregado e Q intrínseco.

### 3.4 Acoplamento e perdas

A avaliação deve distinguir regime under-coupled, critical-coupled e over-coupled. O estado deve ser inferido de espectro e modelo de ajuste documentados. Não deduzir o regime apenas do gap desenhado.

Separar perdas de propagação, absorção material, espalhamento lateral, curvatura e acoplamento. Se a fonte não permitir separar os termos, registrar `INDETERMINATE`, não fabricar uma decomposição.

## 4. Semântica de resultado e proveniência

Estados recomendados:

- `PASS`: verificação executada com dados de origem e checks aplicáveis aprovados;
- `FAIL`: verificação executada e ao menos um invariante violado;
- `UNVERIFIED`: execução, fonte, unidade, método ou evidência insuficiente;
- `INDETERMINATE`: dados disponíveis não permitem decidir uma condição física;
- `SIMULATED`: resultado de modelo/simulação, nunca apresentado como medição experimental.

Cada resultado deve vincular hashes SHA-256 de entrada, saída e evidências; versão do verificador; unidades; solver e versão quando aplicável; malha e critérios de convergência; instrumento e calibração quando medido; timestamp e identidade do executor. SHA-256 fornece integridade, não identidade do signatário; assinatura Ed25519 e âncora de confiança permanecem controles separados.

## 5. Limites formais

Lean4/Z3 podem demonstrar propriedades algébricas sob hipóteses explícitas. Isso não prova automaticamente que a implementação TypeScript corresponde às proposições, que os dados de entrada são verdadeiros, que um solver converge ou que um dispositivo físico atende às especificações.

Uma futura formalização deve evitar teoremas tautológicos ou hipóteses que já contenham a conclusão. Exigir ligação verificável entre especificação, implementação, testes de propriedades e evidência de execução.

## 6. Critérios mínimos antes de integrar em OIX/ParametrIX

1. Schema fotônico versionado, com unidades e origem dos dados.
2. Testes de fronteira e propriedades para FSR, Q e balanço de perdas.
3. Fixtures sintéticas marcadas como `SIMULATED`; nunca como medição.
4. Casos de espectros reais com fonte, metadados e incerteza.
5. Comparação independente de extração de Q e perda.
6. Relatório com PASS/FAIL/UNVERIFIED/INDETERMINATE.
7. Prova de integridade vinculada ao SHA do commit e aos artefatos.
8. CI executado no SHA exato; jobs skipped ou ausentes não equivalem a PASS.

## 7. Referências essenciais

- Mazzi & Barbosa (2023), organic resist TFLN waveguides/rings, DOI: https://doi.org/10.1109/OMN/SBFotonIOPC58971
- Younesi et al. (2025), wafer-scale low-loss LNOI waveguides, DOI: https://doi.org/10.1364/OME.540146
- Shi et al. (2024), EBL-induced loss and annealing, DOI: https://doi.org/10.1016/j.optmat.2024.115049
- Zhuang et al. (2023), wet-etched high-Q TFLN microrings, DOI: https://doi.org/10.1002/adma.202208113
- Kim et al. (2024), low-loss symmetrical x-cut LNOI rib waveguides, DOI: https://doi.org/10.4218/etrij.2024-0137
- Wei et al. (2023), ultrahigh-Q multimode LN microring, DOI: https://doi.org/10.1364/OL.489387
- Zhang et al. (2021), vertical LN/SiN microring coupling, DOI: https://doi.org/10.3390/mi12030235
- Li et al. (2022), transfer-printed LN microrings on SiN, DOI: https://doi.org/10.1364/OME.474200
- Chen et al. (2022), femtosecond-laser-fabricated LN microrings, DOI: https://doi.org/10.1109/LPT.2022.3176972
- Wang et al. (2025), large-FSR high-Q TFLN microring, DOI: https://doi.org/10.1364/OL.559207

**Conclusão:** PR #102 fornece uma primeira base analítica MZI e integridade de malha. Microrressonadores TFLN e verificação de processo/medição são uma extensão separada, dependente de novos contratos e dados experimentais.


## Bibliografia de domínio

O catálogo de papers TFLN/LNOI é mantido pelo OIX: [TFLN reference catalog](https://github.com/scoobiii/oix/blob/main/docs/research/TFLN-REFERENCE-CATALOG.md). O VUC não espelha PDFs protegidos nem trata valores publicados como critérios universais de aceitação. Cada medição deve preservar stack, geometria, comprimento de onda, método, incerteza, proveniência e hash da evidência.
