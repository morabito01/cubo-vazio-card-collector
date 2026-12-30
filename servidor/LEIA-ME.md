# Servidor da recarga

Recebe o Pix e credita os cristais sozinho. Enquanto não estiver no ar, o site mostra "Abre em breve".

**Nunca mande as chaves por mensagem nem coloque neste repositório.** Cada uma é digitada só no seu computador, no comando `secret put`.

## Antes de abrir para o público
- Falar com um advogado: pacote surpresa pago só pode ser vendido para adulto com idade verificada (Lei 15.211/2025, art. 20, e Decreto 12.880/2026, art. 23).
- Colocar no site seu nome ou empresa, CPF/CNPJ, um contato e a política de devolução.
- Usar uma hospedagem que aceite venda (o GitHub Pages não aceita). A Cloudflare Pages serve.

## Contas necessárias
1. **Cloudflare**: roda este servidor.
2. **Mercado Pago** (conta de vendedor, com chave Pix cadastrada): token de acesso e segredo dos avisos.
3. **Didit** ou outra empresa de verificação: chave e o fluxo de verificação com documento, com idade mínima 18.
4. **Firebase** (já existe): arquivo da conta de serviço.

## Ligar
```
npm install -g wrangler
wrangler login
wrangler secret put FIREBASE_CONTA_SERVICO    # o conteúdo do arquivo .json
wrangler secret put FIREBASE_API_KEY
wrangler secret put MP_ACCESS_TOKEN
wrangler secret put MP_WEBHOOK_SEGREDO
wrangler secret put DIDIT_API_KEY
wrangler secret put DIDIT_WORKFLOW_ID
wrangler deploy
```
1. Troque os endereços em `wrangler.toml`.
2. No Mercado Pago, escolha a **API de Orders** ao criar a aplicação e cadastre o aviso de **Order** em `https://SEU-SERVIDOR/aviso/pix`.
3. No site, coloque o endereço do servidor em `window.RECARGA_API`.
4. Teste primeiro com as credenciais de teste do Mercado Pago e confira na Didit se a resposta traz a data de nascimento.

`node teste.js` confere todas as travas sem internet.
