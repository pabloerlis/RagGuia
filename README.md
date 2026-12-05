# RagGuia

Aplicativo Android de guias e progressão para Ragnarok Online LATAM. Projeto de fãs, sem afiliação com a Gravity.

- A biblioteca começa com a rota Noviça → Monja, com os modos Esferas e Combo.
- O APK usa Android WebView e inclui uma cópia offline. Ao abrir o app, ele busca o HTML atualizado deste repositório. Uma atualização indisponível não apaga o guia ou o progresso.
- O progresso fica no dispositivo, separado da versão web privada. Nenhum dado de personagem ou credencial é enviado ao GitHub.
- O APK de teste está nos artefatos do workflow **APK Android** quando a compilação fica verde. O APK inicial usa assinatura de debug; a mesma chave precisa ser mantida para futuras atualizações nativas sem desinstalar.

## Desenvolvimento

Gradle 8.13, Java 17 e Android SDK 35. Execute `node tests/library.cjs` e `gradle :app:assembleDebug`. Alterações somente em `web/index.html` são servidas nas próximas aberturas do aplicativo e não exigem um novo APK.

Não publique senhas, chaves privadas, o painel privado ou dados do progresso de um jogador.
