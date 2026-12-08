# RagGuia

Aplicativo Android de guias e progressão para Ragnarok Online LATAM. Projeto de fãs, sem afiliação com a Gravity.

- A biblioteca usa [A Inquisição, de RinaQuests](https://docs.google.com/document/d/1p9yx6jMuNCpRbFrpk8J-vL6xE-78XGY3Uq18KHfGf4o/edit) para a rota do Aprendiz ao Inquisidor de Fogueira Espiritual. Os valores, árvores, alternativas, prioridades e exemplos são da versão consultada do guia. As explicações completas e imagens permanecem no original.
- As abas Agora, Atributos, Habilidades e Rota mudam conforme classe, Base e Job. É possível marcar o caminho normal ou consultar o atalho da edição anterior do Booster. Rota mostra apenas as ações do caminho F2P do Rina, por classe e nível, sem seleção de set ou de posição. O botão **Opções** abre uma consulta separada aos conjuntos alternativos; não troca o caminho padrão. É paginada para não exigir rolagem.
- O catálogo **Booster** da biblioteca consulta a edição encerrada do Nidhogg: regras, caçadas, caixas, trocas, armas por classe, Ilusión, visuais e reset. O nível de consulta não altera o progresso do personagem.
- Links antigos do guia e níveis já salvos continuam válidos. A rota não inventa uma distribuição por nível nos trechos que o autor não especificou.
- O APK usa Android WebView e inclui uma cópia offline. O RagGuia Offline abre a cópia local e só consulta este repositório quando você toca em **Buscar atualização**. A cópia baixada fica disponível offline. Se uma atualização falhar, o guia anterior fica intacto. Retratos são vetores incorporados, sem download separado.
- O progresso fica no dispositivo, separado da versão web privada. Nenhum dado de personagem ou credencial é enviado ao GitHub.
- O APK de teste está nos artefatos do workflow **APK Android** quando a compilação fica verde. O APK inicial usa assinatura de debug; a mesma chave precisa ser mantida para futuras atualizações nativas sem desinstalar.

## Desenvolvimento

Gradle 8.13, Java 17 e Android SDK 35. Execute `node tests/library.cjs` e `gradle :app:assembleDebug`. Alterações somente em `web/index.html` chegam pelo botão de atualização e não exigem novo APK. A versão antiga atualiza ao reabrir com internet. A v0.2 pode ser instalada ao lado da v0.1; use **Backup** para copiar o progresso de uma para a outra.

Não publique senhas, chaves privadas, o painel privado ou dados do progresso de um jogador.
