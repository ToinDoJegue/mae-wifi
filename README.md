# Configurar Wi-Fi no MAE-LTM

Favorito (bookmarklet) que troca SSID, senha e canais e separa ou unifica as redes 2.4 e 5.8 GHz das CPEs no MAE-LTM.

- `configurar-wifi.js`: código do painel, legível.
- `gerar-favorito.html`: gera o favorito curto que carrega o código daqui.

O favorito só carrega a versão marcada (tag) e confere a assinatura do arquivo (`sha384`). Se o arquivo for alterado, ele não roda.
Cada versão nova precisa de uma tag nova e de um favorito novo.

O código só lê e altera a tela do MAE-LTM aberta no navegador. Não envia dados para fora.
