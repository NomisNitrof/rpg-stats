# rpg-stats

Un mod Claude Code qui ouvre, en marge droite, une fiche de personnage façon RPG. Votre travail avec Claude fait monter le personnage : les outils reconnus rapportent de l’XP en cas de réussite. Les échecs comptent comme dégâts. Les PV indiquent le contexte restant.

- **Niveau et rang** : d'Apprenti à Compagnon, Maître, Maître ébéniste, puis Légende de l'atelier. Une notification annonce chaque niveau gagné.
- **Classe** : elle suit la caractéristique la plus forte, de « Bûcheron du terminal » à « Druide des connecteurs ».
- **Jauges** : XP jusqu'au prochain niveau ; ❤ PV, le contexte qui reste dans la session ; ✦ Mana, ce qui reste du forfait 5 h ; 💰 Or, ce que la session a coûté jusqu'ici.
- **Caractéristiques** :

| Stat | Ce qui la fait monter |
|---|---|
| FOR | les commandes lancées |
| DEX | les fichiers modifiés |
| INT | les lectures et recherches |
| SAG | les connecteurs |
| CHA | les sous-agents et les sessions lancées |
| CON | vos messages |

- **Combat en cours** : durée de la session, XP gagnée, coups critiques et dégâts subis. Un commit vaut 10 XP ; une PR ouverte (`gh pr create`) vaut 25 XP et compte comme une quête.
- **Butin récent** : les 8 derniers gains.

La fiche dure d'une session à l'autre, et toutes vos sessions ouvertes l'alimentent ensemble. La commande `/rpg` rouvre le panneau.

## Fiche de l’atelier

![Aperçu sur 40 colonnes avec données fictives](docs/atelier.svg)

Le portrait change avec la classe. Il apparaît dès 34 colonnes si le rang tient à côté. La fiche compacte privilégie les chiffres. Le losange identifie l’aptitude dominante. Chaque ligne indique le score, puis le nombre d’actions. Les six barres partagent la même échelle, de zéro au meilleur score avec un minimum de 20 pour le maximum. Les jauges de PV et de mana passent au rouge à 20 % ou moins.

Aperçu illustratif généré à partir des lignes du mod. Les couleurs et les caractères dépendent du thème et de la police.

## Installation

À l'invite d'une session Claude Code dans un terminal :

```
/plugin install rpg-stats --marketplace NomisNitrof/rpg-stats
```

Répondre `y` pour ajouter le marketplace, puis choisir une portée.

Depuis un shell :

```
claude plugin install rpg-stats --marketplace NomisNitrof/rpg-stats
```

Dans l'app de bureau, où `/plugin` ne s'exécute pas : cliquer sur + à côté de la zone de saisie, puis Plugins, Add marketplace avec `NomisNitrof/rpg-stats`, puis Add plugin.
