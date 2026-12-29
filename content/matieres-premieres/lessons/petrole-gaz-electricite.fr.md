Trois produits, une seule question à poser à chacun : est-ce que ça se stocke ?

## Le pétrole

Il se stocke assez bien et voyage par mer : son marché est mondial. Les deux références sont le **Brent** (mer du Nord) et le **WTI** (États-Unis, livré à Cushing, dans l'Oklahoma, loin de la mer).

Le 20 avril 2020, le contrat WTI de mai a clôturé à **−37,63 dollars**. La demande s'était effondrée, et les places de stockage encore libres à Cushing se faisaient rares ([analyse de l'EIA](https://www.eia.gov/todayinenergy/detail.php?id=43495)). Ceux qui tenaient le contrat à la veille de l'expiration payaient pour ne pas être livrés. Un modèle lognormal, où le prix reste positif, ne peut pas le représenter.

**La marge de raffinage** (*crack spread*) est l'écart entre les produits et le brut. La version 3-2-1 suppose que trois barils de brut donnent deux barils d'essence et un de gazole.

**Exemple.** Essence à 2,50 $ le gallon, gazole à 2,80 $, brut à 80 $ le baril. Un baril contient 42 gallons.

- Essence : 105 $ par baril. Gazole : 117,60 $.
- (2 × 105 + 117,60)/3 − 80 = **29,20 $** par baril.

## Le gaz

Il se stocke, mais cher, et se transporte par gazoduc ou liquéfié. Il est très **saisonnier** : on injecte dans les stocks l'été, on soutire l'hiver. La courbe monte et descend donc avec les saisons ; ni contango ni backwardation ne la décrivent.

## L'électricité

Elle se stocke très peu à grande échelle. L'offre doit égaler la demande à chaque instant, ce qui donne :

- des pics de prix très violents, puis un retour rapide ;
- des prix **négatifs** quand le vent et le soleil dépassent la demande ;
- un prix différent à chaque heure : on ne peut pas arbitrer entre deux heures.

Le prix est celui de la dernière centrale appelée, souvent une centrale à gaz.

**La marge de cette centrale** (*spark spread*) : prix de l'électricité − prix du gaz / rendement.

**Exemple.** Électricité à 75 €/MWh, gaz à 30 €/MWh, rendement de 50 % : 75 − 60 = **15 €/MWh**.

Avec le carbone, on parle de *clean spark spread*. Brûler 1 MWh de gaz émet environ 0,2 tonne de CO₂, soit 0,4 tonne par MWh d'électricité ici. À 70 € la tonne, il faut retirer 28 € : la marge devient **−13 €/MWh**, et la centrale s'arrête.

Une centrale est donc une option sur cette marge : on ne la fait tourner que si la marge est positive.

## La météo

Les **degrés-jours de chauffe** mesurent le froid : chaque jour, on compte 18 °C moins la température moyenne, ou 0 s'il fait plus chaud.

**Exemple.** Des journées à 5, 10 et 20 °C donnent 13 + 8 + 0 = **21** degrés-jours. Les dérivés climatiques paient sur ce total, et les prévisions de demande de gaz s'en servent.
