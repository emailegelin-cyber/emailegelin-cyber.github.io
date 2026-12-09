# Gurbani in Russian

Static GitHub Pages copy of the Sikh prayers site. It includes the Pauri (Asa Di Var) and Salok Mahala 9 pages, the visitor counter, and subscription form. This deploy folder contains public website assets only; it excludes the original WordPress/PHP bundle.

## Subscription form setup

In `content.js`, set `subscriptionEmail` to the inbox that should receive requests. The form uses FormSubmit's free email endpoint and requires the owner to confirm the first submission from that address before later requests are forwarded.

## Visitor counter

The count uses CounterAPI's public widget, namespaced as `gurbaniinrussian.com` and keyed to the homepage. It can be changed in `index.html`.
