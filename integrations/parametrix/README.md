# Verificação ParametrIX no VUC

O verificador valida a assinatura Ed25519 do certificado e exige uma âncora de confiança configurada fora do próprio certificado. A chave pública embutida no documento **não é confiável por si só**.

A mensagem assinada mantém o contrato atual, exatamente `hash_input:hash_output:hash_processo`. Os três campos precisam ser SHA-256 hexadecimal em minúsculas, a chave precisa ser Ed25519, a assinatura precisa estar em Base64URL canônico e o certificado precisa declarar `status: "PASS"`.

## Configurar a âncora de confiança

Cadastre no repositório VUC o secret `VUC_TRUSTED_PUBLIC_KEY_SHA256` com o SHA-256 do SubjectPublicKeyInfo (SPKI) DER da chave pública VUC aprovada. Obtenha o fingerprint por canal confiável e independente; não copie automaticamente o fingerprint de uma prova recebida.

Exemplo de cálculo local a partir de uma chave pública PEM já autenticada:

```bash
openssl pkey -pubin -in vuc-public-key.pem -outform DER \
  | sha256sum
```

A ausência do secret ou qualquer divergência de fingerprint reprova a verificação.

## Execução local

```bash
VUC_TRUSTED_PUBLIC_KEY_SHA256=<64-hex-spki-sha256> \
  node integrations/parametrix/verify-vuc-proof.mjs \
  ../parametrIX/proof/vuc-latest.json
```

## GitHub Actions

O workflow manual `.github/workflows/parametrix-proof.yml` recebe uma referência explícita do ParametrIX (branch, tag ou SHA) e o caminho do certificado. Assim, a verificação pode ser associada à revisão exata em análise em vez de baixar silenciosamente `main`.

O workflow verifica assinatura e identidade confiável. Isso **não** prova que CAD, Qwen, CAE, CAM ou hardware externo estejam disponíveis; cada integração exige seus próprios testes de execução e evidências.

## Testes

`node --test tests/parametrix-vuc-verifier.test.mjs` cobre assinatura válida, chave não confiável, conteúdo alterado, status não aprovado, hashes malformados, ausência de trust anchor e tipo de chave incorreto.
