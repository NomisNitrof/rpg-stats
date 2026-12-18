# Mode d'emploi — rpg-stats

Votre travail avec Claude fait monter un personnage. Rien à faire de spécial : vous travaillez comme d'habitude, et la fiche en marge droite tient le compte.

## 1. Ouvrir la fiche

- Elle s'ouvre toute seule au début de chaque session, dans la marge droite.
- Fermée par erreur ? Tapez `/rpg` à l'invite : le panneau revient.

## 2. Lire la fiche, de haut en bas

| Ce que vous voyez | Ce que ça veut dire |
|---|---|
| **Portrait** | Votre artisan. Il change de métier selon votre classe, et d'équipement à chaque rang (voir § 4). |
| **Nom, niveau, rang, classe** | Le nom vient de votre `git config user.name`. |
| **✦ XP** | L'XP gagnée dans le niveau en cours, sur ce qu'il faut pour le suivant. |
| **♥ PV · contexte** | Le contexte qui reste dans **cette** session. Il baisse à mesure que la conversation s'allonge. |
| **♦ Mana · 5 h** | Ce qui reste de votre forfait d'utilisation sur 5 heures. |
| **◈ Or dépensé** | Ce que cette session a coûté jusqu'ici. |
| **APTITUDES** | Vos six caractéristiques (voir § 3). Le losange ◆ marque la plus forte. |
| **COMBAT** | Cette session seulement : XP gagnée, durée, coups, coups critiques, dégâts subis. |
| **BUTIN** | Les 8 derniers gains. |
| **PALMARÈS** | Tous les temps : sessions, PR ouvertes, commits, dégâts. |

Les jauges PV et Mana passent au rouge à 20 % ou moins : c'est le moment de compacter la conversation ou de faire une pause.

## 3. Gagner de l'XP

Chaque outil que Claude utilise **avec succès** rapporte de l'XP et fait monter une caractéristique :

| Caractéristique | Ce qui la fait monter | XP par action |
|---|---|---|
| **FOR** — Force | une commande lancée (terminal, PowerShell) | 2 |
| **DEX** — Dextérité | un fichier créé ou modifié | 3 |
| **INT** — Intelligence | une lecture, une recherche, une page web | 1 |
| **SAG** — Sagesse | un connecteur utilisé (GitHub, Gmail, Supabase…) | 2 |
| **CHA** — Charisme | un sous-agent, une compétence ou une session lancée | 5 |
| **CON** — Constitution | un message que **vous** envoyez | 1 |

Les gros coups :

- **Coup critique** — un `git commit` : **10 XP**.
- **Quête accomplie** — une PR ouverte avec `gh pr create` : **25 XP**.

Et les coups reçus :

- **Dégâts** — un outil qui échoue ne rapporte rien et compte comme un dégât.
- Une action que vous refusez ne compte ni dans un sens ni dans l'autre.

Le **score** d'une caractéristique est la racine carrée du nombre d'actions : 4 actions donnent 2, 100 donnent 10, 400 donnent 20. Il monte vite au début, puis lentement.

## 4. Niveaux, rangs et portraits

Il faut de plus en plus d'XP pour chaque niveau : 100 pour passer au niveau 2, puis 200 de plus pour le 3, 300 de plus pour le 4, et ainsi de suite.

| Rang | À partir du niveau | XP au total |
|---|---|---|
| Apprenti | 1 | 0 |
| Compagnon | 5 | 1 000 |
| Maître | 10 | 4 500 |
| Maître ébéniste | 20 | 19 000 |
| Légende de l'atelier | 30 | 43 500 |

Une notification annonce chaque niveau gagné. **Le portrait change à chaque nouveau rang**, donc aux niveaux 1, 5, 10, 20 et 30.

## 5. Votre classe

La classe suit votre caractéristique la plus forte. Elle peut changer d'une semaine à l'autre selon votre façon de travailler, et le portrait change de métier avec elle.

| Caractéristique dominante | Classe |
|---|---|
| FOR | Bûcheron du terminal |
| DEX | Ébéniste des fichiers |
| INT | Érudit des archives |
| SAG | Druide des connecteurs |
| CHA | Barde invocateur |
| CON | Paladin infatigable |

Avant votre première action, vous êtes **Vagabond sans classe**.

## 6. Plusieurs sessions

- **Une seule fiche pour toutes vos sessions.** Chaque session ouverte l'alimente, et chacune la relit toutes les 15 secondes : après 15 secondes au plus, elles affichent le même XP.
- **Ce qui est propre à chaque session** : la section COMBAT, les PV, la mana et l'or dépensé.
- **La fiche dure** d'une session à l'autre et d'un jour à l'autre.

## 7. Mettre le mod à jour

Quand une nouvelle version est publiée :

```
claude plugin marketplace update rpg-stats
```

```
claude plugin update rpg-stats@rpg-stats
```

Puis fermez et rouvrez vos sessions : une session ouverte garde l'ancienne version jusqu'à ce qu'elle redémarre.

## 8. Questions fréquentes

**Une session n'affiche pas le même XP que les autres.**
Elle a été ouverte avant la dernière mise à jour du mod. Fermez-la et rouvrez-la.

**Une session ne compte rien du tout.**
Elle a démarré avant l'installation du mod. Même remède : fermez-la et rouvrez-la.

**Je vois deux fiches dans la même session.**
Une copie de développement du mod tourne en plus de la version installée, avec sa propre fiche. Retirez la copie de développement ; seule la version installée doit rester.

**Le portrait ne s'affiche pas.**
L'app de bureau et le terminal montrent l'image. VS Code et le mobile montrent un portrait dessiné en caractères, si le panneau est assez large.

**Est-ce que le jeu peut gêner mon travail ?**
Non. Il ne fait que compter après coup. Il ne bloque, ne modifie et ne ralentit aucune action de Claude.
