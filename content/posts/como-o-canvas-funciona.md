---
title: Como transformar uma foto em um desenho de uma linha só
date: 2026-12-10
excerpt: Detecção de bordas, contornos e um pouco de "caixeiro-viajante" — o algoritmo por trás da aba Canvas, explicado sem mistério.
tags: código, algoritmos, canvas
---

A aba [Canvas](/canvas) recebe uma imagem e devolve um único caminho SVG. Tudo roda no seu navegador, a imagem nunca sai do seu dispositivo. O processo tem cinco etapas:

## 1. Tons de cinza e desfoque

A imagem é reduzida (por padrão, ~420px no lado maior), convertida para tons de cinza e passa por um desfoque gaussiano. O desfoque elimina ruído que viraria rabiscos inúteis.

## 2. Detecção de bordas

Usamos uma versão simplificada do detector de **Canny**: o operador de Sobel calcula a intensidade e a direção do gradiente, a supressão de não-máximos afina as bordas para 1px e a histerese mantém só as bordas fortes (e as fracas conectadas a elas). O controle **Detalhe** ajusta esses limiares.

## 3. Contornos

Percorremos os pixels de borda vizinhos e formamos cadeias, começando pelas pontas soltas para obter traços mais longos. Cadeias muito curtas são descartadas.

## 4. Uma linha só

Agora temos vários contornos soltos. Para virar *one line*, ligamos tudo num único caminho: a partir do fim do traço atual, escolhemos a ponta mais próxima de outro contorno (invertendo o sentido dele se necessário). É uma heurística gulosa para o problema do caixeiro-viajante: não é ótima, mas é rápida e as ligações curtas parecem gestos naturais da mão.

## 5. Suavização

Cada contorno é simplificado com **Ramer–Douglas–Peucker** e os pontos viram curvas de Bézier via **Catmull-Rom**. O resultado é um `<path>` que você pode animar, baixar em SVG ou PNG.

Dica: fotos com fundo limpo e bom contraste dão os melhores resultados.
