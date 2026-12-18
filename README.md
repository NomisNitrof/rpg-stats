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

**Pour tout comprendre en cinq minutes : [mode d'emploi](docs/mode-emploi.md).**

## Fiche de l’atelier

Le même artisan évolue dans six métiers. Le décor et le médaillon suivent la classe dominante. L’équipement progresse aux niveaux 1, 5, 10, 20 et 30. Avant la première action, le vagabond prend le portrait de l’apprenti ébéniste.

| Classe | Apprenti | Compagnon | Maître | Maître ébéniste | Légende |
|---|---|---|---|---|---|
| Bûcheron | [![FOR1](mini/portraits/FOR1.png)](portraits/FOR1.png) | [![FOR5](mini/portraits/FOR5.png)](portraits/FOR5.png) | [![FOR10](mini/portraits/FOR10.png)](portraits/FOR10.png) | [![FOR20](mini/portraits/FOR20.png)](portraits/FOR20.png) | [![FOR30](mini/portraits/FOR30.png)](portraits/FOR30.png) |
| Ébéniste | [![DEX1](mini/portraits/DEX1.png)](portraits/DEX1.png) | [![DEX5](mini/portraits/DEX5.png)](portraits/DEX5.png) | [![DEX10](mini/portraits/DEX10.png)](portraits/DEX10.png) | [![DEX20](mini/portraits/DEX20.png)](portraits/DEX20.png) | [![DEX30](mini/portraits/DEX30.png)](portraits/DEX30.png) |
| Érudit | [![INT1](mini/portraits/INT1.png)](portraits/INT1.png) | [![INT5](mini/portraits/INT5.png)](portraits/INT5.png) | [![INT10](mini/portraits/INT10.png)](portraits/INT10.png) | [![INT20](mini/portraits/INT20.png)](portraits/INT20.png) | [![INT30](mini/portraits/INT30.png)](portraits/INT30.png) |
| Druide | [![SAG1](mini/portraits/SAG1.png)](portraits/SAG1.png) | [![SAG5](mini/portraits/SAG5.png)](portraits/SAG5.png) | [![SAG10](mini/portraits/SAG10.png)](portraits/SAG10.png) | [![SAG20](mini/portraits/SAG20.png)](portraits/SAG20.png) | [![SAG30](mini/portraits/SAG30.png)](portraits/SAG30.png) |
| Barde | [![CHA1](mini/portraits/CHA1.png)](portraits/CHA1.png) | [![CHA5](mini/portraits/CHA5.png)](portraits/CHA5.png) | [![CHA10](mini/portraits/CHA10.png)](portraits/CHA10.png) | [![CHA20](mini/portraits/CHA20.png)](portraits/CHA20.png) | [![CHA30](mini/portraits/CHA30.png)](portraits/CHA30.png) |
| Paladin | [![CON1](mini/portraits/CON1.png)](portraits/CON1.png) | [![CON5](mini/portraits/CON5.png)](portraits/CON5.png) | [![CON10](mini/portraits/CON10.png)](portraits/CON10.png) | [![CON20](mini/portraits/CON20.png)](portraits/CON20.png) | [![CON30](mini/portraits/CON30.png)](portraits/CON30.png) |

Chaque miniature ouvre le portrait en 1024 × 1024. Tous les fichiers sont inclus dans le mod. Le panneau lit uniquement le portrait actif et garde le dernier en mémoire.

- **Desktop** utilise la version 256 × 256 dans un cadre SVG. Le rendu dépend du support des images intégrées par le client.
- **Terminal** utilise le PNG 1024 × 1024 avec le composant Image. Les terminaux sans prise en charge graphique affichent le texte alternatif.
- **VS Code, mobile et fichier absent** utilisent la [fiche texte](docs/atelier.svg). Le portrait en caractères apparaît si la largeur et le rang le permettent.

Le losange identifie l’aptitude dominante. Chaque ligne indique le score, puis le nombre d’actions. Les six barres partagent la même échelle, de zéro au meilleur score avec un minimum de 20 pour le maximum. Les jauges de PV et de mana passent au rouge à 20 % ou moins.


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
